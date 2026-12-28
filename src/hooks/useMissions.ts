import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { INITIAL_QUESTS, DAILY_CHECKIN_REWARDS, DAILY_MISSIONS } from '@/data/initialData';
import { createDailyMissionProgress, getAttendanceDay, getVietnamDayKey,
  normalizeAttendanceProgress, normalizeDailyMissionProgress } from '@/lib/daily-game';
import { playGameSound } from '@/lib/game-audio';
import type { DailyMissionId, PlayerStats, QuestActionId } from '@/types/game';
import type { GameSave } from '@/types/save';

export function useMissions(saved: GameSave | undefined, soundOn: boolean,
  setStats: Dispatch<SetStateAction<PlayerStats>>, showToast: (message: string) => void,
  award: (coins: number, xp: number, message: string) => void) {
  const [today, setToday] = useState(() => getVietnamDayKey());
  const [attendance, setAttendance] = useState(() => normalizeAttendanceProgress(saved?.attendance));
  const [dailyMissions, setDailyMissions] = useState(() => normalizeDailyMissionProgress(saved?.dailyMissions, today));
  const [lixiClaimedDate, setLixiClaimedDate] = useState(saved?.lixiClaimedDate ?? null);
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [quests, setQuests] = useState(() => INITIAL_QUESTS.map(definition => {
    const previous = saved?.quests.find(q => q.id === definition.id);
    return {
      ...definition,
      completed: previous?.completed === true,
      progress: Math.min(definition.target, previous?.progress ?? 0),
    };
  }));
  const questClaimLocks = useRef(new Set<string>());
  const dailyClaimLocks = useRef(new Set<string>());
  const attendanceClaimLocks = useRef(new Set<string>());
  const lixiClaimLocks = useRef(new Set<string>());
  useEffect(() => {
    const refreshDay = () => {
      const date = getVietnamDayKey();
      setToday(date);
      setDailyMissions((previous) =>
        previous.date === date
          ? previous
          : createDailyMissionProgress(date)
      );
    };
    const timer = window.setInterval(refreshDay, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const recordDailyAction = (missionId: DailyMissionId) => {
    const date = getVietnamDayKey();
    const mission = DAILY_MISSIONS.find((item) => item.id === missionId);
    if (!mission) return;

    setToday(date);
    setDailyMissions((previous) => {
      const current = normalizeDailyMissionProgress(previous, date);
      return {
        ...current,
        progress: {
          ...current.progress,
          [missionId]: Math.min(
            mission.target,
            current.progress[missionId] + 1
          ),
        },
      };
    });
  };

  const handleClaimDailyMission = (missionId: DailyMissionId) => {
    const date = getVietnamDayKey();
    const mission = DAILY_MISSIONS.find((item) => item.id === missionId);
    if (!mission) return;

    const current = normalizeDailyMissionProgress(dailyMissions, date);
    const lockKey = `${date}:${missionId}`;
    if (
      current.progress[missionId] < mission.target ||
      current.claimed.includes(missionId) ||
      dailyClaimLocks.current.has(lockKey)
    ) {
      return;
    }

    dailyClaimLocks.current.add(lockKey);
    setToday(date);
    setDailyMissions((previous) => {
      const latest = normalizeDailyMissionProgress(previous, date);
      if (
        latest.progress[missionId] < mission.target ||
        latest.claimed.includes(missionId)
      ) {
        return latest;
      }
      return { ...latest, claimed: [...latest.claimed, missionId] };
    });
    award(mission.rewardCoins, mission.rewardXp, `Đã nhận quà nhiệm vụ (+${mission.rewardCoins} xu & +${mission.rewardXp} XP)`);
  };

  const handleCheckInClaim = (day: number) => {
    const date = getVietnamDayKey();
    const activeDay = getAttendanceDay(attendance, date);
    const lockKey = date;
    if (
      attendance.lastClaimDate === date ||
      activeDay !== day ||
      attendanceClaimLocks.current.has(lockKey)
    ) {
      return;
    }

    attendanceClaimLocks.current.add(lockKey);
    const reward = DAILY_CHECKIN_REWARDS[activeDay - 1];
    setToday(date);
    playGameSound('reward', soundOn);
    setAttendance({ lastClaimDate: date, streak: activeDay });
    setStats((previous) => ({ ...previous, coins: previous.coins + reward }));
    setShowAttendanceModal(false);
    showToast(`Điểm danh ngày ${activeDay}: nhận ${reward.toLocaleString('vi-VN')} xu!`);
  };

  const handleClaimQuest = (questId: string) => {
    const q = quests.find((item) => item.id === questId);
    const lockKey = questId;
    if (
      !q ||
      q.completed ||
      q.progress < q.target ||
      questClaimLocks.current.has(lockKey)
    ) {
      return;
    }

    questClaimLocks.current.add(lockKey);
    setQuests((prev) =>
      prev.map((item) =>
        item.id === questId ? { ...item, completed: true } : item
      )
    );

    award(q.rewardCoins, q.rewardXp, `Hoàn thành "${q.title}" (+${q.rewardCoins.toLocaleString('vi-VN')} xu & +${q.rewardXp} XP)`);
  };

  const recordQuestAction = (actionId: QuestActionId) => {
    setQuests((previous) =>
      previous.map((quest) =>
        quest.actionId !== actionId || quest.completed
          ? quest
          : { ...quest, progress: Math.min(quest.target, quest.progress + 1) }
      )
    );
  };

  const handleClaimLixi = (gold: number, ingots: number) => {
    const date = getVietnamDayKey();
    const lockKey = date;
    if (lixiClaimedDate === date || lixiClaimLocks.current.has(lockKey)) return;

    lixiClaimLocks.current.add(lockKey);
    setLixiClaimedDate(date);
    setStats((prev) => ({
      ...prev,
      coins: prev.coins + gold,
      goldBars: prev.goldBars + ingots,
    }));
    playGameSound('reward', soundOn);
    showToast(`Nhận lì xì +${gold.toLocaleString('vi-VN')} xu & +${ingots} thỏi vàng!`);
  };

  return {
    quests, today, attendance, dailyMissions, lixiClaimedDate, showAttendanceModal,
    setShowAttendanceModal, recordDailyAction, recordQuestAction, handleClaimQuest,
    handleCheckInClaim, handleClaimDailyMission, handleClaimLixi,
  };
}
