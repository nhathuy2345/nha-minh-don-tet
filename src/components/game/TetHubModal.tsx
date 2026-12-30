'use client';

import { GameIcon, SavedIcon, QuestStageIcon, IconName } from '@/components/game/TetIcons';
import { ReactNode, useState } from 'react';
import {
  COLLECTION_CATALOG,
  EXPLORE_LOCATIONS,
  REGIONAL_CUSTOMS,
  STYLE_CHOICES,
  TET_CORE_MESSAGE,
  TET_QUOTES,
  TET_THEME_CARDS,
  VIRTUAL_FAMILY,
} from '@/data/tetContent';
import {
  AccessibilitySettings,
  CollectionCategory,
  ExploreLocation,
  CoopMember,
  CoopRole,
  JournalEntry,
  RegionId,
  StyleBranchId,
  TetQuestStageId,
  TetQuestStage,
  TetThemeCard,
} from '@/types/game';

type HubTab = 'journey' | 'family' | 'explore' | 'collection' | 'giaothua';

interface TetHubModalProps {
  onClose: () => void;
  warmth: number;
  stages: TetQuestStage[];
  fireworkLimit: number;
  fireworkFinishedLimit: number;
  completedStages: TetQuestStageId[];
  requirements: Record<TetQuestStageId, string>;
  carpReleased: number;
  wishSent: boolean;
  onReleaseCarp: () => void;
  onCountdownDone: () => void;
  onOpenActivity: (activity: 'cook' | 'lixi' | 'friends') => void;
  onCompleteStage: (stageId: TetQuestStageId) => void;
  styleChoices: Record<string, StyleBranchId>;
  onSelectStyleChoice: (choiceId: string, branch: StyleBranchId) => void;
  coopMembers: CoopMember[];
  onChangeCoopRole: (role: CoopRole) => void;
  onAddCoopFriend: () => void;
  familyLevels: Record<string, number>;
  onInteractFamily: (memberId: string) => void;
  exploredLocations: string[];
  onExploreLocation: (locationId: ExploreLocation['id']) => void;
  unlockedCollections: string[];
  activeTheme: TetThemeCard['id'];
  onSelectTheme: (themeId: TetThemeCard['id']) => void;
  journal: JournalEntry[];
  accessibility: AccessibilitySettings;
  onToggleAccessibility: (key: keyof AccessibilitySettings) => void;
  onSendCollectiveWish: (message: string) => void;
  collectiveWishes: string[];
  passportRewardClaimed: boolean;
  playerName: string;
  onClaimPassportReward: () => void;
  onOpenGiaoThua: () => void;
  onOpenSpringCleaning: () => void;
}

const ROLE_LABELS: Record<CoopRole, { label: string; icon: IconName }> = {
  cook: { label: 'Nấu bánh & bếp núc', icon: 'pot' },
  decorate: { label: 'Trang trí nhà cửa', icon: 'lantern' },
  welcome: { label: 'Đón khách & chúc Tết', icon: 'lixi' },
};

const CATEGORY_LABELS: Record<CollectionCategory, string> = {
  'do-tet': 'Đồ Tết',
  'cau-doi': 'Câu đối',
  banh: 'Bánh',
  hoa: 'Hoa',
  'trang-phuc': 'Trang phục',
};

function ImperialLantern({ className = 'h-11 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 48" fill="none" className={className} aria-hidden="true">
      <path d="M16 0V7" stroke="#FFD700" strokeWidth="1.5" />
      <path d="M10 7H22L25 11H7L10 7Z" fill="#D4AF37" stroke="#8B1A1A" strokeWidth="1" />
      <path d="M7 12C8 9 24 9 25 12V30C24 35 8 35 7 30V12Z" fill="#B22222" stroke="#FFD700" strokeWidth="1.5" />
      <path d="M11 11V32M16 10V33M21 11V32" stroke="#F5C94E" strokeOpacity=".8" strokeWidth="1" />
      <path d="M7 15H25M7 27H25" stroke="#FFD700" strokeWidth="1.2" />
      <path d="M8 31H24L21 35H11L8 31Z" fill="#D4AF37" stroke="#8B1A1A" strokeWidth="1" />
      <path d="M16 35V46M13 39L16 42L19 39" stroke="#FFD700" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function CloudCorner({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <path
        d="M3 32V19C3 10 8 5 17 5H32M3 25H13C13 18 17 14 24 14H32M3 32H20C20 27 23 24 28 24H32"
        stroke="#D4AF37"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M7 8H11M7 8V12" stroke="#2E7D6F" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export default function TetHubModal({
  onClose,
  warmth,
  stages,
  fireworkLimit,
  fireworkFinishedLimit,
  completedStages,
  requirements, wishSent, carpReleased, onReleaseCarp, onCountdownDone, onOpenActivity,
  onCompleteStage,
  styleChoices,
  onSelectStyleChoice,
  coopMembers,
  onChangeCoopRole,
  onAddCoopFriend,
  familyLevels,
  onInteractFamily,
  exploredLocations,
  onExploreLocation,
  unlockedCollections,
  activeTheme,
  onSelectTheme,
  journal,
  accessibility,
  onToggleAccessibility,
  onSendCollectiveWish,
  collectiveWishes,
  passportRewardClaimed,
  playerName,
  onClaimPassportReward,
  onOpenGiaoThua,
  onOpenSpringCleaning,
}: TetHubModalProps) {
  const [tab, setTab] = useState<HubTab>('journey');
  const [selectedRegion, setSelectedRegion] = useState<RegionId>('bac');
  const [collectionFilter, setCollectionFilter] = useState<CollectionCategory | 'all'>('all');
  const [countdownStep, setCountdownStep] = useState(3);
  const [wardName, setWardName] = useState('Phường Bến Nghé');
  const [wishInput, setWishInput] = useState('');
  const stampCount = EXPLORE_LOCATIONS.filter(loc => exploredLocations.includes(loc.id)).length;
  const passportComplete = stampCount === EXPLORE_LOCATIONS.length;


  const regionData = REGIONAL_CUSTOMS.find((r) => r.id === selectedRegion) ?? REGIONAL_CUSTOMS[0];
  const filteredCollections =
    collectionFilter === 'all'
      ? COLLECTION_CATALOG
      : COLLECTION_CATALOG.filter((c) => c.category === collectionFilter);

  const tabs: { id: HubTab; label: string; icon: ReactNode }[] = [
    { id: 'journey', label: 'Hành trình', icon: <GameIcon name="journey" className="h-4 w-4" /> },
    { id: 'family', label: 'Gia đình', icon: <GameIcon name="friends" className="h-4 w-4" /> },
    { id: 'explore', label: 'Khám phá', icon: <GameIcon name="map" className="h-4 w-4" /> },
    { id: 'collection', label: 'Sưu tập', icon: <GameIcon name="book" className="h-4 w-4" /> },
    { id: 'giaothua', label: 'Giao thừa', icon: <GameIcon name="firework" className="h-4 w-4" /> },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#160806]/70 p-2 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Trung tâm Hành trình Tết"
    >
      <div className="relative flex max-h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-[1.65rem] border-[3px] border-[#D4AF37] bg-[#FDF6E3] text-[#472719] shadow-[0_25px_90px_rgba(0,0,0,.6)] ring-2 ring-[#2E7D6F]/80">
        <CloudCorner className="pointer-events-none absolute left-1 top-1 z-30 h-9 w-9" />
        <CloudCorner className="pointer-events-none absolute right-1 top-1 z-30 h-9 w-9 -scale-x-100" />
        <CloudCorner className="pointer-events-none absolute bottom-1 left-1 z-30 h-9 w-9 -scale-y-100" />
        <CloudCorner className="pointer-events-none absolute right-1 bottom-1 z-30 h-9 w-9 -scale-100" />

        <header className="relative shrink-0 overflow-hidden bg-gradient-to-b from-[#B22222] via-[#8B1A1A] to-[#641313] px-3 pb-2.5 pt-11 text-[#FDF6E3] sm:px-6 sm:pt-12">
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-14 w-full"
            viewBox="0 0 1000 90"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="tet-hub-roof" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#FFF1A8" />
                <stop offset="38%" stopColor="#FFD700" />
                <stop offset="100%" stopColor="#A97517" />
              </linearGradient>
            </defs>
            <path
              d="M0 40 Q24 38 42 10 Q56 -1 72 22 Q500 63 928 22 Q944 -1 958 10 Q976 38 1000 40 L1000 67 Q500 84 0 67Z"
              fill="url(#tet-hub-roof)"
              stroke="#FFF0A6"
              strokeWidth="4"
            />
            <path
              d="M70 31 Q500 70 930 31 M86 46 Q500 77 914 46"
              fill="none"
              stroke="#966410"
              strokeOpacity=".75"
              strokeWidth="2"
            />
            <path
              d="M150 38L154 60 M250 45L253 64 M350 50L352 67 M450 53L451 68 M550 53L549 68 M650 50L648 67 M750 45L747 64 M850 38L846 60"
              stroke="#FFF4C4"
              strokeOpacity=".75"
              strokeWidth="2"
            />
            <path d="M115 24C130 12 147 14 151 24C154 33 143 36 137 31C132 26 137 20 143 22M885 24C870 12 853 14 849 24C846 33 857 36 863 31C868 26 863 20 857 22" fill="none" stroke="#8B1A1A" strokeWidth="3" strokeLinecap="round" />
          </svg>

          <div className="pointer-events-none absolute inset-x-1 bottom-0 top-10 flex justify-between sm:inset-x-2">
            <div className="relative w-2 border-x border-[#FFD700]/80 bg-gradient-to-r from-[#5B1010] via-[#B22222] to-[#651313] sm:w-3">
              <ImperialLantern className="absolute -top-1 left-1/2 h-10 w-7 -translate-x-1/2 drop-shadow-md sm:h-12 sm:w-8" />
            </div>
            <div className="relative w-2 border-x border-[#FFD700]/80 bg-gradient-to-r from-[#5B1010] via-[#B22222] to-[#651313] sm:w-3">
              <ImperialLantern className="absolute -top-1 left-1/2 h-10 w-7 -translate-x-1/2 drop-shadow-md sm:h-12 sm:w-8" />
            </div>
          </div>

          <div className="relative z-10 flex min-h-16 items-center justify-center px-9 sm:min-h-[4.25rem]">
            <div className="text-center">
              <div className="flex items-center justify-center gap-2">
                <span aria-hidden="true" className="text-base text-[#FFD700] drop-shadow sm:text-xl">❧</span>
                <h2 className="text-lg font-black tracking-wide text-[#FFE27A] drop-shadow-[0_2px_0_#5c150e] sm:text-2xl">
                  Hành Trình Đón Tết
                </h2>
                <span aria-hidden="true" className="scale-x-[-1] text-base text-[#FFD700] drop-shadow sm:text-xl">❧</span>
              </div>
              <p className="mx-auto mt-1 max-w-xl text-[10px] leading-relaxed text-[#FFF8E8] sm:text-xs">
                {TET_CORE_MESSAGE}
              </p>
            </div>
            <span className="absolute right-0 top-0 inline-flex items-center gap-1 rounded-full border border-[#FFD700] bg-[#651313] px-2 py-1 text-[10px] font-extrabold text-[#FFE27A] shadow sm:right-1 sm:px-3 sm:text-xs">
              <span aria-hidden="true"><GameIcon name="heart" label="Ấm áp" /></span>
              Ấm áp: {warmth}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="absolute right-0 bottom-0 rounded-full transition hover:scale-110 active:scale-95 sm:right-1"
              aria-label="Đóng"
            >
              <GameIcon name="close" className="h-7 w-7" />
            </button>
          </div>

          <nav aria-label="Các mục Hành Trình Đón Tết" className="relative z-10 mt-2 flex gap-1 overflow-x-auto border-t border-[#FFD700]/45 pt-2">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-extrabold transition sm:gap-1.5 sm:px-3 sm:text-xs ${
                  tab === t.id
                    ? 'border-[#FFD700] bg-gradient-to-b from-[#FFE27A] to-[#D4AF37] text-[#651313] shadow-[0_2px_0_#68400e]'
                    : 'border-[#D4AF37]/60 bg-[#4D1614]/80 text-[#F5E7C4] hover:bg-[#67201B]'
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}
          </nav>
        </header>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto bg-[radial-gradient(ellipse_at_top,#fffdf7_0%,#FDF6E3_70%)] p-3 text-sm sm:p-5">
          {tab === 'journey' && (
            <>
              <section className="space-y-2.5">
                <h3 className="flex items-center justify-center gap-2 text-center text-base font-extrabold text-[#8B1A1A] sm:text-lg">
                  <span aria-hidden="true" className="text-[#D4AF37]"><GameIcon name="mai" /></span>
                  Chuỗi nhiệm vụ theo ngày
                  <span aria-hidden="true" className="text-[#D4AF37]"><GameIcon name="mai" /></span>
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {stages.map((stage) => {
                    const done = completedStages.includes(stage.id);
                    const requirement = requirements[stage.id];
                    return (
                      <div
                        key={stage.id}
                        className="relative flex min-h-56 flex-col justify-between overflow-hidden rounded-xl border-2 border-double border-[#D4AF37] bg-[#FDF6E3] p-3 shadow-[0_3px_10px_rgba(89,54,25,.1)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_18px_rgba(89,54,25,.17)] sm:p-3.5"
                      >
                        <span aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-5 w-5 border-l-2 border-t-2 border-[#D4AF37]/80" />
                        <span aria-hidden="true" className="pointer-events-none absolute right-0 top-0 h-5 w-5 border-r-2 border-t-2 border-[#D4AF37]/80" />
                        <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 border-[#D4AF37]/80" />
                        <span aria-hidden="true" className="pointer-events-none absolute right-0 bottom-0 h-5 w-5 border-r-2 border-b-2 border-[#D4AF37]/80" />
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                            <span className="rounded-full border border-[#D4AF37]/70 bg-[#F4E2B8] px-2.5 py-0.5 text-[10px] font-extrabold text-[#68451B] sm:text-[11px]">
                              {stage.dayLabel}
                            </span>
                            <span className="flex items-center gap-1 text-[10px] font-extrabold text-[#68451B] sm:text-[11px]">
                              <GameIcon name="coin" className="h-3.5 w-3.5" />
                              +{stage.rewardCoins} xu
                              <span className="text-[#B99B5B]">•</span>
                              <span className="text-[#2E7D6F]"><GameIcon name="heart" label="Ấm áp" /> +{stage.rewardWarmth} ấm áp</span>
                            </span>
                          </div>
                          <div className="mt-2 flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-extrabold leading-snug text-[#4A2916] sm:text-[15px]">{stage.title}</p>
                              <p className="mt-0.5 text-[11px] leading-relaxed text-[#674832] sm:text-xs">{stage.description}</p>
                            </div>
                            <div className={`mt-0.5 flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#D4AF37]/70 shadow-inner sm:h-16 sm:w-16 ${
                              stage.id === 'don-giao-thua' ? 'bg-[#21163D]' : 'bg-[#F8EBD0]'
                            }`}>
                              <QuestStageIcon stageId={stage.id} className="h-12 w-12 sm:h-14 sm:w-14" />
                            </div>
                          </div>
                          <p className="mt-1.5 text-[10px] italic leading-relaxed text-[#80633D] sm:text-[11px]">
                            Ý nghĩa: {stage.customMeaning}
                          </p>
                          {stage.id === 'ruoc-ong-cong' && !done && (
                            <button
                              type="button"
                              disabled={carpReleased >= 3}
                              onClick={onReleaseCarp}
                              className="mt-2 w-full rounded-lg border border-sky-300 bg-sky-50 py-1 text-[11px] font-bold text-sky-900 hover:bg-sky-100"
                            >
                              {carpReleased >= 3
                                ? <><GameIcon name="check" /> Đã thả đủ 3 cá chép vàng</>
                                : <><GameIcon name="carp" /> Thả cá chép tiễn Táo Quân ({carpReleased}/3)</>}
                            </button>
                          )}
                          {!done && requirement && stage.id !== 'ruoc-ong-cong' && (
                            <button type="button"
                              onClick={() => {
                                if (stage.id === 'goi-banh') onOpenActivity('cook');
                                if (stage.id === 'mam-ngu-qua') onExploreLocation('cho-noi');
                                if (stage.id === 'chuc-tet') onOpenActivity(wishSent ? 'lixi' : 'friends');
                                if (stage.id === 'don-giao-thua') setTab('giaothua');
                              }}
                              className="mt-2 w-full rounded-lg border border-amber-400 bg-amber-100 p-2 text-xs font-bold text-red-900 hover:bg-amber-200">
                              {requirement} <GameIcon name="next" />
                            </button>
                          )}
                          {stage.id === 'goi-banh' && (
                            <button
                              type="button"
                              onClick={() => onExploreLocation('lang-que')}
                              className="mt-2 w-full rounded-lg border border-emerald-300 bg-emerald-50 py-1 text-[11px] font-bold text-emerald-900 hover:bg-emerald-100"
                            >
                              <GameIcon name="leaves" /> Ghé Sân Đình lấy Lá dong tươi
                            </button>
                          )}
                          {stage.id === 'don-giao-thua' && (
                            <button
                              type="button"
                              onClick={onOpenGiaoThua}
                              className="mt-2 w-full rounded-lg border border-red-300 bg-red-50 py-1 text-[11px] font-bold text-red-900 hover:bg-red-100"
                            >
                              <GameIcon name="firework" /> Mở Đón Giao Thừa Online / <GameIcon name="live" /> LIVE
                            </button>
                          )}
                        </div>
                        <button
                          type="button"
                          disabled={done || !!requirement}
                          onClick={() => {
                            if (stage.id === 'don-nha') {
                              onOpenSpringCleaning();
                              return;
                            }
                            onCompleteStage(stage.id);
                          }}
                          className={`mt-3 w-full rounded-md border-2 py-1.5 text-xs font-extrabold shadow-[0_2px_0_#5b1715] transition ${
                            done
                              ? 'cursor-default border-[#2E7D6F] bg-[#2E7D6F] text-white shadow-none'
                              : requirement
                                ? 'cursor-not-allowed border-amber-300 bg-amber-100 text-amber-800/70 shadow-none'
                                : 'border-[#D4AF37] bg-gradient-to-r from-[#9E1B1B] to-[#C0392B] text-[#FFF8E8] hover:brightness-110 active:scale-[.98]'
                          }`}
                        >
                          {done
                            ? <><GameIcon name="check" /> Đã hoàn thành</>
                            : requirement
                              ? 'Chưa đủ điều kiện'
                              : stage.id === 'don-nha'
                                ? <><GameIcon name="broom" /> Dọn nhà đón Xuân</>
                                : 'Nhận thưởng'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="space-y-3 rounded-2xl border-2 border-double border-[#D4AF37] bg-gradient-to-br from-[#FFFDF7] to-[#FEF3C7] p-3.5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-[#8B1A1A] sm:text-base">
                      <span aria-hidden="true"><GameIcon name="book" /></span>
                      Sổ Con Dấu Du Xuân 3 Miền ({stampCount}/{EXPLORE_LOCATIONS.length})
                    </h3>
                    <p className="text-[11px] text-[#78350F]">
                      Ghé thăm đủ {EXPLORE_LOCATIONS.length} điểm để nhận chứng nhận.{fireworkFinishedLimit > fireworkLimit && ` Hạn mức pháo hoa tăng từ ${fireworkLimit} lên ${fireworkFinishedLimit} lượt/ngày.`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab('explore')}
                    className="rounded-full border border-[#D4AF37] bg-white px-2.5 py-1 text-[11px] font-bold text-[#78350F] hover:bg-amber-50"
                  >
                    Xem bản đồ chi tiết <GameIcon name="next" />
                  </button>
                </div>

                {/* 5 Stamp Badges */}
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {EXPLORE_LOCATIONS.map((loc) => {
                    const stamped = exploredLocations.includes(loc.id);
                    return (
                      <button
                        key={loc.id}
                        type="button"
                        onClick={() => onExploreLocation(loc.id)}
                        className={`flex flex-col items-center rounded-xl border-2 p-2 text-center transition hover:-translate-y-0.5 ${
                          stamped
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                            : 'border-[#D4AF37]/70 bg-white text-[#78350F] hover:bg-amber-50'
                        }`}
                      >
                        <span className="text-lg">{stamped ? <GameIcon name="stamp" /> : <GameIcon name="pin" />}</span>
                        <span className="mt-1 text-[11px] font-black leading-tight">{loc.name}</span>
                        <span className="mt-0.5 text-[10px] font-semibold opacity-80">
                          {stamped ? <><GameIcon name="check" /> Đã đóng dấu</> : `+${loc.warmthBonus} Ấm áp`}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {passportComplete && (
                  <section className="rounded-2xl border-4 border-double border-[#D4AF37] bg-[#FFFDF7] px-4 py-5 text-center text-[#78350F]">
                    <GameIcon name="stamp" className="mb-1 h-8 w-8 text-[#9E1B1B]" />
                    <h4 className="text-lg font-black text-[#8B1A1A]">Chứng nhận hoàn thành Sổ Du Xuân</h4>
                    <p className="mt-1 break-words font-bold">{playerName}</p>
                    <p className="mt-1 text-xs">Đã đủ {EXPLORE_LOCATIONS.length} con dấu Du Xuân 3 Miền.</p>
                    <p className="mt-2 text-sm font-bold text-[#2E7D6F]">Hạn mức {fireworkFinishedLimit} lượt pháo hoa mỗi ngày khi đăng nhập.</p>
                  </section>
                )}
                <button
                  type="button"
                  disabled={!passportComplete || passportRewardClaimed}
                  onClick={onClaimPassportReward}
                  className={`w-full rounded-xl border-2 py-2 text-xs font-black transition ${
                    passportRewardClaimed
                      ? 'border-emerald-500 bg-emerald-100 text-emerald-900'
                      : passportComplete
                        ? 'border-[#FCD34D] bg-gradient-to-r from-[#B91C1C] to-[#DC2626] text-white shadow-md hover:brightness-110'
                        : 'cursor-not-allowed border-amber-300 bg-amber-100/70 text-amber-800/70'
                  }`}
                >
                  {passportRewardClaimed
                    ? <><GameIcon name="check" /> Đã nhận thưởng Sổ Du Xuân 3 Miền</>
                    : passportComplete
                      ? <><GameIcon name="gift" /> Nhận thưởng hoàn thành (+500 xu, +30 Ấm áp)</>
                      : `Thu thập đủ ${EXPLORE_LOCATIONS.length} con dấu để mở khóa phần thưởng`}
                </button>
              </section>

              <section className="space-y-2">
                <h3 className="font-extrabold text-red-900">Lựa chọn phong cách đón Tết</h3>
                <div className="space-y-2.5">
                  {STYLE_CHOICES.map((choice) => {
                    const picked = styleChoices[choice.id];
                    return (
                      <div key={choice.id} className="rounded-2xl border border-amber-200 bg-white p-3">
                        <p className="font-bold">{choice.prompt}</p>
                        <div className="mt-2 grid gap-2 sm:grid-cols-2">
                          <button
                            onClick={() => onSelectStyleChoice(choice.id, 'traditional')}
                            className={`rounded-xl border p-2 text-left text-xs ${
                              picked === 'traditional'
                                ? 'border-red-600 bg-red-50 font-bold'
                                : 'border-amber-200 hover:bg-amber-50'
                            }`}
                          >
                            <div><GameIcon name="lantern" /> {choice.traditionalLabel}</div>
                            <div className="mt-1 text-[11px] font-normal text-amber-800">
                              {choice.traditionalEffect}
                            </div>
                          </button>
                          <button
                            onClick={() => onSelectStyleChoice(choice.id, 'modern')}
                            className={`rounded-xl border p-2 text-left text-xs ${
                              picked === 'modern'
                                ? 'border-red-600 bg-red-50 font-bold'
                                : 'border-amber-200 hover:bg-amber-50'
                            }`}
                          >
                            <div><GameIcon name="spark" /> {choice.modernLabel}</div>
                            <div className="mt-1 text-[11px] font-normal text-amber-800">
                              {choice.modernEffect}
                            </div>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="space-y-2">
                <h3 className="font-extrabold text-red-900">Nhật ký Tết ({journal.length})</h3>
                <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-2xl border border-amber-200 bg-white p-3">
                  {journal.length === 0 ? (
                    <p className="text-xs text-amber-800/80">
                      Hãy hoàn thành hoạt động đầu tiên để lưu lại kỷ niệm Tết.
                    </p>
                  ) : (
                    journal.map((entry) => (
                      <div key={entry.id} className="border-b border-amber-100 pb-1.5 last:border-0">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span>{entry.title}</span>
                          <span className="text-[10px] text-amber-700">{entry.timestamp}</span>
                        </div>
                        <p className="text-xs text-amber-900/80">{entry.detail}</p>
                      </div>
                    ))
                  )}
                </div>
              </section>

              <section className="rounded-2xl border border-amber-200 bg-white p-3">
                <h3 className="font-extrabold text-red-900">Trợ năng & Trải nghiệm</h3>
                <div className="mt-2 grid gap-2 sm:grid-cols-3">
                  <label className="flex items-center gap-2 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={accessibility.reducedMotion}
                      onChange={() => onToggleAccessibility('reducedMotion')}
                    />
                    Giảm chuyển động
                  </label>
                  <label className="flex items-center gap-2 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={accessibility.audioDescriptions}
                      onChange={() => onToggleAccessibility('audioDescriptions')}
                    />
                    Đọc thông báo trong sân khi bật tiếng
                  </label>
                  <label className="flex items-center gap-2 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={accessibility.keyboardNav}
                      onChange={() => onToggleAccessibility('keyboardNav')}
                    />
                    Di chuyển đồ bằng phím mũi tên
                  </label>
                </div>
              </section>
            </>
          )}

          {tab === 'family' && (
            <>
              <section className="space-y-2 rounded-2xl border border-amber-200 bg-white p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-extrabold text-red-900">
                      Chế độ hợp tác gia đình ({coopMembers.length}/4 người)
                    </h3>
                    <p className="text-xs text-amber-800">
                      “Trang trí nhà để đón Tết, làm việc cùng nhau để giữ ấm gia đình.”
                    </p>
                  </div>
                  {coopMembers.length < 4 && (
                    <button
                      onClick={onAddCoopFriend}
                      className="rounded-xl bg-red-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-800"
                    >
                      + Mời thêm người nhà
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {(Object.keys(ROLE_LABELS) as CoopRole[]).map((role) => (
                    <button
                      key={role}
                      onClick={() => onChangeCoopRole(role)}
                      className="rounded-xl border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-bold hover:bg-amber-100"
                    >
                      <GameIcon name={ROLE_LABELS[role].icon} /> Vai của bạn: {ROLE_LABELS[role].label}
                    </button>
                  ))}
                </div>

                <div className="grid gap-2 pt-2 sm:grid-cols-2">
                  {coopMembers.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/70 p-2.5"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-2xl"><SavedIcon value={m.avatar} /></span>
                        <div>
                          <p className="text-xs font-bold">
                            {m.name} {m.isLocal ? '(Bạn)' : ''}
                          </p>
                          <p className="text-[11px] text-amber-800">
                            <GameIcon name={ROLE_LABELS[m.role].icon} /> {ROLE_LABELS[m.role].label}
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                        {m.progress}%
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-2">
                <h3 className="font-extrabold text-red-900">Gia đình ảo & Mốc tương tác</h3>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {VIRTUAL_FAMILY.map((member) => {
                    const lv = familyLevels[member.id] ?? 0;
                    const nextMilestone = member.milestones[lv];
                    return (
                      <div key={member.id} className="rounded-2xl border border-amber-200 bg-white p-3">
                        <div className="text-2xl">{Array.from(member.avatar).map((av) => <SavedIcon key={av} value={av} />)}</div>
                        <p className="mt-1 font-bold">{member.name}</p>
                        <p className="text-[11px] text-amber-800">{member.role}</p>
                        <p className="mt-2 text-xs text-amber-950">
                          {nextMilestone
                            ? `Mốc tiếp: ${nextMilestone.title}`
                            : 'Đã mở khóa toàn bộ câu chuyện!'}
                        </p>
                        <button
                          disabled={!nextMilestone}
                          onClick={() => onInteractFamily(member.id)}
                          className="mt-2 w-full rounded-xl bg-amber-600 py-1.5 text-xs font-bold text-white hover:bg-amber-700 disabled:bg-emerald-600"
                        >
                          {nextMilestone ? 'Trò chuyện (+Ấm áp)' : <><GameIcon name="check" /> Đã gắn kết</>}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {tab === 'explore' && (
            <>
              <section className="space-y-2">
                <h3 className="font-extrabold text-red-900">Bản đồ khám phá Tết</h3>
                <p className="rounded-xl border border-amber-200 bg-amber-50/90 px-3 py-2 text-xs leading-relaxed text-amber-950">
                  <strong>Thông điệp:</strong> Mỗi vùng đất là một nét đẹp Tết Việt — ghé thăm để lắng nghe câu chuyện địa phương, thưởng thức hương vị truyền thống và giữ gìn hơi ấm sum vầy qua bao thế hệ.
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {EXPLORE_LOCATIONS.map((loc) => {
                    const visited = exploredLocations.includes(loc.id);
                    return (
                      <div key={loc.id} className="rounded-2xl border border-amber-200 bg-white p-3">
                        <div className="flex items-center justify-between">
                          <span className="font-bold">{loc.name}</span>
                          <span className="text-[11px] font-bold text-red-700">
                            +{loc.warmthBonus} ấm áp
                          </span>
                        </div>
                        <p className="text-[11px] text-amber-700">{loc.subtitle}</p>
                        <p className="mt-1 text-xs text-amber-900/85">{loc.description}</p>
                        <button
                          onClick={() => onExploreLocation(loc.id)}
                          className={`mt-2 w-full rounded-xl py-1.5 text-xs font-bold ${
                            visited
                              ? 'bg-emerald-100 text-emerald-900'
                              : 'bg-red-700 text-white hover:bg-red-800'
                          }`}
                        >
                          {visited
                            ? <><GameIcon name="check" /> Đã ghé thăm (Vào lại {loc.name})</>
                            : `Khám phá & nhận ${loc.rewardItem}`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="space-y-2 rounded-2xl border border-amber-200 bg-white p-3">
                <h3 className="font-extrabold text-red-900">Thư viện phong tục từng vùng</h3>
                <p className="text-[11px] leading-relaxed text-amber-800">
                  Một vài nét thường gặp để tham khảo; phong tục có thể khác nhau giữa các địa phương và từng gia đình.
                </p>
                <div className="flex gap-2">
                  {REGIONAL_CUSTOMS.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => setSelectedRegion(r.id)}
                      className={`rounded-xl px-3 py-1 text-xs font-bold ${
                        selectedRegion === r.id ? 'bg-red-700 text-white' : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {r.regionName}
                    </button>
                  ))}
                </div>
                <div className="space-y-1 pt-1 text-xs">
                  <p><strong>Hoa Tết:</strong> {regionData.flowers}</p>
                  <p><strong>Mâm cỗ:</strong> {regionData.dishes}</p>
                  <p><strong>Nghi lễ:</strong> {regionData.rituals}</p>
                  <p className="italic text-amber-800">{regionData.meaning}</p>
                </div>
              </section>

              <section className="space-y-2">
                <h3 className="font-extrabold text-red-900">Thẻ chủ đề Tết</h3>
                <div className="grid gap-2 sm:grid-cols-3">
                  {TET_THEME_CARDS.map((card) => (
                    <button
                      key={card.id}
                      onClick={() => onSelectTheme(card.id)}
                      className={`rounded-2xl border-2 p-3 text-left transition ${card.accentClass} ${
                        activeTheme === card.id ? 'ring-2 ring-red-600' : 'opacity-85 hover:opacity-100'
                      }`}
                    >
                      <p className="font-extrabold">{card.name}</p>
                      <p className="mt-1 text-xs">{card.tagline}</p>
                      <p className="mt-1 text-[11px] font-semibold">{card.highlight}</p>
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}

          {tab === 'collection' && (
            <section className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setCollectionFilter('all')}
                  className={`rounded-xl px-2.5 py-1 text-xs font-bold ${
                    collectionFilter === 'all' ? 'bg-red-700 text-white' : 'bg-white text-amber-900'
                  }`}
                >
                  Tất cả ({COLLECTION_CATALOG.length})
                </button>
                {(Object.keys(CATEGORY_LABELS) as CollectionCategory[]).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCollectionFilter(cat)}
                    className={`rounded-xl px-2.5 py-1 text-xs font-bold ${
                      collectionFilter === cat ? 'bg-red-700 text-white' : 'bg-white text-amber-900'
                    }`}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {filteredCollections.map((item) => {
                  const unlocked = unlockedCollections.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl border p-3 ${
                        unlocked ? 'border-amber-300 bg-white' : 'border-amber-200 bg-amber-100/50 opacity-80'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold">{item.name}</span>
                        <span className="text-[11px] font-bold">
                          {unlocked ? <><GameIcon name="check" /> Đã sưu tập</> : <><GameIcon name="lock" /> Chưa mở</>}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-amber-900/80">{item.description}</p>
                      <p className="mt-1 text-[11px] italic text-amber-800">Cách mở: {item.unlockHint}</p>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {tab === 'giaothua' && (
            <section className="space-y-3 rounded-2xl border border-amber-200 bg-white p-4">
              <h3 className="font-extrabold text-red-900">Sự kiện Giao thừa theo lượt</h3>
              <p className="text-xs text-amber-800">{TET_QUOTES[2]}</p>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-red-50 p-3">
                <div>
                  <p className="text-xs font-bold text-red-900">Đội hình: {wardName}</p>
                  <p className="text-lg font-extrabold text-red-700">
                    {countdownStep > 0 ? `Đếm ngược: ${countdownStep}...` : <><GameIcon name="firework" /> CHÚC MỪNG NĂM MỚI!</>}
                  </p>
                </div>
                <div className="flex gap-2">
                  <select
                    value={wardName}
                    onChange={(e) => setWardName(e.target.value)}
                    className="rounded-xl border border-amber-300 bg-white px-2 py-1 text-xs font-semibold"
                  >
                    <option value="Phường Bến Nghé">Phường Bến Nghé</option>
                    <option value="Quận Hoàn Kiếm">Quận Hoàn Kiếm</option>
                    <option value="Phường Phú Hội">Phường Phú Hội</option>
                  </select>
                  <button
                    onClick={() => {
                      if (countdownStep === 1) onCountdownDone();
                      setCountdownStep(prev => prev > 0 ? prev - 1 : 3);
                    }}
                    className="rounded-xl bg-red-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-800"
                  >
                    {countdownStep > 0 ? 'Lượt tiếp theo' : 'Đếm lại'}
                  </button>
                </div>
              </div>

              {countdownStep === 0 && <button type="button" onClick={() => setTab('journey')}
                className="rounded-lg bg-red-800 px-3 py-2 text-xs font-bold text-white">Về Hành trình nhận thưởng</button>}
              <div className="space-y-2">
                <p className="text-xs font-bold">Thư chúc tập thể</p>
                <div className="flex gap-2">
                  <input
                    value={wishInput}
                    onChange={(e) => setWishInput(e.target.value)}
                    placeholder="Viết lời chúc gửi cả nhà & hàng xóm..."
                    className="flex-1 rounded-xl border border-amber-300 px-3 py-1.5 text-xs"
                  />
                  <button
                    onClick={() => {
                      if (!wishInput.trim()) return;
                      onSendCollectiveWish(wishInput.trim());
                      setWishInput('');
                    }}
                    className="rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-700"
                  >
                    Gửi chúc (+Ấm áp)
                  </button>
                </div>
                <ul className="space-y-1 text-xs text-amber-900">
                  {collectiveWishes.map((w, idx) => (
                    <li key={idx} className="rounded-lg bg-amber-50 px-2.5 py-1">
                      <GameIcon name="lixi" /> {w}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
