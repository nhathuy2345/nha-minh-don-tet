'use client';

import { GameIcon } from '@/components/game/TetIcons';
import GameImage from './GameImage';

import { useCallback, useEffect, useRef, useState } from 'react';
import { playGameSound, speakVietnamese, stopVietnameseSpeech } from '@/lib/game-audio';

type HotspotId = 'grandma' | 'drum' | 'well';
type LeafId = 'dong' | 'chuoi' | 'sen';

const GRANDMA_INTRO_VOICE = '/audio/voicebacusandinh.mp3';
const GRANDMA_DONG_VOICE = '/audio/voicebacusandinh1.mp3';

interface VillageExploreSceneProps {
  warmth: number;
  soundOn: boolean;
  isLangQueExplored: boolean;
  onCompleteDongQuest: (warmthBonus: number) => void;
  bonusClaims: string[];
  onBonusActivity: (opts: {
    warmth?: number;
    coins?: number;
    energy?: number;
    toast: string;
    journalTitle: string;
    journalDetail: string;
  }) => void;
  onOpenMap: () => void;
  onClose: () => void;
}

function DongLeafArt() {
  return (
    <svg viewBox="0 0 80 80" className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden="true">
      <path
        d="M18 58C14 40 24 18 54 12C60 28 56 52 30 62C24 64 19 62 18 58Z"
        fill="#2E7D32"
        stroke="#1B5E20"
        strokeWidth="2.5"
      />
      <path
        d="M28 64C26 46 36 26 64 20C68 36 62 56 38 66C33 68 29 66 28 64Z"
        fill="#43A047"
        stroke="#1B5E20"
        strokeWidth="2.5"
      />
      <path d="M16 64L56 22" stroke="#A5D6A7" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M32 46L26 36M40 38L34 28M42 46L52 44M34 54L44 52" stroke="#A5D6A7" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function BananaLeafArt() {
  return (
    <svg viewBox="0 0 80 80" className="h-11 w-11 sm:h-12 sm:w-12" aria-hidden="true">
      <path
        d="M14 58C18 32 36 16 64 14C62 40 46 58 20 64C16 65 13 62 14 58Z"
        fill="#66BB6A"
        stroke="#2E7D32"
        strokeWidth="2.5"
      />
      <path d="M14 62L62 16" stroke="#C8E6C9" strokeWidth="2" strokeLinecap="round" />
      <path d="M28 48L24 36M38 38L34 26M48 30L56 36M38 40L48 46" stroke="#2E7D32" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function LotusLeafArt() {
  return (
    <svg viewBox="0 0 80 80" className="h-11 w-11 sm:h-12 sm:w-12" aria-hidden="true">
      <circle cx="40" cy="40" r="24" fill="#4DB6AC" stroke="#00695C" strokeWidth="2.5" />
      <path d="M40 40L58 24" stroke="#00695C" strokeWidth="2" strokeLinecap="round" />
      <path d="M40 40L22 28M40 40L22 52M40 40L42 62M40 40L60 48M40 40L40 18" stroke="#B2DFDB" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="40" cy="40" r="3.5" fill="#E0F2F1" />
    </svg>
  );
}

export default function VillageExploreScene({
  warmth,
  soundOn,
  isLangQueExplored,
  onCompleteDongQuest,
  bonusClaims,
  onBonusActivity,
  onOpenMap,
  onClose,
}: VillageExploreSceneProps) {
  const [activeHotspot, setActiveHotspot] = useState<HotspotId>('grandma');
  const [showCards, setShowCards] = useState(true);
  const [selectedLeaf, setSelectedLeaf] = useState<LeafId | null>(
    isLangQueExplored ? 'dong' : null
  );
  const [triedLeaves, setTriedLeaves] = useState<Record<LeafId, boolean>>({
    dong: isLangQueExplored,
    chuoi: bonusClaims.includes('Tìm hiểu lá gói bánh'),
    sen: bonusClaims.includes('Hương lá sen ngày Tết'),
  });

  // Mini-activity states
  const [drumHits, setDrumHits] = useState(0);
  const drumDone = bonusClaims.includes('Đánh trống hội sân đình');
  const wellWaterDrawn = bonusClaims.includes('Giếng nước đầu đình');
  const grandmaVoiceRef = useRef<HTMLAudioElement | null>(null);

  const stopGrandmaVoice = useCallback(() => {
    const player = grandmaVoiceRef.current;
    grandmaVoiceRef.current = null;
    if (!player) return;
    player.pause();
    player.currentTime = 0;
  }, []);

  const playGrandmaVoice = useCallback(
    (voicePath: string | null) => {
      stopGrandmaVoice();
      if (!soundOn || !voicePath) return;

      const player = new window.Audio(voicePath);
      grandmaVoiceRef.current = player;
      void player.play().catch((error: unknown) => {
        if (grandmaVoiceRef.current !== player) return;
        grandmaVoiceRef.current = null;
        console.error(`Không thể phát voice của Bà Cụ tại ${voicePath}:`, error);
      });
    },
    [soundOn, stopGrandmaVoice]
  );

  useEffect(() => {
    const voicePath =
      activeHotspot !== 'grandma'
        ? null
        : selectedLeaf === null
          ? GRANDMA_INTRO_VOICE
          : selectedLeaf === 'dong'
            ? GRANDMA_DONG_VOICE
            : null;
    playGrandmaVoice(voicePath);
    return stopGrandmaVoice;
  }, [activeHotspot, playGrandmaVoice, selectedLeaf, soundOn, stopGrandmaVoice]);

  useEffect(() => () => stopVietnameseSpeech(), []);

  const handleSelectLeaf = (leaf: LeafId) => {
    setSelectedLeaf(leaf);
    setActiveHotspot('grandma');
    if (selectedLeaf === leaf && activeHotspot === 'grandma') {
      playGrandmaVoice(leaf === 'dong' ? GRANDMA_DONG_VOICE : null);
    }

    if (leaf === 'dong') {
      playGameSound('level-up', soundOn);
      if (!triedLeaves.dong) {
        setTriedLeaves((prev) => ({ ...prev, dong: true }));
        onCompleteDongQuest(12);
      }
      return;
    }

    playGameSound('tap', soundOn);
    if (leaf === 'chuoi' && !triedLeaves.chuoi) {
      setTriedLeaves((prev) => ({ ...prev, chuoi: true }));
      onBonusActivity({
        warmth: 5,
        toast: 'Thử lá chuối (+5 Ấm áp)! Hãy chọn thêm Lá dong tươi nhé.',
        journalTitle: 'Tìm hiểu lá gói bánh',
        journalDetail: 'Bà Cụ kể: Lá chuối thường dùng gói bánh tét miền Trung, Nam.',
      });
    } else if (leaf === 'sen' && !triedLeaves.sen) {
      setTriedLeaves((prev) => ({ ...prev, sen: true }));
      onBonusActivity({
        warmth: 2,
        toast: 'Thử lá sen (+2 Ấm áp)! Lá sen thơm hợp gói xôi, cốm hơn.',
        journalTitle: 'Hương lá sen ngày Tết',
        journalDetail: 'Bà Cụ nhắc: Lá sen ủ xôi cốm rất thơm, còn bánh chưng cần lá dong.',
      });
    }
  };

  const handleDrumTap = () => {
    playGameSound('tap', soundOn);
    if (drumDone) return;
    const next = drumHits + 1;
    setDrumHits(next);
    if (next >= 3) {
      playGameSound('reward', soundOn);
      speakVietnamese(
        'Hoan hô! Tiếng trống hội vang khắp sân đình rồi! Chúc anh chị năm mới thật nhiều niềm vui và may mắn!',
        soundOn
      );
      onBonusActivity({
        warmth: 5,
        coins: 30,
        toast: 'Tùng! Tùng! Tùng! Tiếng trống hội rộn ràng (+5 Ấm áp, +30 Xu)!',
        journalTitle: 'Đánh trống hội sân đình',
        journalDetail: 'Cùng hai em nhỏ đánh nhịp trống khai xuân rộn rã khắp làng.',
      });
    } else {
      speakVietnamese('Tùng!', soundOn);
    }
  };

  const handleDrawWellWater = () => {
    if (wellWaterDrawn) {
      playGameSound('tap', soundOn);
      speakVietnamese(
        'Gầu nước giếng làng mát lành lắm! Lá dong rửa bằng nước giếng sẽ xanh mướt, gói bánh chưng dẻo thơm vô cùng.',
        soundOn
      );
      return;
    }
    playGameSound('reward', soundOn);
    speakVietnamese(
      'Gầu nước giếng làng mát lành lắm! Lá dong rửa bằng nước giếng sẽ xanh mướt, gói bánh chưng dẻo thơm vô cùng.',
      soundOn
    );
    onBonusActivity({
      warmth: 5,
      energy: 2,
      toast: 'Múc nước giếng làng rửa lá dong (+5 Ấm áp, +2 Năng lượng)!',
      journalTitle: 'Giếng nước đầu đình',
      journalDetail: 'Nước giếng làng trong mát giúp rửa sạch lá dong gói bánh chưng.',
    });
  };

  const getDialogue = () => {
    if (activeHotspot === 'drum') {
      return {
        speaker: 'Hai Cậu Bé (Trống Hội)',
        text: drumDone
          ? 'Hoan hô! Tiếng trống hội vang khắp sân đình rồi! Chúc anh chị năm mới thật nhiều niềm vui và may mắn!'
          : `Tùng... tùng... tùng! Anh chị thử gõ trống cùng bọn em cho rộn ràng không khí Tết đi nào! (${drumHits}/3 nhịp)`,
      };
    }

    if (activeHotspot === 'well') {
      return {
        speaker: 'Bà Con (Giếng Nước)',
        text: wellWaterDrawn
          ? 'Gầu nước giếng làng mát lành lắm! Lá dong rửa bằng nước giếng sẽ xanh mướt, gói bánh chưng dẻo thơm vô cùng.'
          : 'Nước giếng đá đầu đình quanh năm trong vắt. Cháu có muốn kéo gầu múc nước giúp bà con rửa lá dong gói bánh không?',
      };
    }

    if (selectedLeaf === 'dong') {
      return {
        speaker: 'Bà Cụ (Sân Đình)',
        text: 'Đúng rồi cháu ạ! Lá dong tươi bản rộng, xanh mướt giúp bánh chưng giữ được màu xanh ngọc và hương thơm nếp mới ngày Tết!',
      };
    }

    if (selectedLeaf === 'chuoi') {
      return {
        speaker: 'Bà Cụ (Sân Đình)',
        text: 'Lá chuối cũng dẻo dai lắm, ở miền Trung và miền Nam thường dùng gói bánh tét. Còn bánh chưng vuông miền Bắc thì hợp nhất là lá dong tươi cháu nhé!',
      };
    }

    if (selectedLeaf === 'sen') {
      return {
        speaker: 'Bà Cụ (Sân Đình)',
        text: 'Lá sen thơm dịu nhẹ, rất hợp để gói xôi hoặc cốm. Nhưng để gói bánh chưng luộc nhiều giờ thì cần loại lá dày và dẻo hơn cháu ạ!',
      };
    }

    return {
      speaker: 'Bà Cụ (Sân Đình)',
      text: 'Ghé vào sân đình gói bánh chưng đi cháu! Cháu có biết gói bánh cần loại lá xanh đặc trưng nào không?',
    };
  };

  const dialogue = getDialogue();
  const questDone = isLangQueExplored || triedLeaves.dong;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A150D]/95 p-0 sm:p-3">
      {/* 16:9 Widescreen Stage */}
      <div className="relative h-full w-full max-w-[1280px] overflow-hidden bg-[#FDF6E7] shadow-2xl sm:aspect-video sm:h-auto sm:rounded-3xl sm:border-4 sm:border-[#D97706]">
        {/* Hand-drawn Courtyard Illustration */}
        <GameImage
          src="/images/bg-san-dinh.jpg"
          alt="Sân đình làng quê ngày Tết"
          className="h-full w-full object-cover select-none"
        />

        {/* Subtle warm vignette for UI legibility */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/35" />

        {/* TOP BAR */}
        <div className="absolute top-2 right-2 left-2 z-20 flex flex-wrap items-start justify-between gap-2 sm:top-3 sm:right-4 sm:left-4">
          {/* Top-left Red Ribbon Banner */}
          <div className="relative flex items-center rounded-xl border-2 border-[#FCD34D] bg-gradient-to-b from-[#B91C1C] via-[#991B1B] to-[#7F1D1D] px-3 py-1.5 shadow-[0_4px_12px_rgba(0,0,0,0.35)] sm:px-5 sm:py-2">
            <span className="mr-2 text-xs sm:text-sm" aria-hidden="true"><GameIcon name="lantern" /></span>
            <h2 className="text-[11px] font-black tracking-wide text-[#FEF3C7] drop-shadow sm:text-sm md:text-base">
              BẢN ĐỒ KHÁM PHÁ TẾT - LÀNG QUÊ
            </h2>
          </div>

          {/* Top-right Status Pills & Action Buttons */}
          <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
            {/* Quest Pill */}
            <div
              className={`flex items-center gap-1.5 rounded-full border-2 px-2.5 py-1 text-[10px] font-extrabold shadow-md backdrop-blur-sm sm:px-3.5 sm:py-1.5 sm:text-xs ${
                questDone
                  ? 'border-emerald-400 bg-emerald-50/95 text-emerald-900'
                  : 'border-[#F59E0B] bg-[#FFFBEB]/95 text-[#78350F]'
              }`}
            >
              <span aria-hidden="true">{questDone ? <GameIcon name="check" label="Hoàn thành" /> : <GameIcon name="journey" />}</span>
              <span className="max-w-[170px] truncate sm:max-w-none">
                {questDone
                  ? 'Nhiệm vụ: Đã nhận Lá dong tươi'
                  : 'Nhiệm vụ: Khám phá & nhận Lá dong tươi'}
              </span>
            </div>

            {/* Warmth Pill */}
            <div className="flex items-center gap-1 rounded-full border-2 border-[#F59E0B] bg-[#FFFBEB]/95 px-2.5 py-1 text-[10px] font-black text-[#991B1B] shadow-md sm:px-3 sm:py-1.5 sm:text-xs">
              <span aria-hidden="true"><GameIcon name="flame" /></span>
              <span>{warmth} Ấm áp</span>
            </div>

            {/* Map Button */}
            <button
              onClick={onOpenMap}
              className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#FCD34D] bg-gradient-to-b from-[#DC2626] to-[#991B1B] text-sm text-white shadow-md transition hover:scale-105 active:scale-95 sm:h-9 sm:w-9"
              title="Mở bản đồ các địa điểm Tết"
              aria-label="Mở bản đồ"
            >
              <GameIcon name="map" label="Bản đồ" />
            </button>

            {/* Back Button */}
            <button
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#FCD34D] bg-gradient-to-b from-[#DC2626] to-[#991B1B] text-sm font-black text-white shadow-md transition hover:scale-105 active:scale-95 sm:h-9 sm:w-9"
              title="Quay lại sân nhà"
              aria-label="Quay lại"
            >
              <GameIcon name="back" label="Quay lại" />
            </button>
          </div>
        </div>

        {/* FLOATING HOTSPOTS */}
        {/* Left: Drum Boys Speech Bubble */}
        <button
          onClick={() => {
            setActiveHotspot('drum');
            speakVietnamese(
              drumDone
                ? 'Hoan hô! Tiếng trống hội vang khắp sân đình rồi! Chúc anh chị năm mới thật nhiều niềm vui và may mắn!'
                : 'Tùng tùng tùng! Anh chị thử gõ trống cùng bọn em cho rộn ràng không khí Tết đi nào!',
              soundOn
            );
          }}
          className={`group absolute top-[43%] left-[12%] z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center transition hover:scale-110 active:scale-95 sm:top-[44%] sm:left-[13%] ${
            activeHotspot === 'drum' ? 'scale-110' : ''
          }`}
          title="Trò chuyện & đánh trống hội"
        >
          <span
            className={`flex h-9 w-9 items-center justify-center rounded-full border-2 shadow-lg sm:h-11 sm:w-11 ${
              drumDone
                ? 'border-emerald-400 bg-emerald-50 text-emerald-700'
                : 'animate-bounce border-[#F59E0B] bg-[#FFFBEB] text-[#991B1B]'
            }`}
          >
            {drumDone ? <GameIcon name="check" label="Hoàn thành" /> : <GameIcon name="drum" />}
          </span>
          <span className="mt-1 hidden rounded-full bg-[#7F1D1D]/85 px-2 py-0.5 text-[10px] font-bold text-amber-100 shadow sm:inline-block">
            Trống hội
          </span>
        </button>

        {/* Right: Well Villagers Speech Bubble */}
        <button
          onClick={() => {
            setActiveHotspot('well');
            speakVietnamese(
              wellWaterDrawn
                ? 'Gầu nước giếng làng mát lành lắm! Lá dong rửa bằng nước giếng sẽ xanh mướt, gói bánh chưng dẻo thơm vô cùng.'
                : 'Nước giếng đá đầu đình quanh năm trong vắt. Cháu có muốn kéo gầu múc nước giúp bà con rửa lá dong gói bánh không?',
              soundOn
            );
          }}
          className={`group absolute top-[43%] right-[11%] z-10 flex translate-x-1/2 -translate-y-1/2 flex-col items-center transition hover:scale-110 active:scale-95 sm:top-[44%] sm:right-[13%] ${
            activeHotspot === 'well' ? 'scale-110' : ''
          }`}
          title="Múc nước giếng làng"
        >
          <span
            className={`flex h-9 w-9 items-center justify-center rounded-full border-2 shadow-lg sm:h-11 sm:w-11 ${
              wellWaterDrawn
                ? 'border-emerald-400 bg-emerald-50 text-emerald-700'
                : 'animate-bounce border-[#38BDF8] bg-[#FFFBEB] text-[#0369A1]'
            }`}
          >
            {wellWaterDrawn ? <GameIcon name="check" label="Hoàn thành" /> : <GameIcon name="water" />}
          </span>
          <span className="mt-1 hidden rounded-full bg-[#0C4A6E]/85 px-2 py-0.5 text-[10px] font-bold text-sky-100 shadow sm:inline-block">
            Giếng nước
          </span>
        </button>

        {/* Center: Grandma Touch/Talk Hotspot */}
        <button
          onClick={() => {
            playGameSound('tap', soundOn);
            setActiveHotspot('grandma');
            setShowCards((prev) => (activeHotspot === 'grandma' ? !prev : true));
            if (activeHotspot === 'grandma') {
              playGrandmaVoice(
                selectedLeaf === null
                  ? GRANDMA_INTRO_VOICE
                  : selectedLeaf === 'dong'
                    ? GRANDMA_DONG_VOICE
                    : null
              );
            }
          }}
          className="absolute top-[33%] left-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center transition hover:scale-105 active:scale-95 sm:top-[35%]"
        >
          <div className="rounded-2xl border-2 border-[#FCD34D] bg-[#FFFBEB]/95 px-3 py-1 text-center shadow-lg">
            <p className="text-[11px] font-black text-[#78350F] sm:text-xs">
              Chạm để trò chuyện
            </p>
            <p className="text-[9px] font-semibold text-[#B45309] sm:text-[10px]">
              Click to talk
            </p>
          </div>
          <div className="mt-1.5 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#FCD34D] bg-amber-400/90 text-base shadow-[0_0_16px_rgba(251,191,36,0.9)] ring-4 ring-amber-200/50 sm:h-10 sm:w-10">
            <GameIcon name="tap" label="Chạm" />
          </div>
        </button>

        {/* MID-SCREEN LEAF SELECTION CARDS (Around Bà Cụ) */}
        {showCards && (
          <>
            {/* Left Highlighted Card: Lá dong tươi */}
            <div className="absolute top-[42%] left-[4%] z-20 sm:top-[41%] sm:left-[18%] md:left-[22%]">
              <div
                onClick={() => handleSelectLeaf('dong')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') handleSelectLeaf('dong');
                }}
                className={`relative flex w-28 cursor-pointer flex-col items-center rounded-2xl border-[3px] bg-gradient-to-b from-[#FFFDF7] to-[#FEF3C7] p-2 text-center transition hover:-translate-y-1 sm:w-36 sm:p-3 ${
                  selectedLeaf === 'dong' || !selectedLeaf
                    ? 'border-[#F59E0B] shadow-[0_0_24px_rgba(251,191,36,0.8)]'
                    : 'border-[#FCD34D] shadow-xl'
                }`}
              >
                {/* Green Checkmark Badge */}
                <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#16A34A] text-xs font-black text-white shadow">
                  <GameIcon name="check" label="Hoàn thành" />
                </span>

                <div className="flex h-16 w-full items-center justify-center rounded-xl bg-emerald-50/80 sm:h-20">
                  <DongLeafArt />
                </div>
                <p className="mt-1.5 text-xs font-black text-[#78350F] sm:text-sm">
                  Lá dong tươi
                </p>
                <p className="text-[11px] font-extrabold text-[#15803D] sm:text-xs">
                  +12 Ấm áp
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectLeaf('dong');
                  }}
                  className={`mt-2 w-full rounded-full py-1 text-[11px] font-black tracking-wide text-white shadow transition sm:py-1.5 sm:text-xs ${
                    triedLeaves.dong
                      ? 'bg-[#15803D] hover:bg-[#166534]'
                      : 'bg-gradient-to-b from-[#DC2626] to-[#991B1B] hover:brightness-110'
                  }`}
                >
                  {triedLeaves.dong ? <>ĐÃ CHỌN <GameIcon name="check" label="Hoàn thành" /></> : 'CHỌN'}
                </button>
              </div>
            </div>

            {/* Right Two Smaller Cream Cards: Lá chuối & Lá sen */}
            <div className="absolute top-[45%] right-[4%] z-20 flex gap-2 sm:top-[44%] sm:right-[14%] sm:gap-3 md:right-[18%]">
              {/* Lá chuối */}
              <button
                type="button"
                onClick={() => handleSelectLeaf('chuoi')}
                className={`flex w-24 flex-col items-center rounded-2xl border-2 bg-[#FFFDF7]/95 p-2 text-center shadow-lg transition hover:-translate-y-1 sm:w-28 sm:p-2.5 ${
                  selectedLeaf === 'chuoi'
                    ? 'border-[#DC2626] ring-2 ring-red-300'
                    : 'border-[#E5C99B]'
                }`}
              >
                <div className="flex h-12 w-full items-center justify-center rounded-xl bg-amber-50 sm:h-14">
                  <BananaLeafArt />
                </div>
                <p className="mt-1 text-[11px] font-extrabold text-[#78350F] sm:text-xs">
                  Lá chuối
                </p>
                <p className="text-[10px] font-bold text-[#B45309] sm:text-[11px]">
                  +5 Ấm áp
                </p>
              </button>

              {/* Lá sen */}
              <button
                type="button"
                onClick={() => handleSelectLeaf('sen')}
                className={`flex w-24 flex-col items-center rounded-2xl border-2 bg-[#FFFDF7]/95 p-2 text-center shadow-lg transition hover:-translate-y-1 sm:w-28 sm:p-2.5 ${
                  selectedLeaf === 'sen'
                    ? 'border-[#DC2626] ring-2 ring-red-300'
                    : 'border-[#E5C99B]'
                }`}
              >
                <div className="flex h-12 w-full items-center justify-center rounded-xl bg-teal-50 sm:h-14">
                  <LotusLeafArt />
                </div>
                <p className="mt-1 text-[11px] font-extrabold text-[#78350F] sm:text-xs">
                  Lá sen
                </p>
                <p className="text-[10px] font-bold text-[#B45309] sm:text-[11px]">
                  +2 Ấm áp
                </p>
              </button>
            </div>
          </>
        )}

        {/* BOTTOM DIALOGUE BOX: Traditional Cuốn Thư Scroll */}
        <div className="absolute right-2 bottom-2 left-2 z-30 mx-auto max-w-4xl sm:right-6 sm:bottom-3 sm:left-6">
          <div className="relative flex items-stretch">
            {/* Left Red Wooden Scroll Roller */}
            <div className="z-10 flex w-4 shrink-0 flex-col justify-between rounded-l-full border-2 border-[#FCD34D] bg-gradient-to-r from-[#7F1D1D] via-[#DC2626] to-[#991B1B] py-1 shadow-lg sm:w-5">
              <div className="mx-auto h-2 w-2 rounded-full bg-[#FCD34D]" />
              <div className="mx-auto h-2 w-2 rounded-full bg-[#FCD34D]" />
            </div>

            {/* Parchment Body */}
            <div className="relative flex flex-1 flex-col gap-2 border-y-[3px] border-[#D97706] bg-gradient-to-b from-[#FFFDF7] to-[#FEF3C7] px-3 py-2.5 shadow-2xl sm:flex-row sm:items-center sm:gap-4 sm:px-5 sm:py-3">
              {/* Gold Floral Corner Accents */}
              <span className="pointer-events-none absolute top-1 left-1.5 text-[10px] text-[#D97706]" aria-hidden="true">❖</span>
              <span className="pointer-events-none absolute top-1 right-1.5 text-[10px] text-[#D97706]" aria-hidden="true">❖</span>
              <span className="pointer-events-none absolute bottom-1 left-1.5 text-[10px] text-[#D97706]" aria-hidden="true">❖</span>
              <span className="pointer-events-none absolute right-1.5 bottom-1 text-[10px] text-[#D97706]" aria-hidden="true">❖</span>

              {/* Circular Portrait Avatar */}
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border-[3px] border-[#D97706] bg-[#FEF3C7] shadow-md sm:h-16 sm:w-16">
                  {activeHotspot === 'grandma' ? (
                    <GameImage
                      src="/images/chars/ba-cu-avatar.jpg"
                      alt="Bà Cụ Sân Đình"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-2xl sm:text-3xl">
                      {activeHotspot === 'drum' ? <GameIcon name="drum" /> : <GameIcon name="water" />}
                    </div>
                  )}
                </div>
                <span className="text-xs font-black text-[#991B1B] sm:hidden">
                  {dialogue.speaker}
                </span>
              </div>

              {/* Dialogue Text & Activity Controls */}
              <div className="min-w-0 flex-1">
                <p className="hidden text-sm font-black text-[#991B1B] sm:block">
                  {dialogue.speaker}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed font-semibold text-[#451A03] sm:text-sm">
                  {dialogue.text}
                </p>

                {/* Contextual Activity Action Buttons */}
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {activeHotspot === 'drum' && (
                    <>
                      <button
                        type="button"
                        onClick={handleDrumTap}
                        disabled={drumDone}
                        className={`rounded-full px-3 py-1 text-xs font-extrabold shadow transition ${
                          drumDone
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-[#DC2626] text-white hover:bg-[#B91C1C] active:scale-95'
                        }`}
                      >
                        {drumDone
                          ? <><GameIcon name="check" /> Đã đánh trống hội (+5 Ấm áp, +30 Xu)</>
                          : <><GameIcon name="drum" /> Đánh trống ({drumHits}/3)</>}
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveHotspot('grandma')}
                        className="rounded-full border border-[#D97706] bg-white px-3 py-1 text-xs font-bold text-[#78350F] hover:bg-amber-50"
                      >
                        Quay lại gặp Bà Cụ
                      </button>
                    </>
                  )}

                  {activeHotspot === 'well' && (
                    <>
                      <button
                        type="button"
                        onClick={handleDrawWellWater}
                        disabled={wellWaterDrawn}
                        className={`rounded-full px-3 py-1 text-xs font-extrabold shadow transition ${
                          wellWaterDrawn
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-[#0284C7] text-white hover:bg-[#0369A1] active:scale-95'
                        }`}
                      >
                        {wellWaterDrawn
                          ? <><GameIcon name="check" /> Đã múc nước rửa lá (+5 Ấm áp, +2 <GameIcon name="energy" label="Năng lượng" />)</>
                          : <><GameIcon name="water" /> Múc nước giếng làng</>}
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveHotspot('grandma')}
                        className="rounded-full border border-[#D97706] bg-white px-3 py-1 text-xs font-bold text-[#78350F] hover:bg-amber-50"
                      >
                        Quay lại gặp Bà Cụ
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Right Red Wooden Scroll Roller */}
            <div className="z-10 flex w-4 shrink-0 flex-col justify-between rounded-r-full border-2 border-[#FCD34D] bg-gradient-to-l from-[#7F1D1D] via-[#DC2626] to-[#991B1B] py-1 shadow-lg sm:w-5">
              <div className="mx-auto h-2 w-2 rounded-full bg-[#FCD34D]" />
              <div className="mx-auto h-2 w-2 rounded-full bg-[#FCD34D]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
