'use client';

import { GameIcon } from '@/components/game/TetIcons';
import { useEffect, useState } from 'react';
import { playGameSound, speakVietnamese, stopVietnameseSpeech } from '@/lib/game-audio';

interface FloatingMarketExploreSceneProps {
  warmth: number;
  soundOn: boolean;
  isChoNoiExplored: boolean;
  onCompleteChoNoiQuest: (warmthBonus: number) => void;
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

const FRUITS = [
  { id: 'mang-cau', name: 'Mãng cầu', icon: 'apple' as const, isCorrect: true },
  { id: 'dua', name: 'Dừa', icon: 'coconut' as const, isCorrect: true },
  { id: 'du-du', name: 'Đu đủ', icon: 'papaya' as const, isCorrect: true },
  { id: 'xoai', name: 'Xoài', icon: 'mango' as const, isCorrect: true },
  { id: 'sau-rieng', name: 'Sầu riêng', icon: 'durian' as const, isCorrect: false },
];

export default function FloatingMarketExploreScene({
  warmth,
  soundOn,
  isChoNoiExplored,
  onCompleteChoNoiQuest,
  bonusClaims,
  onBonusActivity,
  onOpenMap,
  onClose,
}: FloatingMarketExploreSceneProps) {
  const [pickedFruits, setPickedFruits] = useState<string[]>(
    isChoNoiExplored ? ['mang-cau', 'dua', 'du-du', 'xoai'] : []
  );
  const musicDone = bonusClaims.includes('Đờn ca tài tử Chợ Nổi');
  const maiDone = bonusClaims.includes('Ghe hoa mai vàng miền Nam');
  const [speakerText, setSpeakerText] = useState(
    'Chào cháu đến Chợ Nổi miền Tây! Cháu chọn đúng 4 loại trái cây ghép thành mâm ngũ quả "Cầu - Dừa - Đủ - Xoài" cùng Chú Tư nghen!'
  );

  useEffect(() => {
    speakVietnamese(
      'Chào cháu đến Chợ Nổi miền Tây! Cháu chọn đúng 4 loại trái cây ghép thành mâm ngũ quả Cầu Dừa Đủ Xoài cùng Chú Tư nghen!',
      soundOn
    );
    return () => stopVietnameseSpeech();
  }, [soundOn]);

  const handleToggleFruit = (fruit: (typeof FRUITS)[number]) => {
    if (!fruit.isCorrect) {
      playGameSound('tap', soundOn);
      const msg = 'Sầu riêng thơm ngon nhưng mâm ngũ quả miền Nam truyền thống là Cầu - Dừa - Đủ - Xoài cháu ơi!';
      setSpeakerText(msg);
      speakVietnamese(msg, soundOn);
      return;
    }

    if (pickedFruits.includes(fruit.id)) return;
    const next = [...pickedFruits, fruit.id];
    setPickedFruits(next);
    playGameSound(next.length === 4 ? 'level-up' : 'tap', soundOn);

    if (next.length === 4) {
      const msg = 'Đủ bộ Cầu - Dừa - Đủ - Xoài rồi! Chúc năm mới cầu vừa đủ xài, nhận Củ kiệu & Thịt kho và +20 Ấm áp!';
      setSpeakerText(msg);
      speakVietnamese(msg, soundOn);
      onCompleteChoNoiQuest(20);
    } else {
      speakVietnamese(`Đã chọn ${fruit.name}!`, soundOn);
      setSpeakerText(`Đã chọn ${fruit.name} (${next.length}/4 loại quả cho mâm ngũ quả).`);
    }
  };

  const handleMusic = () => {
    if (musicDone) {
      playGameSound('tap', soundOn);
      speakVietnamese('Tiếng đờn ca tài tử vang trên sông nước nghe ấm lòng quá!', soundOn);
      return;
    }
    playGameSound('reward', soundOn);
    const msg = 'Thưởng thức Đờn ca tài tử trên ghe (+5 Ấm áp, +2 Năng lượng)!';
    setSpeakerText(msg);
    speakVietnamese(msg, soundOn);
    onBonusActivity({
      warmth: 5,
      energy: 2,
      toast: msg,
      journalTitle: 'Đờn ca tài tử Chợ Nổi',
      journalDetail: 'Lắng nghe giai điệu tài tử Nam Bộ giữa khung cảnh sông nước mùa xuân.',
    });
  };

  const handleMai = () => {
    if (maiDone) {
      playGameSound('tap', soundOn);
      speakVietnamese('Nhành mai vàng năm cánh rực rỡ mang tài lộc đến nhà!', soundOn);
      return;
    }
    playGameSound('reward', soundOn);
    const msg = 'Hái lộc mai vàng trên ghe hoa (+5 Ấm áp, +35 Xu)!';
    setSpeakerText(msg);
    speakVietnamese(msg, soundOn);
    onBonusActivity({
      warmth: 5,
      coins: 35,
      toast: msg,
      journalTitle: 'Ghe hoa mai vàng miền Nam',
      journalDetail: 'Chọn nhành mai vàng rực rỡ trên ghe hoa cập bến ngày Tết.',
    });
  };

  const questDone = isChoNoiExplored || pickedFruits.length === 4;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C2A36]/95 p-0 sm:p-3">
      <div className="relative h-full w-full max-w-[1280px] overflow-hidden bg-[#FDF6E7] shadow-2xl sm:aspect-video sm:h-auto sm:rounded-3xl sm:border-4 sm:border-[#D97706]">
        {/* Illustrated SVG Chợ Nổi Backdrop */}
        <svg viewBox="0 0 1280 720" className="h-full w-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="riverSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#BAE6FD" />
              <stop offset="50%" stopColor="#FEF3C7" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
          </defs>
          <rect width="1280" height="720" fill="url(#riverSky)" />
          {/* Sparkling River */}
          <rect y="390" width="1280" height="330" fill="#0EA5E9" />
          <path d="M120 460Q260 440 400 460M760 510Q920 490 1080 510" stroke="#BAE6FD" strokeWidth="4" strokeLinecap="round" fill="none" />
          {/* Center Boat */}
          <path d="M400 490Q640 560 880 490L840 550Q640 600 440 550Z" fill="#78350F" stroke="#451A03" strokeWidth="4" />
          {/* Hoa Mai Tree on Boat */}
          <circle cx="980" cy="400" r="65" fill="#FACC15" fillOpacity="0.9" />
          <circle cx="1040" cy="430" r="45" fill="#FDE047" />
        </svg>

        {/* TOP BAR */}
        <div className="absolute top-2 right-2 left-2 z-20 flex flex-wrap items-start justify-between gap-2 sm:top-3 sm:right-4 sm:left-4">
          <div className="flex items-center rounded-xl border-2 border-[#FCD34D] bg-gradient-to-b from-[#B45309] to-[#78350F] px-3 py-1.5 shadow-lg sm:px-5 sm:py-2">
            <span className="mr-2 text-xs sm:text-sm"><GameIcon name="boat" /></span>
            <h2 className="text-[11px] font-black tracking-wide text-[#FEF3C7] sm:text-sm md:text-base">
              BẢN ĐỒ KHÁM PHÁ TẾT - CHỢ NỔI MIỀN NAM
            </h2>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
            <div className={`flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-[10px] font-extrabold shadow-md sm:text-xs ${questDone ? 'border-emerald-400 bg-emerald-50 text-emerald-900' : 'border-[#F59E0B] bg-[#FFFBEB] text-[#78350F]'}`}>
              <span>{questDone ? <GameIcon name="check" label="Hoàn thành" /> : <GameIcon name="journey" />}</span>
              <span>{questDone ? 'Đã bày Mâm ngũ quả' : `Mâm ngũ quả (${pickedFruits.length}/4)`}</span>
            </div>
            <div className="flex items-center gap-1 rounded-full border-2 border-[#F59E0B] bg-[#FFFBEB] px-3 py-1 text-[10px] font-black text-[#991B1B] shadow-md sm:text-xs">
              <span><GameIcon name="flame" /></span>
              <span>{warmth} Ấm áp</span>
            </div>
            <button onClick={onOpenMap} className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#FCD34D] bg-[#B45309] text-sm text-white shadow sm:h-9 sm:w-9"><GameIcon name="map" label="Bản đồ" /></button>
            <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#FCD34D] bg-[#B45309] text-sm font-black text-white shadow sm:h-9 sm:w-9"><GameIcon name="back" label="Quay lại" /></button>
          </div>
        </div>

        {/* FRUIT SELECTION CARDS */}
        <div className="absolute top-[34%] left-1/2 z-20 flex -translate-x-1/2 flex-wrap justify-center gap-2 sm:gap-3">
          {FRUITS.map((f) => {
            const picked = pickedFruits.includes(f.id);
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => handleToggleFruit(f)}
                className={`flex w-20 flex-col items-center rounded-2xl border-2 p-2 text-center shadow-xl transition hover:-translate-y-1 sm:w-24 sm:p-2.5 ${
                  picked
                    ? 'border-[#16A34A] bg-emerald-50 text-emerald-900 ring-2 ring-emerald-300'
                    : 'border-[#FCD34D] bg-[#FFFDF7]/95 text-[#78350F]'
                }`}
              >
                <span className="text-2xl sm:text-3xl"><GameIcon name={f.icon} /></span>
                <span className="mt-1 text-[11px] font-extrabold">{f.name}</span>
                <span className="mt-1 text-[10px] font-bold text-[#B45309]">
                  {picked ? <><GameIcon name="check" /> Đã bày</> : 'Chọn'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Side Activity Hotspots */}
        <button
          type="button"
          onClick={handleMusic}
          className="absolute top-[52%] left-[12%] z-20 flex flex-col items-center transition hover:scale-105"
        >
          <span className={`flex h-10 w-10 items-center justify-center rounded-full border-2 shadow-lg ${musicDone ? 'border-emerald-400 bg-emerald-50' : 'animate-bounce border-sky-300 bg-[#FFFBEB]'}`}>
            {musicDone ? <GameIcon name="check" label="Hoàn thành" /> : <GameIcon name="lute" />}
          </span>
          <span className="mt-1 rounded-full bg-[#0C4A6E]/90 px-2 py-0.5 text-[10px] font-bold text-sky-100">
            Đờn ca tài tử
          </span>
        </button>

        <button
          type="button"
          onClick={handleMai}
          className="absolute top-[52%] right-[12%] z-20 flex flex-col items-center transition hover:scale-105"
        >
          <span className={`flex h-10 w-10 items-center justify-center rounded-full border-2 shadow-lg ${maiDone ? 'border-emerald-400 bg-emerald-50' : 'animate-bounce border-amber-400 bg-[#FFFBEB]'}`}>
            {maiDone ? <GameIcon name="check" label="Hoàn thành" /> : <GameIcon name="mai" />}
          </span>
          <span className="mt-1 rounded-full bg-[#92400E]/90 px-2 py-0.5 text-[10px] font-bold text-amber-100">
            Hái lộc mai vàng
          </span>
        </button>

        {/* BOTTOM DIALOGUE */}
        <div className="absolute right-2 bottom-2 left-2 z-30 mx-auto max-w-4xl sm:right-6 sm:bottom-3 sm:left-6">
          <div className="flex items-stretch">
            <div className="w-4 shrink-0 rounded-l-full border-2 border-[#FCD34D] bg-[#B45309]" />
            <div className="flex flex-1 items-center gap-4 border-y-[3px] border-[#D97706] bg-gradient-to-b from-[#FFFDF7] to-[#FEF3C7] px-4 py-3 shadow-2xl">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-[3px] border-[#D97706] bg-amber-100 text-2xl sm:h-14 sm:w-14">
                <GameIcon name="boat" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-black text-[#991B1B] sm:text-sm">Chú Tư (Chợ Nổi)</p>
                <p className="mt-0.5 text-xs font-semibold text-[#451A03] sm:text-sm">{speakerText}</p>
              </div>
            </div>
            <div className="w-4 shrink-0 rounded-r-full border-2 border-[#FCD34D] bg-[#B45309]" />
          </div>
        </div>
      </div>
    </div>
  );
}
