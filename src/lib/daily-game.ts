import { DAILY_MISSIONS } from '@/data/initialData';
import {
  AttendanceProgress,
  DailyMissionId,
  DailyMissionProgress,
} from '@/types/game';

export function getVietnamDayKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const values = new Map(parts.map((part) => [part.type, part.value]));
  const year = values.get('year');
  const month = values.get('month');
  const day = values.get('day');

  if (!year || !month || !day) {
    throw new Error('Không thể xác định ngày theo múi giờ Việt Nam.');
  }

  return `${year}-${month}-${day}`;
}

export function createDailyMissionProgress(date: string): DailyMissionProgress {
  return {
    date,
    progress: { harvest: 0, cook: 0, decorate: 0 },
    claimed: [],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isDailyMissionId(value: unknown): value is DailyMissionId {
  return DAILY_MISSIONS.some((mission) => mission.id === value);
}

export function normalizeAttendanceProgress(value: unknown): AttendanceProgress {
  if (!isRecord(value)) return { lastClaimDate: null, streak: 0 };

  const lastClaimDate =
    typeof value.lastClaimDate === 'string' ? value.lastClaimDate : null;
  const streak =
    typeof value.streak === 'number' && Number.isInteger(value.streak)
      ? Math.min(7, Math.max(0, value.streak))
      : 0;

  return { lastClaimDate, streak };
}

export function normalizeDailyMissionProgress(
  value: unknown,
  date: string
): DailyMissionProgress {
  if (!isRecord(value) || value.date !== date) {
    return createDailyMissionProgress(date);
  }

  const savedProgress = isRecord(value.progress) ? value.progress : {};
  const progress: Record<DailyMissionId, number> = {
    harvest: 0,
    cook: 0,
    decorate: 0,
  };

  for (const mission of DAILY_MISSIONS) {
    const savedValue = savedProgress[mission.id];
    if (typeof savedValue === 'number' && Number.isFinite(savedValue)) {
      progress[mission.id] = Math.min(
        mission.target,
        Math.max(0, Math.floor(savedValue))
      );
    }
  }

  const claimed = Array.isArray(value.claimed)
    ? value.claimed.filter(isDailyMissionId)
    : [];

  return { date, progress, claimed };
}

function dayNumber(dateKey: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const timestamp = Date.UTC(year, month - 1, day);
  const parsed = new Date(timestamp);

  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return null;
  }

  return timestamp;
}

function isYesterday(lastDate: string | null, today: string) {
  if (!lastDate) return false;
  const last = dayNumber(lastDate);
  const current = dayNumber(today);
  return last !== null && current !== null && current - last === 86_400_000;
}

export function getAttendanceDay(
  attendance: AttendanceProgress,
  today: string
) {
  if (attendance.lastClaimDate === today) {
    return Math.max(1, attendance.streak);
  }

  if (isYesterday(attendance.lastClaimDate, today)) {
    return attendance.streak >= 7 ? 1 : attendance.streak + 1;
  }

  return 1;
}
