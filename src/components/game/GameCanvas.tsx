'use client';

import { GameIcon, SavedIcon } from '@/components/game/TetIcons';
import GameImage from './GameImage';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { CookingPot, DecorationLayoutPreset, PlacedItem } from '@/types/game';
import { DECORATION_LAYOUTS } from '@/lib/decoration-layouts';
import type { TreeOrnament } from './MaiDecorModal';
import { potReady } from '@/lib/gameplay';

interface GameCanvasProps {
  bgUrl: string;
  pot: CookingPot;
  potPos: { posX: number; posY: number };
  setPotPos: (pos: { posX: number; posY: number }) => void;
  items: PlacedItem[];
  treeOrnaments: Record<string, TreeOrnament[]>;
  decorateMode: boolean;
  isFullFestive?: boolean;
  reducedMotion?: boolean;
  keyboardNav: boolean;
  onClickPot: () => void;
  onClickItem: (item: PlacedItem) => void;
  onMoveItem: (id: string, posX: number, posY: number) => void;
  onStoreItem?: (id: string) => void;
  onSaveDecorate?: () => void;
  onApplyLayout: (preset: DecorationLayoutPreset) => void;
  onRestoreLayout: () => void;
}

function clampPosition(value: number, minimum: number, maximum: number) {
  return Math.min(maximum, Math.max(minimum, Math.round(value * 10) / 10));
}

function formatRemaining(endsAt: number | null) {
  if (!endsAt) return '00:00:00';
  const diff = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
  const h = String(Math.floor(diff / 3600)).padStart(2, '0');
  const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
  const s = String(diff % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export default function GameCanvas({
  bgUrl,
  pot, potPos, setPotPos,
  items, treeOrnaments,
  decorateMode,
  isFullFestive = false,
  reducedMotion = false,
  keyboardNav,
  onClickPot,
  onClickItem,
  onMoveItem,
  onStoreItem,
  onSaveDecorate,
  onApplyLayout,
  onRestoreLayout,
}: GameCanvasProps) {
  const [currentTime, setCurrentTime] = useState(Date.now);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [preview, setPreview] = useState<{posX: number; posY: number} | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const ticking = (pot.status === 'cooking' && pot.endsAt !== null && pot.endsAt > currentTime)
    || items.some(item => !item.isReady && !!item.readyAt && item.readyAt > currentTime);
  useEffect(() => {
    if (!ticking) return;
    const update = () => setCurrentTime(Date.now());
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [ticking]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!decorateMode || !draggingId || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const posX = clampPosition(
      ((e.clientX - rect.left) / rect.width) * 100,
      5,
      95
    );
    const posY = clampPosition(
      ((e.clientY - rect.top) / rect.height) * 100,
      15,
      90
    );

    setPreview({ posX, posY });
  };

  // Keep pointer movement local. Commit the final position once, when released.
  const finishDrag = () => {
    if (draggingId && preview && decorateMode) {
      if (draggingId === 'noi-banh') setPotPos(preview);
      else onMoveItem(draggingId, preview.posX, preview.posY);
    }
    setPreview(null);
    setDraggingId(null);
  };

  const moveWithKeyboard = (event: KeyboardEvent, id: string, posX: number, posY: number) => {
    if (!decorateMode || !keyboardNav || draggingId || event.target !== event.currentTarget) return;
    switch (event.key) {
      case 'ArrowLeft': posX -= 2; break;
      case 'ArrowRight': posX += 2; break;
      case 'ArrowUp': posY -= 2; break;
      case 'ArrowDown': posY += 2; break;
      default: return;
    }
    event.preventDefault();
    const position = { posX: clampPosition(posX, 5, 95), posY: clampPosition(posY, 15, 90) };
    if (id === 'noi-banh') setPotPos(position);
    else onMoveItem(id, position.posX, position.posY);
  };

  const displayedPot = draggingId === 'noi-banh' && preview ? preview : potPos;
  const getPotLabel = () => {
    if (pot.status === 'empty') return '00:00:00';
    if (potReady(pot, currentTime)) return 'Chín rồi!';
    if (!pot.endsAt) return '00:00:00';
    return formatRemaining(pot.endsAt);
  };

  return (
    <main
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onPointerLeave={finishDrag}
      className="relative h-full w-full overflow-hidden bg-amber-900 touch-none"
    >
      {/* Ảnh nền sân nhà thay đổi theo kiểu nhà đã chọn */}
      <GameImage src={bgUrl} alt="" loading="eager" fetchPriority="high" draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover" />

      {isFullFestive && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-gradient-to-t from-amber-500/10 via-transparent to-yellow-300/15 ${
            reducedMotion ? '' : 'motion-safe:animate-pulse'
          }`}
        />
      )}

      {decorateMode && (
        <>
          <div className="fixed bottom-24 left-1/2 z-40 w-[min(94vw,48rem)] -translate-x-1/2 rounded-2xl border-2 border-amber-300 bg-red-950/90 p-2 text-center shadow-xl backdrop-blur-sm">
            <p className="mb-1 text-[10px] font-bold text-amber-100">
            Kéo thả để di chuyển{keyboardNav && ' hoặc dùng Tab rồi nhấn phím mũi tên'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {DECORATION_LAYOUTS.map((layout) => (
                <button
                  key={layout.id}
                  type="button"
                  onClick={() => onApplyLayout(layout.id)}
                  className="rounded-lg border border-amber-300/70 bg-amber-100 px-2.5 py-1.5 text-[10px] font-extrabold text-amber-950 transition hover:-translate-y-0.5 hover:bg-amber-200 sm:text-xs"
                >
                  {layout.label}
                </button>
              ))}
              <button
                type="button"
                onClick={onRestoreLayout}
                className="rounded-lg border border-amber-200 bg-amber-700 px-2.5 py-1.5 text-[10px] font-extrabold text-white transition hover:bg-amber-600 sm:text-xs"
              >
                Khôi phục
              </button>
              {onSaveDecorate && (
                <button
                  type="button"
                  onClick={onSaveDecorate}
                  className="flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-600 px-2.5 py-1.5 text-[10px] font-extrabold text-white shadow transition hover:bg-emerald-500 sm:text-xs"
                >
                  <GameIcon name="check" className="h-4 w-4" />
                  <span>Lưu trang trí</span>
                </button>
              )}
            </div>
          </div>
        </>
      )}

      {/* Nồi bánh chưng */}
      <button
        onPointerDown={() => decorateMode && setDraggingId('noi-banh')}
        onClick={() => !decorateMode && onClickPot()}
        onKeyDown={(event) => moveWithKeyboard(event, 'noi-banh', potPos.posX, potPos.posY)}
        tabIndex={decorateMode && !keyboardNav ? -1 : undefined}
        style={{
          left: `${displayedPot.posX}%`,
          top: `${displayedPot.posY}%`,
          zIndex: draggingId === 'noi-banh' ? 50 : 20,
        }}
        className={`absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${reducedMotion ? '' : 'motion-safe:transition'} ${
          decorateMode
            ? 'cursor-grab rounded-xl ring-2 ring-yellow-300 ring-offset-2 active:cursor-grabbing'
            : 'hover:scale-105 active:scale-95'
        }`}
        title="Nồi bánh chưng"
      >
        <div className="rounded-xl border-2 border-amber-400 bg-amber-50/95 px-2.5 py-0.5 text-xs font-extrabold text-amber-950 shadow">
          <GameIcon name="pot" /> {getPotLabel()}
        </div>
        <GameImage
          src="/images/items/noi-banh.png"
          alt="Nồi bánh chưng"
          draggable={false}
          className="h-28 w-auto object-contain drop-shadow-lg sm:h-36"
        />
      </button>

      {/* Vật phẩm trang trí trên sân */}
      {items.map((item) => {
        const isFurnitureSet = item.imageUrl.includes('bo-ban-ghe');
        return (
          <div
            key={item.id}
            role={decorateMode ? 'group' : 'button'}
            aria-label={item.name}
            tabIndex={decorateMode && !keyboardNav ? -1 : 0}
            onPointerDown={() => decorateMode && setDraggingId(item.id)}
            onClick={() => !decorateMode && onClickItem(item)}
            onKeyDown={(e) => {
              if (decorateMode) moveWithKeyboard(e, item.id, item.posX, item.posY);
              if (!decorateMode && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                onClickItem(item);
              }
            }}
            style={{
              left: `${draggingId === item.id && preview ? preview.posX : item.posX}%`,
              top: `${draggingId === item.id && preview ? preview.posY : item.posY}%`,
              zIndex: draggingId === item.id ? 50 : item.zIndex,
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${reducedMotion ? '' : 'motion-safe:transition'} ${
              decorateMode
                ? 'cursor-grab rounded-xl ring-2 ring-yellow-300 ring-offset-2 active:cursor-grabbing'
                : 'cursor-pointer hover:scale-105'
            }`}
            title={item.name}
          >
            {decorateMode && (
              <div className="absolute -top-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1.5">
                {onSaveDecorate && (
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSaveDecorate();
                    }}
                    className="rounded-full shadow-lg transition hover:scale-110 active:scale-95"
                    title="Lưu vị trí"
                    aria-label={`Lưu vị trí ${item.name}`}
                  >
                    <GameIcon name="check" className="h-7 w-7" />
                  </button>
                )}
                {onStoreItem && (
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onStoreItem(item.id);
                    }}
                    className="rounded-full shadow-lg transition hover:scale-110 active:scale-95"
                    title="Cất vào túi đồ"
                    aria-label={`Cất ${item.name} vào túi`}
                  >
                    <span className="grid h-7 w-7 place-items-center rounded-full border-2 border-yellow-400 bg-red-800"><GameIcon name="bag" /></span>
                  </button>
                )}
              </div>
            )}
            {item.isReady && !decorateMode && (
              <span className={`absolute -top-5 left-1/2 -translate-x-1/2 drop-shadow-md ${reducedMotion ? '' : 'motion-safe:animate-bounce'}`}>
                <GameIcon name="check" className="h-6 w-6" />
              </span>
            )}
            {!item.isReady && item.readyAt && !decorateMode && currentTime > 0 && (
              <span className="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-amber-950/85 px-2 py-0.5 text-[10px] font-bold text-amber-100 shadow">
                <GameIcon name="leaves" /> {Math.floor(Math.max(0, item.readyAt - currentTime) / 60_000)}:
                {String(
                  Math.floor(
                    (Math.max(0, item.readyAt - currentTime) % 60_000) / 1000
                  )
                ).padStart(2, '0')}
              </span>
            )}
            <GameImage
              src={item.imageUrl}
              alt={item.name}
              draggable={false}
              className={`w-auto object-contain drop-shadow-md ${
                isFurnitureSet ? 'h-32 sm:h-44' : 'h-24 sm:h-32'
              }`}
            />
            {treeOrnaments[item.id]?.map(ornament => (
              <span key={ornament.id} aria-hidden="true"
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-[10px] leading-none drop-shadow sm:text-xs"
                style={{ left: `${ornament.posX}%`, top: `${ornament.posY}%` }}>
                <SavedIcon value={ornament.emoji} />
              </span>
            ))}
          </div>
        );
      })}
    </main>
  );
}
