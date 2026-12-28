import type { JourneyProgress } from '../lib/gameplay';
import type { AccessibilitySettings, AttendanceProgress, CookingPot, CoopMember, DailyMissionProgress,
  JournalEntry, PlacedItem, PlayerStats, Quest, StyleBranchId, TetQuestStageId, TetThemeCard } from './game';
import type { HouseStyleId } from '@/components/game/HouseSelectModal';
import type { TreeOrnament } from '@/components/game/MaiDecorModal';

export interface GameSave {
  version?: 2;
  stats: PlayerStats;
  quests: Quest[];
  items: PlacedItem[];
  pot: CookingPot;
  energyUpdatedAt: number;
  soundOn: boolean;
  selectedHouseId: HouseStyleId;
  treeOrnaments: Record<string, TreeOrnament[]>;
  attendance: AttendanceProgress;
  dailyMissions: DailyMissionProgress;
  lixiClaimedDate: string | null;
  warmth?: number;
  journey?: JourneyProgress;
  completedStages?: TetQuestStageId[];
  styleChoices?: Record<string, StyleBranchId>;
  coopMembers?: CoopMember[];
  familyLevels?: Record<string, number>;
  exploredLocations?: string[];
  passportRewardClaimed?: boolean;
  unlockedCollections?: string[];
  activeTheme?: TetThemeCard['id'];
  journal?: JournalEntry[];
  accessibility?: AccessibilitySettings;
  collectiveWishes?: string[];
  fireworkCount?: number;
  bonusClaims?: string[];
  friendClaims?: string[];
  potPos?: { posX: number; posY: number };
  tutorialDone?: boolean;
}
