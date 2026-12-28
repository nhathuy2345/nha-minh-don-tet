import {
  CookingPot,
  DailyMissionDefinition,
  PlacedItem,
  PlayerStats,
  Quest,
} from '@/types/game';

export const INITIAL_STATS: PlayerStats = {
  level: 1,
  xp: 0,
  coins: 3500,
  goldBars: 0,
  energy: 50,
  maxEnergy: 50,
};

export const INITIAL_QUESTS: Quest[] = [
  {
    id: 'goi-banh',
    actionId: 'cook',
    title: 'Gói bánh chưng',
    progress: 0,
    target: 1,
    rewardCoins: 1500,
    rewardXp: 25,
    completed: false,
  },
  {
    id: 'treo-cau-doi',
    actionId: 'hang-couplet',
    title: 'Treo câu đối đỏ',
    progress: 0,
    target: 1,
    rewardCoins: 500,
    rewardXp: 15,
    completed: false,
  },
  {
    id: 'mam-ngu-qua',
    actionId: 'decorate-tree',
    title: 'Trang trí cây mai hoặc đào',
    progress: 0,
    target: 1,
    rewardCoins: 1000,
    rewardXp: 30,
    completed: false,
  },
];

export const DAILY_MISSIONS: DailyMissionDefinition[] = [
  {
    id: 'harvest',
    title: 'Thu hoạch một cây',
    target: 1,
    rewardCoins: 300,
    rewardXp: 10,
  },
  {
    id: 'cook',
    title: 'Nấu và vớt bánh',
    target: 1,
    rewardCoins: 300,
    rewardXp: 10,
  },
  {
    id: 'decorate',
    title: 'Sắp xếp đồ trang trí',
    target: 1,
    rewardCoins: 300,
    rewardXp: 10,
  },
];

export const DAILY_CHECKIN_REWARDS = [200, 400, 600, 800, 1000, 1500, 2000];

export const INITIAL_POT: CookingPot = {
  status: 'empty',
  batchCount: 0,
  endsAt: null,
};

export const INITIAL_PLACED_ITEMS: PlacedItem[] = [
  {
    id: 'quat-1',
    name: 'Cây quất nhỏ',
    imageUrl: '/images/items/quat.png', // Đổi đúng đuôi file bạn lưu (.png / .jpg / .webp)
    posX: 38,
    posY: 45,
    defaultPosX: 38,
    defaultPosY: 45,
    zIndex: 10,
    isReady: true,
  },
  {
    id: 'mai-1',
    name: 'Cây mai vàng',
    imageUrl: '/images/items/mai.png',
    posX: 52,
    posY: 72,
    defaultPosX: 52,
    defaultPosY: 72,
    zIndex: 20,
  },
  {
    id: 'dao-1',
    name: 'Cây đào phai',
    imageUrl: '/images/items/dao.png',
    posX: 78,
    posY: 60,
    defaultPosX: 78,
    defaultPosY: 60,
    zIndex: 18,
  },
];
