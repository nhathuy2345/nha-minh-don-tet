import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { INITIAL_POT } from '@/data/initialData';
import { regenerateEnergy } from '@/lib/game-energy';
import { playGameSound } from '@/lib/game-audio';
import { potReady } from '@/lib/gameplay';
import type { CookingPot, DailyMissionId, PlayerStats, QuestActionId } from '@/types/game';

interface CookingOptions {
  cookSeconds: number;
  cookEnergy: number;
  initialPot?: CookingPot;
  initialEnergyTime: number;
  stats: PlayerStats;
  setStats: Dispatch<SetStateAction<PlayerStats>>;
  soundOn: boolean;
  showToast: (message: string) => void;
  award: (coins: number, xp: number, message: string) => void;
  recordQuestAction: (action: QuestActionId) => void;
  recordDailyAction: (action: DailyMissionId) => void;
  unlock: (collectionId: string) => void;
  onClose: () => void;
}

export function useCooking({ cookSeconds, cookEnergy, initialPot, initialEnergyTime, stats, setStats, soundOn,
  showToast, award, recordQuestAction, recordDailyAction, unlock, onClose }: CookingOptions) {
  const [pot, setPot] = useState(initialPot ?? INITIAL_POT);
  const [energyUpdatedAt, setEnergyUpdatedAt] = useState(initialEnergyTime);
  const cookingStartLock = useRef(pot.status === 'cooking');
  const cookingHarvestLock = useRef(false);

  const [potClock, setPotClock] = useState(Date.now);
  useEffect(() => {
    if (pot.status !== 'cooking' || pot.endsAt === null) return;
    const update = () => setPotClock(Date.now());
    update();
    const timer = window.setTimeout(update, Math.max(0, pot.endsAt - Date.now()) + 25);
    document.addEventListener('visibilitychange', update);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', update);
    };
  }, [pot.status, pot.endsAt]);

  useEffect(() => {
    if (stats.energy >= stats.maxEnergy) return;

    const timer = window.setInterval(() => {
      const energyState = regenerateEnergy(stats, energyUpdatedAt);
      if (energyState.stats.energy === stats.energy) return;

      setStats((previous) =>
        regenerateEnergy(previous, energyUpdatedAt).stats
      );
      setEnergyUpdatedAt(energyState.updatedAt);
    }, 5_000);

    return () => window.clearInterval(timer);
  }, [stats, energyUpdatedAt, setStats]);

  const handleStartCook = () => {
    if (pot.status !== 'empty' || cookingStartLock.current) return;

    const currentEnergy = regenerateEnergy(stats, energyUpdatedAt);
    if (currentEnergy.stats.energy < cookEnergy) {
      setStats((previous) => ({
        ...previous,
        energy: currentEnergy.stats.energy,
      }));
      setEnergyUpdatedAt(currentEnergy.updatedAt);
      showToast(`Cần ${cookEnergy} năng lượng để nấu bánh. Năng lượng hồi 1 điểm/phút.`);
      return;
    }

    cookingStartLock.current = true;
    cookingHarvestLock.current = false;
    setStats((previous) => ({
      ...previous,
      energy: currentEnergy.stats.energy - cookEnergy,
    }));
    setEnergyUpdatedAt(currentEnergy.updatedAt);
    setPot({
      status: 'cooking',
      batchCount: 1,
      endsAt: Date.now() + cookSeconds * 1_000,
    });
    recordQuestAction('cook');
    onClose();
    playGameSound('tap', soundOn);
    showToast(`Gói bánh thành công! Nồi đang luộc, quay lại sau ${cookSeconds} giây nhé.`);
  };

  const handleHarvestPot = () => {
    if (!potReady(pot, Date.now()) || cookingHarvestLock.current) return;
    const isTimedCookReady = pot.status === 'cooking' && pot.endsAt !== null;
    cookingHarvestLock.current = true;
    const coinReward = isTimedCookReady ? 2000 : 500;
    const xpReward = isTimedCookReady ? 40 : 20;
    recordDailyAction('cook');
    unlock('col-banh-chung');
    award(coinReward, xpReward,
      `Vớt bánh thành công! (+${coinReward.toLocaleString('vi-VN')} xu & +${xpReward} XP)`);
    setPot({ status: 'empty', batchCount: 0, endsAt: null });
    cookingStartLock.current = false;
    onClose();
  };

  return { pot, energyUpdatedAt, ready: potReady(pot, potClock), handleStartCook, handleHarvestPot };
}
