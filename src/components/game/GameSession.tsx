'use client';

import { GameIcon } from '@/components/game/TetIcons';
import { useCooking } from '@/hooks/useCooking';
import { useMissions } from '@/hooks/useMissions';
import { useGarden } from '@/hooks/useGarden';
import { useCallback, useEffect, useRef, useState } from 'react';
import TopBar from '@/components/game/TopBar';
import QuestPanel from '@/components/game/QuestPanel';
import BottomBar from '@/components/game/BottomBar';
import GameCanvas from '@/components/game/GameCanvas';
import {
  HOUSE_OPTIONS,
  type HouseOption,
  type HouseStyleId,
} from '@/data/houses';
import InteractiveTutorial from '@/components/game/InteractiveTutorial';
import {
  EXPLORE_LOCATIONS,
  FULL_FESTIVE_ITEMS,
  TET_DAILY_CHAIN,
  VIRTUAL_FAMILY,
} from '@/data/tetContent';
import {
  AccessibilitySettings,
  CoopMember,
  CoopRole,
  JournalEntry,
  StyleBranchId,
  TetQuestStageId,
  TetThemeCard,
} from '@/types/game';
import { addXpWithLevelUp, getRankByLevel } from '@/lib/ranks';
import { regenerateEnergy } from '@/lib/game-energy';
import { playGameSound, speakVietnamese, startTetMusic, stopTetMusic, stopVietnameseSpeech } from '@/lib/game-audio';
import { supabase } from '@/lib/supabase';
import { INITIAL_STATS } from '@/data/initialData';
import type { GameConfig } from '@/lib/game-config';
import type { ActiveModal, PlayerStats, ExploreLocation } from '@/types/game';
import dynamic from 'next/dynamic';
import ExploreScene from './ExploreScene';

import { createStorage, type Loaded } from '@/lib/game-storage';
import { stageRequirements, type JourneyProgress } from '@/lib/gameplay';
import GameLoading from './GameLoading';

const TetHubModal = dynamic(() => import('./TetHubModal'), { loading: GameLoading });
const SpringCleaningModal = dynamic(() => import('./SpringCleaningModal'), { loading: GameLoading });
const GiaoThuaOverlay = dynamic(() => import('./GiaoThuaOverlay'), { loading: GameLoading });
const ShopModal = dynamic(() => import('./ShopModal'), { loading: GameLoading });
const CookModal = dynamic(() => import('./CookModal'), { loading: GameLoading });
const MaiDecorModal = dynamic(() => import('./MaiDecorModal'), { loading: GameLoading });
const AccountModal = dynamic(() => import('./AccountModal'), { loading: GameLoading });
const HouseSelectModal = dynamic(() => import('./HouseSelectModal'), { loading: GameLoading });
const AttendanceModal = dynamic(() => import('./AttendanceModal'), { loading: GameLoading });
const LixiModal = dynamic(() => import('./LixiModal'), { loading: GameLoading });
const FriendsModal = dynamic(() => import('./FriendsModal'), { loading: GameLoading });
const InventoryModal = dynamic(() => import('./InventoryModal'), { loading: GameLoading });

export default function GameSession({ loaded, config }: { loaded: Loaded; config: GameConfig }) {
  const { account, saved } = loaded;
  const stages = TET_DAILY_CHAIN.map(stage => ({ ...stage, ...config.journey[stage.id] }));
  const [syncError, setSyncError] = useState('');
  const [retryingSave, setRetryingSave] = useState(false);
  const [storage] = useState(() => createStorage(loaded, setSyncError));
  const [requestedPanel] = useState(() => new URLSearchParams(window.location.search).get('open'));
  const [showAccountModal, setShowAccountModal] = useState(requestedPanel === 'account');

  const [energy] = useState(() => regenerateEnergy(saved?.stats ?? { ...INITIAL_STATS, coins: config.initialCoins }, saved?.energyUpdatedAt ?? Date.now()));
  const [stats, setStats] = useState<PlayerStats>(energy.stats);
  const [showGiaoThua, setShowGiaoThua] = useState<boolean | undefined>(requestedPanel === 'fireworks' ? true : undefined);
  const [journey, setJourney] = useState<JourneyProgress>(() => saved?.journey ?? {
    carpReleased: 0,
    countdownDone: false,
    wishSent: Boolean(saved?.friendClaims?.length || (saved?.collectiveWishes?.length ?? 0) > 1),
  });
  const [requestedHouse] = useState(() => HOUSE_OPTIONS.find(h =>
    h.id === new URLSearchParams(window.location.search).get('house')));
  const [showTutorial, setShowTutorial] = useState(() => !(saved?.tutorialDone ?? (!account && localStorage.getItem('tet_tutorial_done') === '1')));
  const [starterHintsDismissed, setStarterHintsDismissed] = useState(() => saved?.starterHintsDismissed ?? !showTutorial);
  const [bonusClaims, setBonusClaims] = useState(saved?.bonusClaims ?? []);
  const [friendClaims, setFriendClaims] = useState(saved?.friendClaims ?? []);
  const [soundOn, setSoundOn] = useState(saved?.soundOn ?? true);
  const handleToggleSound = () => {
    const nextSoundOn = !soundOn;
    setSoundOn(nextSoundOn);
    if (nextSoundOn) startTetMusic();
    else {
      stopTetMusic();
      stopVietnameseSpeech();
    }
  };
  const [selectedHouseId, setSelectedHouseId] = useState<HouseStyleId>(requestedHouse?.id ?? saved?.selectedHouseId ?? 'nha-que');
  const [showHouseModal, setShowHouseModal] = useState(false);
  const [activeModal, setActiveModal] = useState<ActiveModal>(
    requestedPanel === 'shop' || requestedPanel === 'tet-hub' ? requestedPanel : null,
  );
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [warmth, setWarmth] = useState(saved?.warmth ?? 20);
  const [completedStages, setCompletedStages] = useState<TetQuestStageId[]>(saved?.completedStages ?? []);
  const [styleChoices, setStyleChoices] = useState<Record<string, StyleBranchId>>(saved?.styleChoices ?? {});
  const [coopMembers, setCoopMembers] = useState<CoopMember[]>(saved?.coopMembers ?? [
    { id: 'local', name: 'Bạn', role: 'decorate', avatar: '🧑', progress: 45, isLocal: true },
    { id: 'mom', name: 'Mẹ', role: 'cook', avatar: '👩', progress: 60 },
  ]);
  const [familyLevels, setFamilyLevels] = useState<Record<string, number>>(saved?.familyLevels ?? {});
  const [exploredLocations, setExploredLocations] = useState<string[]>(saved?.exploredLocations ?? []);
  const [location, setLocation] = useState<ExploreLocation['id'] | null>(null);
  const [showSpringCleaning, setShowSpringCleaning] = useState(false);
  const [passportRewardClaimed, setPassportRewardClaimed] = useState(saved?.passportRewardClaimed ?? false);
  const passportRewardLock = useRef(false);
  const legacyFireworkCount = saved?.fireworkCount ?? 3;
  const [unlockedCollections, setUnlockedCollections] = useState<string[]>(() => {
    const unlocked = new Set(saved?.unlockedCollections ?? []);
    if (saved?.items.some(i => i.imageUrl.includes('/dao.') && saved.treeOrnaments?.[i.id]?.length) ||
        saved?.exploredLocations?.includes('lang-que')) unlocked.add('col-hoa-dao');
    if (saved?.items.some(i => i.imageUrl.includes('cau-doi'))) unlocked.add('col-cau-doi');
    if (saved?.quests.some(q => q.id === 'goi-banh' && q.progress >= 1)) unlocked.add('col-banh-chung');
    return [...unlocked];
  });
  const [activeTheme, setActiveTheme] = useState<TetThemeCard['id']>(saved?.activeTheme ?? 'tet-lang-que');
  const [journal, setJournal] = useState<JournalEntry[]>(saved?.journal ?? []);
  const [accessibility, setAccessibility] = useState<AccessibilitySettings>({
    reducedMotion: false,
    audioDescriptions: false,
    keyboardNav: true,
    ...saved?.accessibility,
  });
  const [collectiveWishes, setCollectiveWishes] = useState<string[]>(saved?.collectiveWishes ?? [
    'Chúc cả nhà năm mới bình an, sum vầy!',
  ]);

  const toastTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(toastTimer.current), []);
  const showToast = (msg: string) => {
    window.clearTimeout(toastTimer.current);
    setToast(msg);
    if (accessibility.audioDescriptions && soundOn && !location && !showSpringCleaning) {
      speakVietnamese(msg, true);
    }
    toastTimer.current = window.setTimeout(() => setToast(null), 2500);
  };

  const award = (coins: number, xp: number, message: string) => {
    const result = addXpWithLevelUp(stats.level, stats.xp, xp);
    playGameSound(result.leveledUp ? 'level-up' : 'reward', soundOn);
    if (result.leveledUp) {
      const rank = getRankByLevel(result.level);
      showToast(`Lên CẤP ${result.level} (${rank.title})!`);
    } else showToast(message);
    setStats(prev => {
      const next = addXpWithLevelUp(prev.level, prev.xp, xp);
      return { ...prev, coins: prev.coins + coins, level: next.level, xp: next.xp };
    });
  };
  const {
    quests, today, attendance, dailyMissions, lixiClaimedDate, showAttendanceModal,
    setShowAttendanceModal, recordDailyAction, recordQuestAction, handleClaimQuest,
    handleCheckInClaim, handleClaimDailyMission, handleClaimLixi,
  } = useMissions(saved, soundOn, setStats, showToast, award);

  const cooked = quests.some(q => q.actionId === 'cook' && (q.completed || q.progress >= q.target));
  const requirements = stageRequirements(journey, exploredLocations, cooked, !!lixiClaimedDate);
  const markWish = () => setJourney(j => j.wishSent ? j : { ...j, wishSent: true });
  const markCountdown = useCallback(() => setJourney(j => j.countdownDone ? j : { ...j, countdownDone: true }), []);
  const unlock = (id: string) => setUnlockedCollections(prev => prev.includes(id) ? prev : [...prev, id]);

  const addJournal = (title: string, detail: string) => {
    const timestamp = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    setJournal((prev) => [{ id: `${Date.now()}`, timestamp, title, detail }, ...prev.slice(0, 19)]);
  };
  const { pot, energyUpdatedAt, ready: cookReady, handleStartCook, handleHarvestPot } = useCooking({
    cookSeconds: config.cookSeconds, cookEnergy: config.cookEnergy,
    initialPot: saved?.pot, initialEnergyTime: energy.updatedAt, stats, setStats, soundOn,
    showToast, award, recordQuestAction, recordDailyAction, unlock, onClose: () => setActiveModal(null),
  });

  const decorateMode = activeModal === 'decorate';
  const currentHouse =
    HOUSE_OPTIONS.find((h) => h.id === selectedHouseId) ?? HOUSE_OPTIONS[0];

  const {
    items, setItems, visibleItems, potPos, setPotPos, treeOrnaments, decoratingTree, setDecoratingTree,
    handleStore, handleMoveItem, handleApplyLayout, handleRestoreLayout, handleClickItem,
    handleSaveTreeDecor, handleBuyItem, handleBuyBundle,
  } = useGarden({ loaded, shopItems: config.items, stats, setStats, setActiveModal, recordDailyAction,
    recordQuestAction, showToast, soundOn, unlock });

  useEffect(() => {
    if (!requestedHouse && !requestedPanel) return;
    const url = new URL(window.location.href);
    if (requestedHouse) url.searchParams.delete('house');
    if (requestedPanel) url.searchParams.delete('open');
    window.history.replaceState(window.history.state, '', url);
  }, [requestedHouse, requestedPanel]);

  useEffect(() => {
    const flush = () => { void storage.flush(); };
    const retry = () => { void storage.retry(); };
    const onHidden = () => { if (document.hidden) flush(); };
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (storage.pending && !storage.requiresReload) event.preventDefault();
    };
    window.addEventListener('pagehide', flush);
    window.addEventListener('online', retry);
    window.addEventListener('beforeunload', beforeUnload);
    document.addEventListener('visibilitychange', onHidden);
    return () => {
      window.removeEventListener('pagehide', flush);
      window.removeEventListener('online', retry);
      window.removeEventListener('beforeunload', beforeUnload);
      document.removeEventListener('visibilitychange', onHidden);
      flush();
    };
  }, [storage]);

  useEffect(() => {
    if (!soundOn) {
      stopTetMusic();
      return;
    }

    const startMusicAfterInteraction = () => {
      startTetMusic();
      window.removeEventListener('pointerdown', startMusicAfterInteraction);
      window.removeEventListener('keydown', startMusicAfterInteraction);
    };
    window.addEventListener('pointerdown', startMusicAfterInteraction);
    window.addEventListener('keydown', startMusicAfterInteraction);

    return () => {
      window.removeEventListener('pointerdown', startMusicAfterInteraction);
      window.removeEventListener('keydown', startMusicAfterInteraction);
      stopTetMusic();
    };
  }, [soundOn]);

  // Khách lưu trên thiết bị. Tài khoản lưu trên Supabase.
  useEffect(() => {
    storage.save({
      version: 2, journey, tutorialDone: !showTutorial, starterHintsDismissed,
      warmth, completedStages, styleChoices, coopMembers, familyLevels,
      exploredLocations, passportRewardClaimed, unlockedCollections, activeTheme,
      journal, accessibility, collectiveWishes, fireworkCount: legacyFireworkCount, bonusClaims, friendClaims, potPos,
      stats,
      quests,
      items,
      pot,
      energyUpdatedAt,
      soundOn,
      selectedHouseId,
      treeOrnaments,
      attendance,
      dailyMissions,
      lixiClaimedDate,
    });
  }, [
    storage, journey, showTutorial, starterHintsDismissed,
    warmth, completedStages, styleChoices, coopMembers, familyLevels,
    exploredLocations, passportRewardClaimed, unlockedCollections, activeTheme,
    journal, accessibility, collectiveWishes, legacyFireworkCount, bonusClaims, friendClaims, potPos,
    stats,
    quests,
    items,
    pot,
    energyUpdatedAt,
    soundOn,
    selectedHouseId,
    treeOrnaments,
    attendance,
    dailyMissions,
    lixiClaimedDate,
  ]);

  const handleLogin = async (
    email: string,
    password: string,
    username: string,
    avatar: string,
    register: boolean
  ) => {
    await storage.retry();
    if (storage.pending) throw new Error('Chưa lưu xong tiến trình.');
    const { data, error } = register
      ? await supabase.auth.signUp({ email, password, options: { data: { username, avatar } } })
      : await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    if (!data.session) throw new Error('Vui lòng kiểm tra email để xác nhận tài khoản.');
  };

  const handleLogout = async () => {
    await storage.retry();
    if (storage.pending) throw new Error('Chưa đồng bộ xong. Hãy thử lại trước khi đăng xuất.');
    const { error } = await supabase.auth.signOut({ scope: 'local' });
    if (error) throw error;
  };

  const handleRetrySave = async () => {
    setRetryingSave(true);
    try {
      await storage.retry();
      if (!storage.pending) showToast('Đã lưu tiến trình.');
    } finally {
      setRetryingSave(false);
    }
  };

  const openGiaoThua = async () => {
    await storage.flush();
    setShowGiaoThua(true);
  };

  const handleSelectHouse = (house: HouseOption) => {
    setSelectedHouseId(house.id);
    setShowHouseModal(false);
    showToast(`Đã đổi bối cảnh sang ${house.name}!`);
  };

  const bonusLocks = useRef(new Set(bonusClaims));
  const handleBonus = ({ warmth, coins, energy, toast, journalTitle, journalDetail }: {
    warmth?: number; coins?: number; energy?: number; toast: string; journalTitle: string; journalDetail: string;
  }) => {
    if (bonusLocks.current.has(journalTitle)) {
      showToast('Bạn đã nhận thưởng hoạt động này.');
      return;
    }
    bonusLocks.current.add(journalTitle);
    setBonusClaims(prev => [...prev, journalTitle]);
    setWarmth(prev => prev + (warmth ?? 0));
    setStats(prev => ({ ...prev, coins: prev.coins + (coins ?? 0),
      energy: Math.min(prev.maxEnergy, prev.energy + (energy ?? 0)) }));
    addJournal(journalTitle, journalDetail);
    showToast(toast);
  };

  const handleSendWish = (friendName: string, message: string) => {
    if (friendClaims.includes(friendName)) return;
    markWish();
    addJournal(`Chúc Tết ${friendName}`, message);
    setFriendClaims(prev => [...prev, friendName]);
    setStats((prev) => ({ ...prev, coins: prev.coins + 200 }));
    playGameSound('reward', soundOn);
    showToast(`Đã gửi lời chúc Tết đến ${friendName} (+200 xu)`);
  };

  const stageLocks = useRef(new Set<TetQuestStageId>());
  const completeStage = (stageId: TetQuestStageId, cleaned = false) => {
    if (requirements[stageId] || (stageId === 'don-nha' && !cleaned) ||
        completedStages.includes(stageId) || stageLocks.current.has(stageId)) return;
    if (cleaned) setJourney(j => ({ ...j, cleaned: true }));
    stageLocks.current.add(stageId);
    const stage = stages.find((s) => s.id === stageId);
    if (!stage) return;
    const nextCompleted = [...completedStages, stageId];
    setCompletedStages(nextCompleted);
    setWarmth((w) => w + stage.rewardWarmth);
    setStats((prev) => ({
      ...prev,
      coins: prev.coins + stage.rewardCoins,
      ...addXpWithLevelUp(prev.level, prev.xp, stage.rewardXp),
    }));
    if (stageId === 'goi-banh') {
      setUnlockedCollections((c) => (c.includes('col-banh-chung') ? c : [...c, 'col-banh-chung']));
    }
    if (stageId === 'mam-ngu-qua') {
      setUnlockedCollections((c) => (c.includes('col-mam-ngu-qua') ? c : [...c, 'col-mam-ngu-qua']));
    }
    if (nextCompleted.length === TET_DAILY_CHAIN.length) {
      setItems((prev) => {
        const existingIds = new Set(prev.map((i) => i.id));
        const extras = FULL_FESTIVE_ITEMS.filter((f) => !existingIds.has(f.id));
        return [...prev, ...extras];
      });
      addJournal('Đủ đầy sắc xuân!', 'Hoàn thành tất cả nhiệm vụ Tết, sân nhà đã rực rỡ đón xuân.');
      showToast('Hoàn thành mọi nhiệm vụ! Sân nhà đã bừng sáng đón Tết!');
    } else {
      addJournal(stage.title, `Nhận +${stage.rewardCoins} xu và +${stage.rewardWarmth} Ấm áp.`);
      showToast(`Hoàn thành: ${stage.title}!`);
    }
  };

  return (
    <div className="relative h-dvh w-full overflow-hidden select-none">
      {(syncError || retryingSave) && <div className="pointer-events-auto fixed inset-x-0 top-0 z-[200] flex flex-wrap items-center justify-center gap-x-4 gap-y-1 bg-red-900 p-2 text-center text-white">
        <span role="status">{retryingSave ? 'Đang lưu tiến trình…' : syncError}</span>
        {storage.requiresReload ? (
          <button type="button" className="min-h-11 cursor-pointer rounded-lg bg-amber-100 px-4 font-bold text-red-950" onClick={() => window.location.reload()}>
            Tải bản tài khoản
          </button>
        ) : (
          <button type="button" disabled={retryingSave} className="min-h-11 cursor-pointer rounded-lg bg-amber-100 px-4 font-bold text-red-950 disabled:cursor-wait disabled:opacity-60" onClick={handleRetrySave}>
            Thử lưu lại
          </button>
        )}
      </div>}
      <GameCanvas
        potPos={potPos}
        setPotPos={setPotPos}
        bgUrl={currentHouse.bgUrl}
        pot={pot}
        items={visibleItems}
        treeOrnaments={treeOrnaments}
        decorateMode={decorateMode}
        isFullFestive={completedStages.length === TET_DAILY_CHAIN.length}
        reducedMotion={accessibility.reducedMotion}
        keyboardNav={accessibility.keyboardNav}
        onClickPot={() => setActiveModal('cook')}
        onClickItem={handleClickItem}
        onMoveItem={handleMoveItem}
        onStoreItem={id => handleStore(id, true)}
        onSaveDecorate={() => {
          setActiveModal(null);
          showToast('Đã lưu bố cục trang trí!');
        }}
        onApplyLayout={handleApplyLayout}
        onRestoreLayout={handleRestoreLayout}
      />

      <TopBar
        account={account}
        stats={stats}
        soundOn={soundOn}
        onToggleSound={handleToggleSound}
        onOpenAccount={() => setShowAccountModal(true)}
      />

      {config.announcement && !announcementDismissed && (
        <aside className="fixed left-1/2 top-24 z-20 flex w-[min(90vw,38rem)] -translate-x-1/2 items-center gap-3 rounded-xl border border-amber-400 bg-red-950/95 px-3 py-2 text-xs text-amber-50 shadow-lg lg:top-16">
          <GameIcon name="spark" />
          <p className="min-w-0 flex-1 break-words">{config.announcement}</p>
          <button className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/10" type="button" aria-label="Ẩn thông báo game" onClick={() => setAnnouncementDismissed(true)}>
            <GameIcon name="close" />
          </button>
        </aside>
      )}

      {/* Nút mở chọn kiểu nhà */}
      <button
        onClick={() => setShowHouseModal(true)}
        aria-haspopup="dialog"
        className="fixed top-20 right-2 z-20 flex items-center gap-1.5 rounded-full border-2 border-amber-300 bg-gradient-to-b from-red-500 via-red-600 to-red-700 px-3 py-1.5 text-[10px] font-extrabold text-white shadow-[0_2px_0_#7f1d1d] transition hover:brightness-110 active:scale-95 lg:top-16 sm:right-3 sm:px-4 sm:text-xs"
      >
        <GameIcon name="house" size={20} /> Đổi kiểu nhà
      </button>

      <QuestPanel
        quests={quests}
        dailyProgress={dailyMissions}
        hasCheckedInToday={attendance.lastClaimDate === today}
        onClaimQuest={handleClaimQuest}
        onClaimDailyMission={handleClaimDailyMission}
        onOpenAttendance={() => setShowAttendanceModal(true)}
      />

      <BottomBar
        activeModal={activeModal}
        onSelect={setActiveModal}
        readyBadges={{
          cook: cookReady,
          lixi: lixiClaimedDate !== today,
          'tet-hub': completedStages.length < TET_DAILY_CHAIN.length,
        }}
      />

      <div role="status" className="sr-only">{toast}</div>
      {toast && (
        <div aria-hidden="true" className="pointer-events-none fixed top-20 left-1/2 z-50 -translate-x-1/2 rounded-full border-2 border-yellow-300 bg-amber-950/90 px-4 py-1.5 text-xs font-extrabold text-yellow-200 shadow-xl">
          <GameIcon name="spark" /> {toast}
        </div>
      )}

      {showAttendanceModal && today && (
        <AttendanceModal
          attendance={attendance}
          today={today}
          onClaim={handleCheckInClaim}
          onClose={() => setShowAttendanceModal(false)}
        />
      )}

      {showAccountModal && (
        <AccountModal
          currentAccount={account}
          onLogin={handleLogin}
          onLogout={handleLogout}
          onClose={() => setShowAccountModal(false)}
        />
      )}

      {showHouseModal && (
        <HouseSelectModal
          selectedHouseId={selectedHouseId}
          onSelectHouse={handleSelectHouse}
          onClose={() => setShowHouseModal(false)}
        />
      )}

      {activeModal === 'shop' && (
        <ShopModal
          coins={stats.coins}
          shopItems={config.items}
          bundles={config.bundles}
          onBuy={handleBuyItem}
          onBuyBundle={handleBuyBundle}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'cook' && (
        <CookModal
          pot={pot}
          energy={stats.energy}
          cookEnergy={config.cookEnergy}
          onStartCook={handleStartCook}
          onHarvest={handleHarvestPot}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'lixi' && (
        <LixiModal
          claimedToday={lixiClaimedDate === today}
          onClaimLixi={handleClaimLixi}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'friends' && (
        <FriendsModal
          claimed={friendClaims}
          onSendWish={handleSendWish}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'inventory' && (
        <InventoryModal
          items={items}
          onStore={handleStore}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'tet-hub' && (
        <TetHubModal
          stages={stages}
          fireworkLimit={config.fireworkLimit}
          fireworkFinishedLimit={config.fireworkFinishedLimit}
          onClose={() => setActiveModal(null)}
          warmth={warmth}
          completedStages={completedStages}
          requirements={requirements}
          wishSent={journey.wishSent}
          carpReleased={journey.carpReleased}
          onReleaseCarp={() => setJourney(j => ({ ...j, carpReleased: Math.min(3, j.carpReleased + 1) }))}
          onCountdownDone={markCountdown}
          onOpenActivity={setActiveModal}
          onCompleteStage={stage => completeStage(stage)}
          styleChoices={styleChoices}
          onSelectStyleChoice={(choiceId, branch) => {
            setStyleChoices((prev) => ({ ...prev, [choiceId]: branch }));
            if (!styleChoices[choiceId]) setWarmth((w) => w + 10);
            addJournal('Chọn phong cách Tết', `Đã chọn hướng ${branch === 'traditional' ? 'truyền thống' : 'hiện đại'}.`);
            showToast('Đã cập nhật phong cách đón Tết!');
          }}
          coopMembers={coopMembers}
          onChangeCoopRole={(role: CoopRole) => {
            setCoopMembers((prev) => prev.map((m) => (m.isLocal ? { ...m, role } : m)));
            showToast('Đã đổi vai trò hợp tác gia đình!');
          }}
          onAddCoopFriend={() => {
            const extras: CoopMember[] = [
              { id: 'dad', name: 'Bố', role: 'welcome', avatar: '👨', progress: 50 },
              { id: 'sis', name: 'Em gái', role: 'decorate', avatar: '👧', progress: 40 },
            ];
            const next = extras.find((e) => !coopMembers.some((m) => m.id === e.id));
            if (next) {
              setCoopMembers((prev) => [...prev, next]);
              setWarmth((w) => w + 10);
              addJournal('Hợp tác gia đình', `${next.name} đã tham gia chuẩn bị Tết cùng bạn.`);
            }
          }}
          familyLevels={familyLevels}
          onInteractFamily={(memberId) => {
            const member = VIRTUAL_FAMILY.find((m) => m.id === memberId);
            if (!member) return;
            const currentLv = familyLevels[memberId] ?? 0;
            const milestone = member.milestones[currentLv];
            if (!milestone) return;
            setFamilyLevels((prev) => ({ ...prev, [memberId]: currentLv + 1 }));
            setWarmth((w) => w + 15);
            setUnlockedCollections((c) => (c.includes('col-ao-dai') ? c : [...c, 'col-ao-dai']));
            addJournal(`${member.name}: ${milestone.title}`, milestone.story);
            showToast(`${member.name}: ${milestone.title}`);
          }}
          exploredLocations={exploredLocations}
          onExploreLocation={id => {
            setActiveModal(null);
            setLocation(id);
          }}
          unlockedCollections={unlockedCollections}
          activeTheme={activeTheme}
          onSelectTheme={(themeId) => {
            setActiveTheme(themeId);
            addJournal('Đổi thẻ chủ đề Tết', `Áp dụng chủ đề ${themeId}.`);
            showToast('Đã đổi thẻ chủ đề Tết!');
          }}
          journal={journal}
          accessibility={accessibility}
          onToggleAccessibility={(key) => {
            if (key === 'audioDescriptions') {
              if (accessibility.audioDescriptions) stopVietnameseSpeech();
              else if (soundOn) speakVietnamese('Đã bật đọc thông báo trong sân.', true);
            }
            setAccessibility((prev) => ({ ...prev, [key]: !prev[key] }));
          }}
          collectiveWishes={collectiveWishes}
          onSendCollectiveWish={(msg) => {
            markWish();
            setCollectiveWishes((prev) => [msg, ...prev.slice(0, 9)]);
            setWarmth((w) => w + 8);
            addJournal('Thư chúc tập thể', msg);
            showToast('Đã gửi lời chúc tập thể (+8 Ấm áp)!');
          }}
          passportRewardClaimed={passportRewardClaimed}
          playerName={account?.username ?? 'Khách'}
          onClaimPassportReward={() => {
            if (passportRewardClaimed || passportRewardLock.current ||
              !EXPLORE_LOCATIONS.every(loc => exploredLocations.includes(loc.id))) return;
            passportRewardLock.current = true;
            setPassportRewardClaimed(true);
            setStats((prev) => ({ ...prev, coins: prev.coins + 500 }));
            setWarmth((w) => w + 30);
            addJournal('Hoàn thành Sổ Du Xuân 3 Miền', `Nhận chứng nhận hoàn thành, +500 xu, +30 Ấm áp và hạn mức ${config.fireworkFinishedLimit} lượt pháo hoa mỗi ngày.`);
            showToast('Đã nhận +500 xu và +30 Ấm áp!');
          }}
          onOpenGiaoThua={() => {
            setActiveModal(null);
            void openGiaoThua();
          }}
          onOpenSpringCleaning={() => {
            setActiveModal(null);
            setShowSpringCleaning(true);
          }}
        />
      )}

      {location && (
        <ExploreScene
          location={location}
          explored={exploredLocations.includes(location)}
          warmth={warmth}
          soundOn={soundOn}
          bonusClaims={bonusClaims}
          onBonusActivity={handleBonus}
          onComplete={(warmthBonus, word) => {
            if (exploredLocations.includes(location)) return;
            const place = EXPLORE_LOCATIONS.find(loc => loc.id === location);
            if (!place) return;
            setExploredLocations(prev => [...prev, location]);
            setWarmth(w => w + warmthBonus);
            if (location === 'lang-que') unlock('col-hoa-dao');
            if (location === 'cho-tet') unlock('col-cau-doi');
            const reward = word ? `${place.rewardItem} chữ ${word}` : place.rewardItem;
            addJournal(`Khám phá ${place.name}`, `Nhận ${reward} và +${warmthBonus} Ấm áp.`);
            showToast(`Nhận ${reward} (+${warmthBonus} Ấm áp)!`);
          }}
          onOpenMap={() => { setLocation(null); setActiveModal('tet-hub'); }}
          onClose={() => setLocation(null)}
        />
      )}

      {showSpringCleaning && <SpringCleaningModal
        isOpen={showSpringCleaning}
        soundOn={soundOn}
        rewardWarmth={15}
        rewardCoins={180}
        rewardXp={45}
        onClose={() => setShowSpringCleaning(false)}
        onComplete={() => {
          setShowSpringCleaning(false);
          completeStage('don-nha', true);
        }}
      />}

      {showTutorial && !activeModal && !showAccountModal && !showGiaoThua && (
        <InteractiveTutorial
          onComplete={() => setShowTutorial(false)}
        />
      )}

      {decoratingTree && (
        <MaiDecorModal
          item={decoratingTree}
          initialOrnaments={treeOrnaments[decoratingTree.id] ?? []}
          onSave={handleSaveTreeDecor}
          onClose={() => setDecoratingTree(null)}
        />
      )}

      {!showTutorial && !starterHintsDismissed && !activeModal && !location && !showHouseModal && !showAccountModal && !showAttendanceModal && !showGiaoThua && !decoratingTree && (
        <div className="pointer-events-auto fixed bottom-32 left-1/2 z-30 flex w-[min(94vw,34rem)] -translate-x-1/2 items-center justify-between gap-2 rounded-2xl border-2 border-amber-300 bg-amber-950/90 px-3 py-2 text-xs text-amber-100 shadow-xl backdrop-blur-sm">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-extrabold text-amber-300">Bắt đầu từ đây:</span>
            <span className={dailyMissions.progress.harvest >= 1 ? 'line-through opacity-60' : ''}>
              1. Thu hoạch quất
            </span>
            <span><GameIcon name="next" /></span>
            <span className={dailyMissions.progress.cook >= 1 ? 'line-through opacity-60' : ''}>
              2. Nấu và vớt bánh
            </span>
            <span><GameIcon name="next" /></span>
            <span className={dailyMissions.progress.decorate >= 1 ? 'line-through opacity-60' : ''}>
              3. Sắp xếp đồ trang trí
            </span>
          </div>
          <button
            type="button"
            onClick={() => setStarterHintsDismissed(true)}
            className="shrink-0 rounded-lg bg-white/10 px-2 py-1 text-[10px] font-bold hover:bg-white/20"
          >
            Ẩn
          </button>
        </div>
      )}

      <button
        onClick={openGiaoThua}
        className="fixed right-2 bottom-20 z-30 flex items-center gap-1.5 rounded-full border border-amber-300/70 bg-gradient-to-r from-red-600 to-amber-500 px-3 py-1.5 text-[10px] font-bold text-white shadow-lg transition hover:scale-105 sm:right-4 sm:bottom-24 sm:gap-2 sm:px-4 sm:py-2 sm:text-sm"
      >
        <span><GameIcon name="firework" /></span>
        <span>Đón Giao Thừa Online</span>
      </button>

      {showGiaoThua !== undefined && <GiaoThuaOverlay
        isOpen={showGiaoThua}
        onClose={() => setShowGiaoThua(false)}
        playerName={account?.username ?? 'Khách'}
        isLoggedIn={Boolean(account)}
        onRequireLogin={() => {
          setShowGiaoThua(false);
          setShowAccountModal(true);
          showToast('Vui lòng đăng nhập để bắn pháo hoa & gửi lời chúc!');
        }}
        soundOn={soundOn}
        onToggleSound={handleToggleSound}
        onCountdownDone={markCountdown}
        onWishSent={markWish}
      />}
    </div>
  );
}
