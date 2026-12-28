export type ItemCategory = 'decor' | 'plant' | 'ingredient' | 'special';

export interface PlayerStats {
  level: number;
  xp: number;
  coins: number;
  goldBars: number;
  energy: number;
  maxEnergy: number;
}

export type QuestActionId = 'cook' | 'hang-couplet' | 'decorate-tree';

export interface Quest {
  id: string;
  actionId: QuestActionId;
  title: string;
  progress: number;
  target: number;
  rewardCoins: number;
  rewardXp: number;
  completed: boolean;
}

export type DailyMissionId = 'harvest' | 'cook' | 'decorate';

export interface DailyMissionDefinition {
  id: DailyMissionId;
  title: string;
  target: number;
  rewardCoins: number;
  rewardXp: number;
}

export interface AttendanceProgress {
  lastClaimDate: string | null;
  streak: number;
}

export interface DailyMissionProgress {
  date: string;
  progress: Record<DailyMissionId, number>;
  claimed: DailyMissionId[];
}

export interface PlacedItem {
  stored?: boolean;
  id: string;
  name: string;
  imageUrl: string;
  posX: number; // Tọa độ ngang (%)
  posY: number; // Tọa độ dọc (%)
  defaultPosX?: number;
  defaultPosY?: number;
  zIndex: number;
  isReady?: boolean; // Hiện dấu tích xanh hoàn thành/thu hoạch
  readyAt?: number;
}

export type DecorationLayoutPreset = 'balanced' | 'garden' | 'gathering';

export interface CookingPot {
  status: 'empty' | 'cooking' | 'ready';
  batchCount: number;
  endsAt: number | null; // Timestamp (ms)
}

export type ActiveModal =
  | null
  | 'shop'
  | 'decorate'
  | 'cook'
  | 'lixi'
  | 'friends'
  | 'inventory'
  | 'tet-hub';

export type TetQuestStageId =
  | 'ruoc-ong-cong'
  | 'don-nha'
  | 'goi-banh'
  | 'mam-ngu-qua'
  | 'chuc-tet'
  | 'don-giao-thua';

export interface TetQuestStage {
  id: TetQuestStageId;
  dayLabel: string;
  title: string;
  description: string;
  customMeaning: string;
  rewardCoins: number;
  rewardWarmth: number;
  rewardXp: number;
}

export type CoopRole = 'cook' | 'decorate' | 'welcome';

export interface CoopMember {
  id: string;
  name: string;
  role: CoopRole;
  avatar: string;
  progress: number;
  isLocal?: boolean;
}

export type StyleBranchId = 'traditional' | 'modern';

export interface StyleChoice {
  id: string;
  prompt: string;
  traditionalLabel: string;
  traditionalEffect: string;
  modernLabel: string;
  modernEffect: string;
}

export type RegionId = 'bac' | 'trung' | 'nam';

export interface RegionalCustom {
  id: RegionId;
  regionName: string;
  flowers: string;
  dishes: string;
  rituals: string;
  meaning: string;
}

export interface ExploreLocation {
  id: 'lang-que' | 'cho-tet' | 'pho-co' | 'cung-dinh' | 'cho-noi';
  name: string;
  subtitle: string;
  description: string;
  rewardItem: string;
  warmthBonus: number;
}

export type CollectionCategory = 'do-tet' | 'cau-doi' | 'banh' | 'hoa' | 'trang-phuc';

export interface CollectionEntry {
  id: string;
  category: CollectionCategory;
  name: string;
  description: string;
  unlockHint: string;
}

export interface VirtualFamilyMember {
  id: 'ong-ba' | 'cha-me' | 'anh-em';
  name: string;
  role: string;
  avatar: string;
  milestones: { level: number; title: string; story: string }[];
}

export interface TetThemeCard {
  id: 'tet-lang-que' | 'tet-nha-pho' | 'tet-mien-nui';
  name: string;
  tagline: string;
  accentClass: string;
  highlight: string;
}

export interface JournalEntry {
  id: string;
  timestamp: string;
  title: string;
  detail: string;
}

export interface AccessibilitySettings {
  reducedMotion: boolean;
  audioDescriptions: boolean;
  keyboardNav: boolean;
}
