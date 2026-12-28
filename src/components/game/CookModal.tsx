'use client';

import { GameIcon } from '@/components/game/TetIcons';
import { useEffect, useState } from 'react';
import { CookingPot } from '@/types/game';
import { potReady } from '@/lib/gameplay';
import { COOK_ENERGY_COST } from '@/lib/game-energy';

const INGREDIENTS = [
  { id: 'la-dong', label: 'Lá dong', icon: 'leaves' as const },
  { id: 'gao-nep', label: 'Gạo nếp', icon: 'rice' as const },
  { id: 'dau-xanh', label: 'Đậu xanh', icon: 'beans' as const },
  { id: 'thit-mo', label: 'Thịt mỡ', icon: 'pork' as const },
];

interface CookModalProps {
  pot: CookingPot;
  energy: number;
  onStartCook: () => void;
  onHarvest: () => void;
  onClose: () => void;
}

export default function CookModal({
  pot,
  energy,
  onStartCook,
  onHarvest,
  onClose,
}: CookModalProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const [gameState, setGameState] = useState<'idle' | 'running' | 'missed'>('idle');
  const [motion, setMotion] = useState({ position: 0, direction: 1 });
  const [now, setNow] = useState(Date.now);

  const toggleIngredient = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const rewardCoins = pot.status === 'cooking' && pot.endsAt !== null ? 2000 : 500;
  const rewardXp = pot.status === 'cooking' && pot.endsAt !== null ? 40 : 20;
  const hasIngredients = selected.length === INGREDIENTS.length;
  const hasEnoughEnergy = energy >= COOK_ENERGY_COST;
  const readyToCook = hasIngredients && hasEnoughEnergy;
  const isDone = potReady(pot, now);
  const remainingSeconds =
    pot.endsAt === null
      ? 0
      : Math.max(0, Math.ceil((pot.endsAt - now) / 1000));
  const remainingTime = `${String(Math.floor(remainingSeconds / 60)).padStart(2, '0')}:${String(remainingSeconds % 60).padStart(2, '0')}`;

  useEffect(() => {
    if (pot.status !== 'cooking') return;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [pot.status]);

  useEffect(() => {
    if (gameState !== 'running') return;
    const timer = window.setInterval(() => {
      setMotion((current) => {
        const next = current.position + current.direction * 1.7;
        if (next >= 100) {
          return { position: 100, direction: -1 };
        }
        if (next <= 0) {
          return { position: 0, direction: 1 };
        }
        return { ...current, position: next };
      });
    }, 30);
    return () => window.clearInterval(timer);
  }, [gameState]);

  const startTimingGame = () => {
    setMotion({ position: 0, direction: 1 });
    setGameState('running');
  };

  const stopTimingGame = () => {
    if (Math.abs(motion.position - 50) <= 9) {
      onStartCook();
      return;
    }
    setGameState('missed');
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/45 p-4">
      <div className="w-full max-w-md rounded-2xl border-2 border-amber-400 bg-amber-50 p-5 shadow-2xl">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-amber-950 uppercase"><GameIcon name="pot" /> Gói & Nấu Bánh Chưng</h3>
          <button
            onClick={onClose}
            className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700"
          >
            Đóng
          </button>
        </div>

        {pot.status === 'cooking' && !isDone ? (
          <div className="py-6 text-center">
            <p className="text-5xl"><GameIcon name="flame" /></p>
            <p className="mt-3 text-sm font-bold text-amber-950">
              Nồi đang luộc {pot.batchCount} chiếc bánh chưng...
            </p>
            <p className="mt-1 text-xs text-amber-800">
              Còn {remainingTime}. Bạn có thể đóng cửa sổ và quay lại sau.
            </p>
          </div>
        ) : isDone ? (
          <div className="py-6 text-center">
            <p className="text-5xl"><GameIcon name="gift" /></p>
            <p className="mt-3 text-sm font-bold text-emerald-800">
              Bánh chưng đã chín thơm lừng!
            </p>
            <button
              onClick={onHarvest}
              className="mt-4 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white shadow hover:bg-emerald-700 active:scale-95"
            >
              Vớt bánh (+<GameIcon name="coin" /> {rewardCoins.toLocaleString('vi-VN')} xu &amp; +<GameIcon name="star" /> {rewardXp} XP)
            </button>
          </div>
        ) : (
          <>
            <p className="mb-2 text-xs font-bold text-amber-900">
              1. Chọn đủ 4 nguyên liệu để gói bánh:
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {INGREDIENTS.map((ing) => {
                const active = selected.includes(ing.id);
                return (
                  <button
                    key={ing.id}
                    disabled={gameState === 'running'}
                    onClick={() => toggleIngredient(ing.id)}
                    className={`flex items-center gap-2 rounded-xl border-2 px-3 py-2 text-sm font-bold transition ${
                      active
                        ? 'border-emerald-500 bg-emerald-100 text-emerald-900'
                        : 'border-amber-300 bg-white text-amber-950 hover:bg-amber-100/60'
                    }`}
                  >
                    <span className="text-2xl"><GameIcon name={ing.icon} /></span>
                    <span>{ing.label}</span>
                  </button>
                );
              })}
            </div>

            <p className="mt-3 text-xs font-bold text-amber-900">
              Mỗi mẻ tốn {COOK_ENERGY_COST} năng lượng. Hiện có {energy}; hồi 1 điểm/phút.
            </p>
            <p className="mt-4 mb-2 text-xs font-bold text-amber-900">
              2. Dừng kim trong vùng xanh để gói bánh thành công:
            </p>
            <div
              className="relative h-8 overflow-hidden rounded-full border-2 border-amber-400 bg-amber-200"
              role="progressbar"
              aria-label="Vị trí kim canh thời điểm"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(motion.position)}
            >
              <div className="absolute inset-y-0 left-[41%] w-[18%] bg-emerald-400/80" />
              <div
                className="absolute top-0 h-full w-1.5 rounded-full bg-red-700 shadow-[0_0_0_2px_white]"
                style={{ left: `${motion.position}%` }}
              />
            </div>

            {gameState === 'missed' && (
              <p className="mt-2 text-center text-xs font-bold text-red-700">
                Chưa đúng nhịp, thử lại nhé!
              </p>
            )}

            {gameState === 'running' ? (
              <button
                type="button"
                onClick={stopTimingGame}
                className="mt-4 w-full rounded-xl bg-emerald-700 py-2.5 text-sm font-extrabold text-white shadow transition hover:bg-emerald-600 active:scale-95"
              >
                DỪNG KIM
              </button>
            ) : (
              <button
                type="button"
                disabled={!readyToCook}
                onClick={startTimingGame}
                className={`mt-4 w-full rounded-xl py-2.5 text-sm font-extrabold transition ${
                  readyToCook
                    ? 'bg-red-600 text-white shadow hover:bg-red-700 active:scale-95'
                    : 'cursor-not-allowed bg-stone-300 text-stone-500'
                }`}
              >
                {!hasEnoughEnergy
                  ? 'Thiếu năng lượng'
                  : gameState === 'missed'
                    ? 'Thử lại'
                    : 'Bắt đầu canh giờ'}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
