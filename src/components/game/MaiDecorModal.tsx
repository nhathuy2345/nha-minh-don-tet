'use client';

import { GameIcon, SavedIcon } from '@/components/game/TetIcons';
import GameImage from './GameImage';

import { useRef, useState } from 'react';
import { PlacedItem } from '@/types/game';

export interface TreeOrnament {
  id: string;
  emoji: string;
  label: string;
  posX: number; // %
  posY: number; // %
}

const ORNAMENT_PALETTE = [
  { id: 'lixi', emoji: '🧧', label: 'Bao lì xì' },
  { id: 'lantern', emoji: '🏮', label: 'Đèn lồng' },
  { id: 'coin', emoji: '🪙', label: 'Đồng xu' },
  { id: 'ribbon', emoji: '🎀', label: 'Nơ đỏ' },
  { id: 'charm', emoji: '🎐', label: 'Chuông gió' },
  { id: 'star', emoji: '✨', label: 'Kim tuyến' },
];

interface MaiDecorModalProps {
  item: PlacedItem;
  initialOrnaments: TreeOrnament[];
  onSave: (itemId: string, ornaments: TreeOrnament[]) => void;
  onClose: () => void;
}

export default function MaiDecorModal({
  item,
  initialOrnaments,
  onSave,
  onClose,
}: MaiDecorModalProps) {
  const [ornaments, setOrnaments] = useState<TreeOrnament[]>(initialOrnaments);
  const [selectedBrush, setSelectedBrush] = useState(ORNAMENT_PALETTE[0]);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const isDao = item.name.toLowerCase().includes('đào');
  const treeIcon = isDao ? 'peach' : 'mai';

  const getRelativePos = (clientX: number, clientY: number) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    const posX = Math.round(
      Math.min(92, Math.max(8, ((clientX - rect.left) / rect.width) * 100))
    );
    const posY = Math.round(
      Math.min(82, Math.max(8, ((clientY - rect.top) / rect.height) * 100))
    );
    return { posX, posY };
  };

  // Bấm vào cành cây để gắn phụ kiện đang chọn
  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (draggingId || !canvasRef.current) return;
    const { posX, posY } = getRelativePos(e.clientX, e.clientY);
    const newOrnament: TreeOrnament = {
      id: `${selectedBrush.id}-${Date.now()}`,
      emoji: selectedBrush.emoji,
      label: selectedBrush.label,
      posX,
      posY,
    };
    setOrnaments((prev) => [...prev, newOrnament]);
  };

  // Kéo thả phụ kiện đã gắn trên cây
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingId || !canvasRef.current) return;
    const { posX, posY } = getRelativePos(e.clientX, e.clientY);
    setOrnaments((prev) =>
      prev.map((o) => (o.id === draggingId ? { ...o, posX, posY } : o))
    );
  };

  const handleRemoveOrnament = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setOrnaments((prev) => prev.filter((o) => o.id !== id));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
      <div
        className={`w-full max-w-md rounded-3xl border-4 p-4 shadow-2xl ${
          isDao
            ? 'border-pink-400 bg-rose-50 text-rose-950'
            : 'border-amber-400 bg-amber-50 text-amber-950'
        }`}
      >
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black text-red-700">
              <GameIcon name={treeIcon} /> Trang Trí {item.name}
            </h3>
            <p className="text-[11px] font-semibold opacity-80">
              Chọn phụ kiện bên dưới rồi bấm lên cây để treo (kéo để chỉnh, bấm đúp để gỡ).
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full bg-white/80 px-3 py-1 text-xs font-bold shadow-xs hover:bg-white"
          >
            <GameIcon name="close" label="Đóng" />
          </button>
        </div>

        {/* Khung cây phóng to */}
        <div
          ref={canvasRef}
          onClick={handleCanvasClick}
          onPointerMove={handlePointerMove}
          onPointerUp={() => setDraggingId(null)}
          onPointerLeave={() => setDraggingId(null)}
          className={`relative mx-auto flex h-80 w-full cursor-crosshair items-center justify-center overflow-hidden rounded-2xl border-2 touch-none ${
            isDao
              ? 'border-pink-300 bg-gradient-to-b from-pink-100 via-rose-50 to-orange-50'
              : 'border-amber-300 bg-gradient-to-b from-sky-100 via-amber-50 to-orange-100'
          }`}
        >
          <GameImage
            src={item.imageUrl}
            alt={item.name}
            draggable={false}
            className="pointer-events-none h-72 w-auto object-contain drop-shadow-lg"
          />

          {/* Các phụ kiện đã treo lên cây */}
          {ornaments.map((o) => (
            <button
              key={o.id}
              onPointerDown={(e) => {
                e.stopPropagation();
                setDraggingId(o.id);
              }}
              onClick={(e) => e.stopPropagation()}
              onDoubleClick={(e) => handleRemoveOrnament(e, o.id)}
              style={{ left: `${o.posX}%`, top: `${o.posY}%` }}
              title={`${o.label} (kéo để di chuyển, bấm đúp để gỡ)`}
              className="absolute -translate-x-1/2 -translate-y-1/2 cursor-grab text-2xl drop-shadow-md transition hover:scale-125 active:cursor-grabbing"
            >
              <SavedIcon value={o.emoji} />
            </button>
          ))}
        </div>

        {/* Khay phụ kiện */}
        <div className="mt-3 grid grid-cols-6 gap-1.5">
          {ORNAMENT_PALETTE.map((orn) => {
            const active = selectedBrush.id === orn.id;
            return (
              <button
                key={orn.id}
                onClick={() => setSelectedBrush(orn)}
                className={`flex flex-col items-center rounded-xl border-2 py-1.5 transition ${
                  active
                    ? 'scale-105 border-red-500 bg-red-100 shadow'
                    : 'border-amber-200 bg-white hover:bg-amber-100/60'
                }`}
              >
                <span className="text-xl"><SavedIcon value={orn.emoji} /></span>
                <span className="mt-0.5 text-[9px] font-bold">{orn.label}</span>
              </button>
            );
          })}
        </div>

        {/* Nút thao tác */}
        <div className="mt-4 flex items-center justify-between gap-2">
          <button
            onClick={() => setOrnaments([])}
            className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
          >
            Xóa hết ({ornaments.length})
          </button>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="rounded-xl bg-stone-200 px-4 py-2 text-xs font-bold text-stone-700 hover:bg-stone-300"
            >
              Hủy
            </button>
            <button
              onClick={() => onSave(item.id, ornaments)}
              className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-extrabold text-white shadow hover:bg-emerald-700 active:scale-95"
            >
              <GameIcon name="check" label="Hoàn thành" /> Lưu trang trí
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
