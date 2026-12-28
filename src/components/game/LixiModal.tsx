'use client';

import { GameIcon } from '@/components/game/TetIcons';
import { useState } from 'react';

interface LixiModalProps {
  claimedToday: boolean;
  onClaimLixi: (amount: number, goldBonus: number) => void;
  onClose: () => void;
}

const LIXI_ENVELOPES = [
  { id: 1, title: 'An Khang', coins: 2000, gold: 10 },
  { id: 2, title: 'Thịnh Vượng', coins: 5000, gold: 20 },
  { id: 3, title: 'Phát Tài', coins: 3500, gold: 15 },
];

export default function LixiModal({
  claimedToday,
  onClaimLixi,
  onClose,
}: LixiModalProps) {
  const [openedId, setOpenedId] = useState<number | null>(null);
  const [rewardText, setRewardText] = useState<string | null>(null);
  const [shakeCount, setShakeCount] = useState(0);
  const [isShaking, setIsShaking] = useState(false);

  const handleShake = () => {
    if (shakeCount >= 3) return;
    setIsShaking(true);
    setShakeCount((count) => Math.min(3, count + 1));
    setTimeout(() => setIsShaking(false), 350);
  };

  const handleOpen = (env: (typeof LIXI_ENVELOPES)[number]) => {
    if (claimedToday || shakeCount < 3 || openedId !== null) return;
    setOpenedId(env.id);
    setRewardText(`+${env.coins.toLocaleString('vi-VN')} xu & +${env.gold} thỏi vàng`);
    onClaimLixi(env.coins, env.gold);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/45 p-4">
      <div className="w-full max-w-md rounded-2xl border-2 border-red-400 bg-amber-50 p-5 shadow-2xl">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-red-700 uppercase"><GameIcon name="lixi" /> Lì Xì Đầu Năm</h3>
          <button
            onClick={onClose}
            className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700"
          >
            Đóng
          </button>
        </div>

        {claimedToday ? (
          <p className="mb-4 rounded-xl bg-emerald-100 p-3 text-center text-sm font-bold text-emerald-900">
            Bạn đã nhận lì xì hôm nay. Hẹn gặp lại vào ngày mai nhé!
          </p>
        ) : (
          <>
            <p className="mb-2 text-xs text-amber-900">
              Mỗi ngày nhận <strong>1 lần</strong> · Phần thưởng:{' '}
              <strong><GameIcon name="coin" /> 2.000 – 5.000 xu</strong> &amp;{' '}
              <strong><GameIcon name="gold" /> 10 – 20 thỏi vàng</strong>.
            </p>
            <p className="mb-3 text-xs font-semibold text-red-700">
              Lắc phong bao 3 lần để gọi may mắn, rồi chọn một bao:
            </p>
            <button
              type="button"
              disabled={shakeCount >= 3}
              onClick={handleShake}
              className={`mb-4 w-full rounded-xl border-2 border-amber-400 bg-yellow-100 px-4 py-2 text-sm font-extrabold text-amber-950 transition hover:scale-[1.02] hover:bg-yellow-200 disabled:cursor-default ${
                isShaking ? 'animate-bounce' : ''
              }`}
            >
              <GameIcon name="lixi" /> Lắc phong bao {shakeCount}/3
            </button>
          </>
        )}

        <div className="grid grid-cols-3 gap-3">
          {LIXI_ENVELOPES.map((env) => {
            const isOpened = openedId === env.id;
            const disabled = claimedToday || shakeCount < 3 || (openedId !== null && !isOpened);
            return (
              <button
                key={env.id}
                disabled={disabled}
                onClick={() => handleOpen(env)}
                className={`flex flex-col items-center justify-center rounded-2xl border-2 p-4 text-center shadow transition ${
                  isOpened
                    ? 'scale-105 border-yellow-400 bg-red-600 text-yellow-200'
                    : disabled
                      ? 'cursor-not-allowed border-stone-300 bg-stone-200 opacity-50'
                      : 'border-yellow-300 bg-red-600 text-yellow-100 hover:-translate-y-1 hover:bg-red-500'
                }`}
              >
                <span className="text-4xl">{isOpened ? <GameIcon name="gold" /> : <GameIcon name="lixi" />}</span>
                <span className="mt-2 text-xs font-extrabold">{env.title}</span>
              </button>
            );
          })}
        </div>

        {rewardText && (
          <div className="mt-4 rounded-xl border border-emerald-400 bg-emerald-100 p-3 text-center text-sm font-extrabold text-emerald-900">
            Chúc mừng! Bạn nhận được {rewardText}
          </div>
        )}
      </div>
    </div>
  );
}
