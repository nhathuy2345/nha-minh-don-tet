import type { JourneyProgress } from '../lib/gameplay';
import type { AccessibilitySettings, AttendanceProgress, CookingPot, CoopMember, DailyMissionProgress,
  JournalEntry, PlacedItem, PlayerStats, Quest, StyleBranchId, TetQuestStageId, TetThemeCard } from './game';
import type { HouseStyleId } from '@/data/houses';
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
  /** Legacy balance kept for compatibility with existing game saves. */
  fireworkCount?: number;
  bonusClaims?: string[];
  friendClaims?: string[];
  potPos?: { posX: number; posY: number };
  tutorialDone?: boolean;
  starterHintsDismissed?: boolean;
}
