'use client';

import { GameIcon } from '@/components/game/TetIcons';
import { PlayerStats } from '@/types/game';
import { UserAccount } from '@/components/game/AccountModal';
import { getRankByLevel, XP_PER_LEVEL } from '@/lib/ranks';

interface TopBarProps {
  account: UserAccount | null;
  stats: PlayerStats;
  soundOn: boolean;
  onToggleSound: () => void;
  onOpenAccount: () => void;
}

export default function TopBar({
  account,
  stats,
  soundOn,
  onToggleSound,
  onOpenAccount,
}: TopBarProps) {
  const rank = getRankByLevel(stats.level);
  const xpPercent = Math.min(100, Math.round((stats.xp / XP_PER_LEVEL) * 100));

  return (
    <div className="pointer-events-none fixed top-1 right-2 left-2 z-30 flex flex-col gap-1 lg:top-3 lg:right-3 lg:left-3 lg:flex-row lg:items-start lg:justify-between lg:gap-2">
      {/* Logo góc trái */}
      <div className="pointer-events-auto flex h-9 items-center lg:h-auto gap-1 leading-none select-none lg:flex-col lg:items-start lg:gap-0">
        <span className="text-base font-black tracking-tight text-yellow-300 drop-shadow-[0_2px_0_#991b1b] lg:text-3xl">
          ĐÓN TẾT
        </span>
        <span className="text-sm font-black tracking-tight text-amber-100 drop-shadow-[0_2px_0_#7f1d1d] lg:text-2xl">
          NHÀ MÌNH
        </span>
      </div>

      {/* Tài nguyên + Tài khoản + Cấp bậc ở giữa / phải */}
      <div className="tet-stats pointer-events-auto flex items-center justify-between gap-1 lg:justify-end lg:gap-2">
        <button
          onClick={onOpenAccount}
          className="absolute top-0 right-10 flex h-9 min-w-0 lg:static items-center gap-1 rounded-full border-2 border-amber-300 bg-gradient-to-b from-red-500 via-red-600 to-red-700 px-1.5 py-1 text-[10px] font-extrabold text-white shadow-[0_2px_0_#7f1d1d] transition hover:brightness-110 active:scale-95 lg:gap-1.5 lg:px-3.5 lg:text-xs"
          title="Quản lý tài khoản"
        >
          <span className="max-w-16 truncate lg:max-w-32">{account?.username ?? 'Đăng nhập'}</span>
        </button>

        {/* Huy hiệu Cấp + Danh hiệu + Thanh XP */}
        <div
          className="flex items-center gap-1 rounded-full border-2 border-amber-300 bg-gradient-to-b from-red-500 via-red-600 to-red-800 px-1.5 py-1 text-[10px] font-bold text-amber-50 shadow-[0_2px_0_#7f1d1d] lg:gap-2 lg:px-3.5 lg:text-xs"
          title={
            rank.nextRankLevel
              ? `XP: ${stats.xp}/${XP_PER_LEVEL} • Mốc cấp bậc tiếp: Cấp ${rank.nextRankLevel}`
              : `XP: ${stats.xp}/${XP_PER_LEVEL} • Đã đạt cấp bậc cao nhất`
          }
        >
          <GameIcon name={rank.icon} size={20} />
          <div className="flex flex-col leading-tight">
            <span className="font-extrabold tracking-tight">
              CẤP {stats.level}
              <span className="hidden lg:inline"> - {rank.title}</span>
            </span>
            <div className="mt-0.5 h-1.5 w-12 overflow-hidden rounded-full bg-black/35 lg:w-full">
              <div
                className="h-full bg-gradient-to-r from-amber-300 to-yellow-200 transition-all duration-300"
                style={{ width: `${xpPercent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-full border-2 border-amber-300 bg-amber-50/95 px-2 py-1 text-xs font-bold text-amber-950 shadow lg:gap-1.5 lg:px-3 lg:text-sm">
          <GameIcon name="coin" className="size-5 lg:size-6" />
          <span className="sr-only">Xu</span>
          <span>{stats.coins.toLocaleString('vi-VN')}</span>
        </div>

        <div className="flex items-center gap-1 rounded-full border-2 border-amber-300 bg-amber-50/95 px-2 py-1 text-xs font-bold text-amber-950 shadow lg:gap-1.5 lg:px-3 lg:text-sm">
          <GameIcon name="gold" className="size-5 lg:size-6" />
          <span className="sr-only">Vàng thỏi</span>
          <span>{stats.goldBars}</span>
        </div>

        <div
          className="flex items-center gap-1 rounded-full border-2 border-emerald-400 bg-emerald-950/80 px-2 py-1 text-[10px] font-bold text-emerald-200 shadow lg:gap-1.5 lg:px-2.5 lg:text-xs"
          title={`Năng lượng ${stats.energy}/${stats.maxEnergy} · hồi 1 điểm/phút`}
        >
          <GameIcon name="energy" size={20} />
          <span className="lg:hidden">{stats.energy}</span>
          <span className="hidden lg:inline">{stats.energy}/{stats.maxEnergy}</span>
          <div className="hidden h-2.5 w-16 overflow-hidden rounded-full bg-emerald-900 lg:block">
            <div
              className="h-full bg-emerald-400 transition-all"
              style={{ width: `${(stats.energy / stats.maxEnergy) * 100}%` }}
            />
          </div>
        </div>

        <button
          onClick={onToggleSound}
          className="absolute top-0 right-0 flex h-9 w-9 lg:static items-center justify-center rounded-full border-2 border-amber-300 bg-amber-50/95 text-sm shadow hover:scale-105 lg:h-9 lg:w-9 lg:text-base"
          aria-pressed={soundOn}
          aria-label="Âm thanh"
          title="Bật/tắt âm thanh"
        >
          {soundOn ? <GameIcon name="sound" /> : <GameIcon name="mute" />}
        </button>
      </div>
    </div>
  );
}
