'use client';

import { GameIcon } from '@/components/game/TetIcons';
import GameImage from './GameImage';

import { useEffect, useState } from 'react';
import { playGameSound, speakVietnamese, stopVietnameseSpeech } from '@/lib/game-audio';

type HotspotId = 'coba' | 'tea' | 'flowers';
type DishId = 'dua-mon' | 'thit-dong' | 'cu-kieu';

interface OldQuarterExploreSceneProps {
  warmth: number;
  soundOn: boolean;
  isPhoCoExplored: boolean;
  onCompletePhoCoQuest: (warmthBonus: number) => void;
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

function DuaMonMutGungArt() {
  return (
    <svg viewBox="0 0 80 80" className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden="true">
      {/* Glass Jar of Dưa món */}
      <rect x="14" y="22" width="28" height="42" rx="7" fill="#FEF3C7" stroke="#92400E" strokeWidth="2.4" />
      <rect x="18" y="15" width="20" height="7" rx="2.5" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2" />
      {/* Pickled carrot & radish pieces */}
      <circle cx="24" cy="36" r="4.5" fill="#F97316" stroke="#C2410C" strokeWidth="1.2" />
      <circle cx="33" cy="42" r="4" fill="#FDBA74" stroke="#C2410C" strokeWidth="1.2" />
      <rect x="20" y="47" width="8" height="10" rx="2" fill="#84CC16" stroke="#3F6212" strokeWidth="1.2" />
      <circle cx="33" cy="54" r="4.2" fill="#FB923C" stroke="#C2410C" strokeWidth="1.2" />
      {/* Plate of Mứt gừng */}
      <ellipse cx="56" cy="57" rx="16" ry="7" fill="#FFFBEB" stroke="#B45309" strokeWidth="2" />
      <path d="M46 54C48 48 54 47 58 52C61 48 66 50 65 55Z" fill="#FDE047" stroke="#CA8A04" strokeWidth="1.5" />
      <circle cx="53" cy="52" r="1.2" fill="#FFFFFF" />
      <circle cx="60" cy="53" r="1.2" fill="#FFFFFF" />
    </svg>
  );
}

function ThitDongArt() {
  return (
    <svg viewBox="0 0 80 80" className="h-11 w-11 sm:h-12 sm:w-12" aria-hidden="true">
      <ellipse cx="40" cy="56" rx="24" ry="8" fill="#E0F2FE" stroke="#0369A1" strokeWidth="2" />
      <path d="M20 52C20 34 30 24 40 24C50 24 60 34 60 52Z" fill="#FDE68A" stroke="#B45309" strokeWidth="2.2" />
      <circle cx="34" cy="42" r="4" fill="#D97706" />
      <circle cx="46" cy="44" r="3.5" fill="#991B1B" />
      <circle cx="41" cy="34" r="3" fill="#B45309" />
    </svg>
  );
}

function CuKieuTomKhoArt() {
  return (
    <svg viewBox="0 0 80 80" className="h-11 w-11 sm:h-12 sm:w-12" aria-hidden="true">
      <ellipse cx="40" cy="56" rx="24" ry="8" fill="#FFFBEB" stroke="#B45309" strokeWidth="2" />
      <ellipse cx="32" cy="48" rx="6" ry="9" transform="rotate(-20 32 48)" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.8" />
      <ellipse cx="42" cy="46" rx="6" ry="9" transform="rotate(15 42 46)" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.8" />
      <path d="M48 48C53 42 58 46 55 52" stroke="#EA580C" strokeWidth="4" strokeLinecap="round" />
      <path d="M29 38L26 30M44 37L48 29" stroke="#65A30D" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function OldQuarterExploreScene({
  warmth,
  soundOn,
  isPhoCoExplored,
  onCompletePhoCoQuest,
  bonusClaims,
  onBonusActivity,
  onOpenMap,
  onClose,
}: OldQuarterExploreSceneProps) {
  const [activeHotspot, setActiveHotspot] = useState<HotspotId>('coba');
  const [showCards, setShowCards] = useState(true);
  const [selectedDish, setSelectedDish] = useState<DishId | null>(
    isPhoCoExplored ? 'dua-mon' : null
  );
  const [triedDishes, setTriedDishes] = useState<Record<DishId, boolean>>({
    'dua-mon': isPhoCoExplored,
    'thit-dong': bonusClaims.includes('Hương vị Thịt đông ngày rét'),
    'cu-kieu': bonusClaims.includes('Củ kiệu tôm khô ngày Tết'),
  });

  const teaDone = bonusClaims.includes('Trà nóng bên hiên phố cổ');
  const flowersDone = bonusClaims.includes('Xe hoa rực rỡ phố cổ');

  useEffect(() => {
    speakVietnamese(
      'Ngày Tết miền Trung trời se lạnh, cháu chọn món nào ăn kèm bánh tét cho tròn vị cay ấm nhé?',
      soundOn
    );
    return () => stopVietnameseSpeech();
  }, [soundOn]);

  const handleSelectDish = (dish: DishId) => {
    setSelectedDish(dish);
    setActiveHotspot('coba');

    if (dish === 'dua-mon') {
      playGameSound('level-up', soundOn);
      speakVietnamese(
        'Chuẩn vị miền Trung rồi cháu ơi! Dưa món giòn đậm đà ăn cùng bánh tét dẻo thơm, thêm lát mứt gừng cay ấm là xua tan cái lạnh ngày xuân!',
        soundOn
      );
      if (!triedDishes['dua-mon']) {
        setTriedDishes((prev) => ({ ...prev, 'dua-mon': true }));
        onCompletePhoCoQuest(18);
      }
      return;
    }

    playGameSound('tap', soundOn);
    if (dish === 'thit-dong') {
      speakVietnamese(
        'Thịt đông béo ngậy, mát lành là đặc sản ngày rét miền Bắc đó cháu. Còn ở miền Trung tụi cô hay ăn bánh tét kèm dưa món và nhâm nhi mứt gừng!',
        soundOn
      );
    } else if (dish === 'cu-kieu') {
      speakVietnamese(
        'Củ kiệu tôm khô chua ngọt bắt vị lắm, rất nổi tiếng ở miền Nam. Cháu thử thêm món dưa món và mứt gừng đậm chất miền Trung nhé!',
        soundOn
      );
    }

    if (dish === 'thit-dong' && !triedDishes['thit-dong']) {
      setTriedDishes((prev) => ({ ...prev, 'thit-dong': true }));
      onBonusActivity({
        warmth: 6,
        toast: 'Tìm hiểu Thịt đông (+6 Ấm áp)! Thử thêm Dưa món & Mứt gừng miền Trung nhé.',
        journalTitle: 'Hương vị Thịt đông ngày rét',
        journalDetail: 'Cô Ba kể: Thịt đông trong veo là món đặc trưng của mâm cỗ Tết miền Bắc.',
      });
    } else if (dish === 'cu-kieu' && !triedDishes['cu-kieu']) {
      setTriedDishes((prev) => ({ ...prev, 'cu-kieu': true }));
      onBonusActivity({
        warmth: 4,
        toast: 'Tìm hiểu Củ kiệu tôm khô (+4 Ấm áp)! Món ăn kèm bánh tét quen thuộc ở miền Nam.',
        journalTitle: 'Củ kiệu tôm khô ngày Tết',
        journalDetail: 'Cô Ba nhắc: Củ kiệu tôm khô rất hợp vị bánh tét miền Nam, còn miền Trung chuộng dưa món & mứt gừng.',
      });
    }
  };

  const handleDrinkTea = () => {
    if (teaDone) {
      playGameSound('tap', soundOn);
      speakVietnamese(
        'Chén trà ấm vị gừng giúp người khoan khoái hẳn ra. Chúc cháu năm mới an khang!',
        soundOn
      );
      return;
    }
    playGameSound('reward', soundOn);
    speakVietnamese(
      'Chén trà ấm vị gừng giúp người khoan khoái hẳn ra. Chúc cháu năm mới an khang!',
      soundOn
    );
    onBonusActivity({
      warmth: 5,
      energy: 2,
      toast: 'Thưởng chén trà gừng ấm áp (+5 Ấm áp, +2 Năng lượng)!',
      journalTitle: 'Trà nóng bên hiên phố cổ',
      journalDetail: 'Nhâm nhi chén trà ấm giữa tiết trời se lạnh của khu phố cổ đèn lồng.',
    });
  };

  const handleGreetFlowerSeller = () => {
    if (flowersDone) {
      playGameSound('tap', soundOn);
      speakVietnamese(
        'Cảm ơn cháu đã ghé ngắm hoa! Mang chút sắc vàng mai cúc này về nhà cho thêm rực rỡ nhé!',
        soundOn
      );
      return;
    }
    playGameSound('reward', soundOn);
    speakVietnamese(
      'Cảm ơn cháu đã ghé ngắm hoa! Mang chút sắc vàng mai cúc này về nhà cho thêm rực rỡ nhé!',
      soundOn
    );
    onBonusActivity({
      warmth: 5,
      coins: 35,
      toast: 'Ngắm gánh hoa Tết phố cổ (+5 Ấm áp, +35 Xu)!',
      journalTitle: 'Xe hoa rực rỡ phố cổ',
      journalDetail: 'Chọn nhành hoa mai, hoa cúc vàng tươi thắm bên chiếc xe đạp chở đầy sắc Tết.',
    });
  };

  const getDialogue = () => {
    if (activeHotspot === 'tea') {
      return {
        speaker: 'Bác Khách (Bàn Trà)',
        text: teaDone
          ? 'Chén trà ấm vị gừng giúp người khoan khoái hẳn ra. Chúc cháu năm mới an khang!'
          : 'Ngồi xuống làm chén trà nóng cho đỡ lạnh đi cháu! Phố cổ chiều cuối năm yên bình lắm.',
      };
    }

    if (activeHotspot === 'flowers') {
      return {
        speaker: 'Cô Bán Hoa (Xe Đạp)',
        text: flowersDone
          ? 'Cảm ơn cháu đã ghé ngắm hoa! Mang chút sắc vàng mai cúc này về nhà cho thêm rực rỡ nhé!'
          : 'Hoa mai, hoa cúc vàng tươi rói mới hái sáng nay đây! Cháu có muốn chọn một bó hoa đón Tết không?',
      };
    }

    if (selectedDish === 'dua-mon') {
      return {
        speaker: 'Cô Ba (Phố Cổ)',
        text: 'Chuẩn vị miền Trung rồi cháu ơi! Dưa món giòn đậm đà ăn cùng bánh tét dẻo thơm, thêm lát mứt gừng cay ấm là xua tan cái lạnh ngày xuân!',
      };
    }

    if (selectedDish === 'thit-dong') {
      return {
        speaker: 'Cô Ba (Phố Cổ)',
        text: 'Thịt đông béo ngậy, mát lành là đặc sản ngày rét miền Bắc đó cháu. Còn ở miền Trung tụi cô hay ăn bánh tét kèm dưa món và nhâm nhi mứt gừng!',
      };
    }

    if (selectedDish === 'cu-kieu') {
      return {
        speaker: 'Cô Ba (Phố Cổ)',
        text: 'Củ kiệu tôm khô chua ngọt bắt vị lắm, rất nổi tiếng ở miền Nam. Cháu thử thêm món dưa món và mứt gừng đậm chất miền Trung nhé!',
      };
    }

    return {
      speaker: 'Cô Ba (Phố Cổ)',
      text: 'Ngày Tết miền Trung trời se lạnh, cháu chọn món nào ăn kèm bánh tét cho tròn vị cay ấm nhé?',
    };
  };

  const dialogue = getDialogue();
  const questDone = isPhoCoExplored || triedDishes['dua-mon'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A150D]/95 p-0 sm:p-3">
      {/* 16:9 Widescreen Stage */}
      <div className="relative h-full w-full max-w-[1280px] overflow-hidden bg-[#FDF6E7] shadow-2xl sm:aspect-video sm:h-auto sm:rounded-3xl sm:border-4 sm:border-[#D97706]">
        {/* Hand-drawn Old Quarter Illustration */}
        <GameImage
          src="/images/bg-pho-co.jpg"
          alt="Khu phố cổ miền Trung ngày Tết"
          className="h-full w-full object-cover select-none"
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/35" />

        {/* TOP BAR */}
        <div className="absolute top-2 right-2 left-2 z-20 flex flex-wrap items-start justify-between gap-2 sm:top-3 sm:right-4 sm:left-4">
          {/* Top-left Red Ribbon Banner */}
          <div className="relative flex items-center rounded-xl border-2 border-[#FCD34D] bg-gradient-to-b from-[#B91C1C] via-[#991B1B] to-[#7F1D1D] px-3 py-1.5 shadow-[0_4px_12px_rgba(0,0,0,0.35)] sm:px-5 sm:py-2">
            <span className="mr-2 text-xs sm:text-sm" aria-hidden="true"><GameIcon name="lantern" /></span>
            <h2 className="text-[11px] font-black tracking-wide text-[#FEF3C7] drop-shadow sm:text-sm md:text-base">
              BẢN ĐỒ KHÁM PHÁ TẾT - KHU PHỐ CỔ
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
              <span className="max-w-[180px] truncate sm:max-w-none">
                {questDone
                  ? 'Nhiệm vụ: Đã nhận Dưa món, Mứt gừng'
                  : 'Nhiệm vụ: Khám phá & nhận Dưa món, Mứt gừng'}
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
        {/* Left: Tea Drinker */}
        <button
          onClick={() => {
            setActiveHotspot('tea');
            speakVietnamese(
              teaDone
                ? 'Chén trà ấm vị gừng giúp người khoan khoái hẳn ra. Chúc cháu năm mới an khang!'
                : 'Ngồi xuống làm chén trà nóng cho đỡ lạnh đi cháu! Phố cổ chiều cuối năm yên bình lắm.',
              soundOn
            );
          }}
          className={`group absolute top-[45%] left-[12%] z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center transition hover:scale-110 active:scale-95 sm:top-[46%] sm:left-[13%] ${
            activeHotspot === 'tea' ? 'scale-110' : ''
          }`}
          title="Thưởng trà phố cổ"
        >
          <span
            className={`flex h-9 w-9 items-center justify-center rounded-full border-2 shadow-lg sm:h-11 sm:w-11 ${
              teaDone
                ? 'border-emerald-400 bg-emerald-50 text-emerald-700'
                : 'animate-bounce border-[#F59E0B] bg-[#FFFBEB] text-[#991B1B]'
            }`}
          >
            {teaDone ? <GameIcon name="check" label="Hoàn thành" /> : <GameIcon name="tea" />}
          </span>
          <span className="mt-1 hidden rounded-full bg-[#7F1D1D]/85 px-2 py-0.5 text-[10px] font-bold text-amber-100 shadow sm:inline-block">
            Bàn trà
          </span>
        </button>

        {/* Right: Flower Cyclist */}
        <button
          onClick={() => {
            setActiveHotspot('flowers');
            speakVietnamese(
              flowersDone
                ? 'Cảm ơn cháu đã ghé ngắm hoa! Mang chút sắc vàng mai cúc này về nhà cho thêm rực rỡ nhé!'
                : 'Hoa mai, hoa cúc vàng tươi rói mới hái sáng nay đây! Cháu có muốn chọn một bó hoa đón Tết không?',
              soundOn
            );
          }}
          className={`group absolute top-[45%] right-[11%] z-10 flex translate-x-1/2 -translate-y-1/2 flex-col items-center transition hover:scale-110 active:scale-95 sm:top-[46%] sm:right-[13%] ${
            activeHotspot === 'flowers' ? 'scale-110' : ''
          }`}
          title="Ngắm xe hoa Tết"
        >
          <span
            className={`flex h-9 w-9 items-center justify-center rounded-full border-2 shadow-lg sm:h-11 sm:w-11 ${
              flowersDone
                ? 'border-emerald-400 bg-emerald-50 text-emerald-700'
                : 'animate-bounce border-[#F59E0B] bg-[#FFFBEB] text-[#B45309]'
            }`}
          >
            {flowersDone ? <GameIcon name="check" label="Hoàn thành" /> : <GameIcon name="mai" />}
          </span>
          <span className="mt-1 hidden rounded-full bg-[#92400E]/90 px-2 py-0.5 text-[10px] font-bold text-amber-100 shadow sm:inline-block">
            Xe hoa Tết
          </span>
        </button>

        {/* Center: Cô Ba Touch/Talk Hotspot */}
        <button
          onClick={() => {
            playGameSound('tap', soundOn);
            setActiveHotspot('coba');
            setShowCards((prev) => (activeHotspot === 'coba' ? !prev : true));
            speakVietnamese(
              'Ngày Tết miền Trung trời se lạnh, cháu chọn món nào ăn kèm bánh tét cho tròn vị cay ấm nhé?',
              soundOn
            );
          }}
          className="absolute top-[31%] left-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center transition hover:scale-105 active:scale-95 sm:top-[33%]"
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

        {/* MID-SCREEN DISH SELECTION CARDS */}
        {showCards && (
          <>
            {/* Left Highlighted Card: Dưa món & Mứt gừng */}
            <div className="absolute top-[41%] left-[4%] z-20 sm:top-[40%] sm:left-[17%] md:left-[21%]">
              <div
                onClick={() => handleSelectDish('dua-mon')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') handleSelectDish('dua-mon');
                }}
                className={`relative flex w-32 cursor-pointer flex-col items-center rounded-2xl border-[3px] bg-gradient-to-b from-[#FFFDF7] to-[#FEF3C7] p-2 text-center transition hover:-translate-y-1 sm:w-40 sm:p-3 ${
                  selectedDish === 'dua-mon' || !selectedDish
                    ? 'border-[#F59E0B] shadow-[0_0_24px_rgba(251,191,36,0.8)]'
                    : 'border-[#FCD34D] shadow-xl'
                }`}
              >
                <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#16A34A] text-xs font-black text-white shadow">
                  <GameIcon name="check" label="Hoàn thành" />
                </span>

                <div className="flex h-16 w-full items-center justify-center rounded-xl bg-amber-50/90 sm:h-20">
                  <DuaMonMutGungArt />
                </div>
                <p className="mt-1.5 text-[11px] font-black text-[#78350F] sm:text-xs">
                  Dưa món & Mứt gừng
                </p>
                <p className="text-[11px] font-extrabold text-[#15803D] sm:text-xs">
                  +18 Ấm áp
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectDish('dua-mon');
                  }}
                  className={`mt-2 w-full rounded-full py-1 text-[11px] font-black tracking-wide text-white shadow transition sm:py-1.5 sm:text-xs ${
                    triedDishes['dua-mon']
                      ? 'bg-[#15803D] hover:bg-[#166534]'
                      : 'bg-gradient-to-b from-[#DC2626] to-[#991B1B] hover:brightness-110'
                  }`}
                >
                  {triedDishes['dua-mon'] ? <>ĐÃ CHỌN <GameIcon name="check" label="Hoàn thành" /></> : 'CHỌN'}
                </button>
              </div>
            </div>

            {/* Right Two Smaller Cream Cards: Thịt đông & Củ kiệu tôm khô */}
            <div className="absolute top-[45%] right-[3%] z-20 flex gap-2 sm:top-[44%] sm:right-[13%] sm:gap-3 md:right-[16%]">
              <button
                type="button"
                onClick={() => handleSelectDish('thit-dong')}
                className={`flex w-24 flex-col items-center rounded-2xl border-2 bg-[#FFFDF7]/95 p-2 text-center shadow-lg transition hover:-translate-y-1 sm:w-28 sm:p-2.5 ${
                  selectedDish === 'thit-dong'
                    ? 'border-[#DC2626] ring-2 ring-red-300'
                    : 'border-[#E5C99B]'
                }`}
              >
                <div className="flex h-12 w-full items-center justify-center rounded-xl bg-sky-50 sm:h-14">
                  <ThitDongArt />
                </div>
                <p className="mt-1 text-[11px] font-extrabold text-[#78350F] sm:text-xs">
                  Thịt đông
                </p>
                <p className="text-[10px] font-bold text-[#B45309] sm:text-[11px]">
                  +6 Ấm áp
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleSelectDish('cu-kieu')}
                className={`flex w-24 flex-col items-center rounded-2xl border-2 bg-[#FFFDF7]/95 p-2 text-center shadow-lg transition hover:-translate-y-1 sm:w-28 sm:p-2.5 ${
                  selectedDish === 'cu-kieu'
                    ? 'border-[#DC2626] ring-2 ring-red-300'
                    : 'border-[#E5C99B]'
                }`}
              >
                <div className="flex h-12 w-full items-center justify-center rounded-xl bg-amber-50 sm:h-14">
                  <CuKieuTomKhoArt />
                </div>
                <p className="mt-1 text-[11px] font-extrabold text-[#78350F] sm:text-xs">
                  Củ kiệu tôm khô
                </p>
                <p className="text-[10px] font-bold text-[#B45309] sm:text-[11px]">
                  +4 Ấm áp
                </p>
              </button>
            </div>
          </>
        )}

        {/* BOTTOM DIALOGUE BOX: Traditional Cuốn Thư Scroll */}
        <div className="absolute right-2 bottom-2 left-2 z-30 mx-auto max-w-4xl sm:right-6 sm:bottom-3 sm:left-6">
          <div className="relative flex items-stretch">
            <div className="z-10 flex w-4 shrink-0 flex-col justify-between rounded-l-full border-2 border-[#FCD34D] bg-gradient-to-r from-[#7F1D1D] via-[#DC2626] to-[#991B1B] py-1 shadow-lg sm:w-5">
              <div className="mx-auto h-2 w-2 rounded-full bg-[#FCD34D]" />
              <div className="mx-auto h-2 w-2 rounded-full bg-[#FCD34D]" />
            </div>

            <div className="relative flex flex-1 flex-col gap-2 border-y-[3px] border-[#D97706] bg-gradient-to-b from-[#FFFDF7] to-[#FEF3C7] px-3 py-2.5 shadow-2xl sm:flex-row sm:items-center sm:gap-4 sm:px-5 sm:py-3">
              <span className="pointer-events-none absolute top-1 left-1.5 text-[10px] text-[#D97706]" aria-hidden="true">❖</span>
              <span className="pointer-events-none absolute top-1 right-1.5 text-[10px] text-[#D97706]" aria-hidden="true">❖</span>
              <span className="pointer-events-none absolute bottom-1 left-1.5 text-[10px] text-[#D97706]" aria-hidden="true">❖</span>
              <span className="pointer-events-none absolute right-1.5 bottom-1 text-[10px] text-[#D97706]" aria-hidden="true">❖</span>

              <div className="flex items-center gap-3">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border-[3px] border-[#D97706] bg-[#FEF3C7] shadow-md sm:h-16 sm:w-16">
                  {activeHotspot === 'coba' ? (
                    <GameImage
                      src="/images/chars/co-ba-avatar.jpg"
                      alt="Cô Ba Phố Cổ"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-2xl sm:text-3xl">
                      {activeHotspot === 'tea' ? <GameIcon name="tea" /> : <GameIcon name="mai" />}
                    </div>
                  )}
                </div>
                <span className="text-xs font-black text-[#991B1B] sm:hidden">
                  {dialogue.speaker}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <p className="hidden text-sm font-black text-[#991B1B] sm:block">
                  {dialogue.speaker}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed font-semibold text-[#451A03] sm:text-sm">
                  {dialogue.text}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {activeHotspot === 'tea' && (
                    <>
                      <button
                        type="button"
                        onClick={handleDrinkTea}
                        disabled={teaDone}
                        className={`rounded-full px-3 py-1 text-xs font-extrabold shadow transition ${
                          teaDone
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-[#B45309] text-white hover:bg-[#92400E] active:scale-95'
                        }`}
                      >
                        {teaDone
                          ? <><GameIcon name="check" /> Đã thưởng trà (+5 Ấm áp, +2 <GameIcon name="energy" label="Năng lượng" />)</>
                          : <><GameIcon name="tea" /> Thưởng trà gừng</>}
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveHotspot('coba')}
                        className="rounded-full border border-[#D97706] bg-white px-3 py-1 text-xs font-bold text-[#78350F] hover:bg-amber-50"
                      >
                        Quay lại gặp Cô Ba
                      </button>
                    </>
                  )}

                  {activeHotspot === 'flowers' && (
                    <>
                      <button
                        type="button"
                        onClick={handleGreetFlowerSeller}
                        disabled={flowersDone}
                        className={`rounded-full px-3 py-1 text-xs font-extrabold shadow transition ${
                          flowersDone
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-[#D97706] text-white hover:bg-[#B45309] active:scale-95'
                        }`}
                      >
                        {flowersDone
                          ? <><GameIcon name="check" /> Đã ngắm hoa Tết (+5 Ấm áp, +35 Xu)</>
                          : <><GameIcon name="mai" /> Chọn nhành hoa mai, cúc</>}
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveHotspot('coba')}
                        className="rounded-full border border-[#D97706] bg-white px-3 py-1 text-xs font-bold text-[#78350F] hover:bg-amber-50"
                      >
                        Quay lại gặp Cô Ba
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>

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
