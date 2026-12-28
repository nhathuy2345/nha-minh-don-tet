'use client';

import { GameIcon } from './TetIcons';
import { useState } from 'react';
import { DailyMissionId, DailyMissionProgress, Quest } from '@/types/game';
import { DAILY_MISSIONS } from '@/data/initialData';

interface QuestPanelProps {
  quests: Quest[];
  dailyProgress: DailyMissionProgress;
  hasCheckedInToday: boolean;
  onClaimQuest: (questId: string) => void;
  onClaimDailyMission: (missionId: DailyMissionId) => void;
  onOpenAttendance: () => void;
}

export default function QuestPanel({
  quests,
  dailyProgress,
  hasCheckedInToday,
  onClaimQuest,
  onClaimDailyMission,
  onOpenAttendance,
}: QuestPanelProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="pointer-events-auto fixed top-20 left-3 z-30 rounded-full border-2 border-amber-300 bg-amber-50/95 px-3 py-1.5 text-xs font-extrabold text-amber-950 shadow transition hover:bg-amber-100"
      >
        <GameIcon name="journey" size={19} /> Nhiệm vụ
      </button>
      <aside
        className={`${isOpen ? 'block' : 'hidden'} fixed top-32 right-2 left-2 z-20 max-h-[calc(100dvh-13rem)] overflow-y-auto rounded-2xl border-2 border-amber-400/90 bg-amber-50/95 p-3 text-amber-950 shadow-lg backdrop-blur-sm sm:top-32 sm:right-auto sm:left-3 sm:max-h-[calc(100vh-10rem)] sm:w-64`}
      >
        <div className="mb-2 flex items-center justify-between gap-1">
          <h2 className="text-xs font-extrabold tracking-wide uppercase">
            Nhiệm vụ Tết
          </h2>
          <button
            type="button"
            onClick={onOpenAttendance}
            className="rounded-full bg-red-700 px-2 py-1 text-[10px] font-extrabold text-yellow-100 shadow-sm transition hover:bg-red-600"
          >
            <GameIcon name={hasCheckedInToday ? 'check' : 'stamp'} /> {hasCheckedInToday ? 'Đã điểm danh' : 'Điểm danh'}
          </button>
        </div>

        <ul className="space-y-1.5 text-xs text-amber-950">
          {quests.map((q) => {
            const isDone = q.progress >= q.target;
            return (
              <li
                key={q.id}
                onClick={() => isDone && !q.completed && onClaimQuest(q.id)}
                className={`flex items-center justify-between gap-2 rounded-lg px-2 py-1 transition ${
                  isDone
                    ? 'cursor-pointer bg-emerald-100/80 font-semibold text-emerald-900'
                    : 'bg-amber-100/60'
                }`}
              >
                <span className={q.completed ? 'line-through opacity-70' : ''}>
                  <GameIcon name={q.completed ? 'check' : isDone ? 'gift' : 'star'} /> {q.title}
                </span>
                <span className="shrink-0 font-bold">
                  {q.progress}/{q.target}
                </span>
              </li>
            );
          })}
        </ul>

        <div className="my-2 border-t border-amber-300" />
        <h3 className="mb-1.5 text-[10px] font-extrabold tracking-wide text-red-800 uppercase">
          Nhiệm vụ hôm nay
        </h3>
        <ul className="space-y-1.5 text-xs">
          {DAILY_MISSIONS.map((mission) => {
            const progress = dailyProgress.progress[mission.id];
            const claimed = dailyProgress.claimed.includes(mission.id);
            const isReady = progress >= mission.target;

            return (
              <li
                key={mission.id}
                className="rounded-lg bg-amber-100/80 px-2 py-1.5"
              >
                <div className="flex items-start justify-between gap-1">
                  <span className={claimed ? 'line-through opacity-60' : 'font-semibold'}>
                    {mission.title}
                  </span>
                  <span className="shrink-0 font-bold">
                    {progress}/{mission.target}
                  </span>
                </div>
                {claimed ? (
                  <p className="mt-1 text-[10px] font-bold text-emerald-700">Đã nhận quà</p>
                ) : (
                  <button
                    type="button"
                    disabled={!isReady}
                    onClick={() => onClaimDailyMission(mission.id)}
                    className="mt-1 rounded-md bg-emerald-700 px-2 py-0.5 text-[10px] font-extrabold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-600"
                  >
                    Nhận <GameIcon name="coin" /> {mission.rewardCoins} xu + <GameIcon name="star" /> {mission.rewardXp} XP
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </aside>
    </>
  );
}
