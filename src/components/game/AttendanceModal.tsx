'use client';

import { GameIcon } from '@/components/game/TetIcons';
import { AttendanceProgress } from '@/types/game';
import { DAILY_CHECKIN_REWARDS } from '@/data/initialData';
import { getAttendanceDay } from '@/lib/daily-game';

interface AttendanceModalProps {
  attendance: AttendanceProgress;
  today: string;
  onClaim: (day: number) => void;
  onClose: () => void;
}

export default function AttendanceModal({
  attendance,
  today,
  onClaim,
  onClose,
}: AttendanceModalProps) {
  const claimedToday = attendance.lastClaimDate === today;
  const activeDay = getAttendanceDay(attendance, today);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="attendance-title"
    >
      <div className="w-full max-w-lg rounded-3xl border-4 border-amber-400 bg-gradient-to-b from-amber-50 to-orange-100 p-5 text-amber-950 shadow-2xl sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold tracking-[0.18em] text-red-700 uppercase">
              Quà mỗi ngày
            </p>
            <h2 id="attendance-title" className="mt-1 text-xl font-black text-red-800">
              Điểm danh 7 ngày
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-amber-200 px-3 py-1 text-sm font-bold hover:bg-amber-300"
            aria-label="Đóng"
          >
            <GameIcon name="close" label="Đóng" />
          </button>
        </div>

        <p className="mb-4 text-sm text-amber-900">
          Điểm danh liên tiếp để nhận quà tăng dần. Bỏ lỡ một ngày, chuỗi sẽ trở về ngày 1.
        </p>

        <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
          {DAILY_CHECKIN_REWARDS.map((coins, index) => {
            const day = index + 1;
            const isClaimed =
              (claimedToday && day <= attendance.streak) ||
              (!claimedToday && day < activeDay);
            const isActive = !claimedToday && day === activeDay;

            return (
              <div
                key={day}
                className={`flex min-h-20 flex-col items-center justify-center rounded-xl border-2 px-1 py-2 text-center ${
                  isClaimed
                    ? 'border-emerald-500 bg-emerald-100 text-emerald-900'
                    : isActive
                      ? 'border-red-500 bg-red-100 text-red-900 shadow'
                      : 'border-amber-300 bg-white/80 text-amber-900'
                }`}
              >
                <span className="text-[11px] font-extrabold">Ngày {day}</span>
                <span className="mt-1 text-xs font-black">
                  {coins.toLocaleString('vi-VN')}
                </span>
                <span className="text-[10px]"><GameIcon name="coin" /> Xu</span>
                {isClaimed && (
                  <span className="mt-1 text-[10px] font-bold">Đã nhận</span>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <p className="text-xs font-semibold text-amber-800">
            {claimedToday
              ? `Chuỗi hiện tại: ${attendance.streak}/7 ngày`
              : `Ngày tiếp theo: ${activeDay}/7`}
          </p>
          <button
            type="button"
            disabled={claimedToday}
            onClick={() => onClaim(activeDay)}
            className="rounded-xl bg-red-700 px-5 py-2.5 text-sm font-extrabold text-yellow-100 shadow transition hover:bg-red-600 disabled:cursor-not-allowed disabled:bg-stone-400"
          >
            {claimedToday
              ? 'Đã điểm danh hôm nay'
              : `Nhận ${DAILY_CHECKIN_REWARDS[activeDay - 1].toLocaleString('vi-VN')} xu`}
          </button>
        </div>
      </div>
    </div>
  );
}
