import type { IconName } from '@/components/game/TetIcons';

export interface RankInfo {
  title: string;
  icon: IconName;
  badgeClass: string;
  nextRankLevel: number | null;
}

export const RANK_TIERS: {
  minLevel: number;
  maxLevel: number;
  title: string;
  icon: IconName;
  badgeClass: string;
}[] = [
  {
    minLevel: 1,
    maxLevel: 5,
    title: 'Người Mới Đón Xuân',
    icon: 'leaves',
    badgeClass: 'border-emerald-300 bg-emerald-700/90 text-emerald-50',
  },
  {
    minLevel: 6,
    maxLevel: 12,
    title: 'Thợ Trang Trí Tập Sự',
    icon: 'lantern',
    badgeClass: 'border-orange-300 bg-orange-600/90 text-orange-50',
  },
  {
    minLevel: 13,
    maxLevel: 20,
    title: 'Gia Chủ Khéo Tay',
    icon: 'mai',
    badgeClass: 'border-yellow-300 bg-amber-600/95 text-yellow-50',
  },
  {
    minLevel: 21,
    maxLevel: 30,
    title: 'Nghệ Nhân Ngày Tết',
    icon: 'lixi',
    badgeClass: 'border-yellow-300 bg-red-700/95 text-yellow-100',
  },
  {
    minLevel: 31,
    maxLevel: 45,
    title: 'Đại Gia Phố Xuân',
    icon: 'gold',
    badgeClass: 'border-amber-200 bg-purple-700/95 text-amber-100',
  },
  {
    minLevel: 46,
    maxLevel: Infinity,
    title: 'Trùm Tết Cổ Truyền',
    icon: 'gong',
    badgeClass: 'border-yellow-200 bg-gradient-to-r from-red-700 to-amber-600 text-yellow-100',
  },
];

export const XP_PER_LEVEL = 100;

export function getRankByLevel(level: number): RankInfo {
  const idx = RANK_TIERS.findIndex(
    (tier) => level >= tier.minLevel && level <= tier.maxLevel
  );
  const current = idx >= 0 ? RANK_TIERS[idx] : RANK_TIERS[0];
  const next = idx >= 0 && idx < RANK_TIERS.length - 1 ? RANK_TIERS[idx + 1] : null;

  return {
    title: current.title,
    icon: current.icon,
    badgeClass: current.badgeClass,
    nextRankLevel: next ? next.minLevel : null,
  };
}

// Cộng XP và tự động lên cấp khi đủ 100 XP
export function addXpWithLevelUp(
  currentLevel: number,
  currentXp: number,
  gainedXp: number
) {
  let totalXp = currentXp + gainedXp;
  let newLevel = currentLevel;
  let leveledUp = false;

  while (totalXp >= XP_PER_LEVEL) {
    totalXp -= XP_PER_LEVEL;
    newLevel += 1;
    leveledUp = true;
  }

  return { level: newLevel, xp: totalXp, leveledUp };
}
