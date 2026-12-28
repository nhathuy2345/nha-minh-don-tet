'use client';

import { GameIcon } from '@/components/game/TetIcons';
import GameImage from './GameImage';

import { useEffect, useState } from 'react';
import { playGameSound, speakVietnamese, stopVietnameseSpeech } from '@/lib/game-audio';

type HotspotId = 'ongdo' | 'flowers' | 'tohe';
type WordId = 'tri' | 'phuc' | 'loc';

interface TetMarketExploreSceneProps {
  warmth: number;
  soundOn: boolean;
  isChoTetExplored: boolean;
  onCompleteChoTetQuest: (warmthBonus: number, chosenWord: string) => void;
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

const CALLIGRAPHY_CHOICES: {
  id: WordId;
  char: string;
  title: string;
  meaning: string;
}[] = [
  {
    id: 'phuc',
    char: 'PHÚC',
    title: 'Gia đạo bình an',
    meaning: 'Chữ PHÚC đỏ thắm cầu mong cả nhà sum vầy, bình an trọn năm.',
  },
  {
    id: 'loc',
    char: 'LỘC',
    title: 'Tài lộc thịnh vượng',
    meaning: 'Chữ LỘC nét bút rồng bay, chúc một năm làm ăn phát đạt, đủ đầy.',
  },
  {
    id: 'tri',
    char: 'TRÍ',
    title: 'Học hành đỗ đạt',
    meaning: 'Chữ TRÍ sáng ngời, gửi gắm ước nguyện thi cử đỗ đạt, thông tuệ.',
  },
];

export default function TetMarketExploreScene({
  warmth,
  soundOn,
  isChoTetExplored,
  onCompleteChoTetQuest,
  bonusClaims,
  onBonusActivity,
  onOpenMap,
  onClose,
}: TetMarketExploreSceneProps) {
  const [activeHotspot, setActiveHotspot] = useState<HotspotId>('ongdo');
  const [selectedWord, setSelectedWord] = useState<WordId | null>(
    isChoTetExplored ? 'phuc' : null
  );
  const flowerDone = bonusClaims.includes('Sạp hoa Chợ Tết');
  const toheDone = bonusClaims.includes('Góc tò he Chợ Tết');

  useEffect(() => {
    speakVietnamese(
      'Chợ Tết đông vui quá! Cháu muốn xin Ông Đồ chữ gì để treo câu đối đỏ đầu năm?',
      soundOn
    );
    return () => stopVietnameseSpeech();
  }, [soundOn]);

  const handlePickWord = (choice: (typeof CALLIGRAPHY_CHOICES)[number]) => {
    setSelectedWord(choice.id);
    setActiveHotspot('ongdo');
    playGameSound('level-up', soundOn);
    speakVietnamese(choice.meaning, soundOn);
    onCompleteChoTetQuest(15, choice.char);
  };

  const handlePickFlower = () => {
    if (flowerDone) {
      playGameSound('tap', soundOn);
      speakVietnamese('Cành đào bích nụ tròn, lộc non xanh biếc rất hợp chưng phòng khách!', soundOn);
      return;
    }
    playGameSound('reward', soundOn);
    speakVietnamese('Chọn được cành đào thắm và cây quất sai quả rồi! Chúc mừng năm mới!', soundOn);
    onBonusActivity({
      warmth: 5,
      coins: 30,
      toast: 'Chọn hoa đào & quất Tết (+5 Ấm áp, +30 Xu)!',
      journalTitle: 'Sạp hoa Chợ Tết',
      journalDetail: 'Chọn được cành đào bích thắm tươi giữa phiên chợ xuân nhộn nhịp.',
    });
  };

  const handleMakeToHe = () => {
    if (toheDone) {
      playGameSound('tap', soundOn);
      speakVietnamese('Con tò he bột gạo nhiều màu sắc gợi nhớ tuổi thơ ngày Tết!', soundOn);
      return;
    }
    playGameSound('reward', soundOn);
    speakVietnamese('Nặn xong chú tò he rực rỡ sắc xuân rồi! Tặng cháu thêm năng lượng du xuân nhé!', soundOn);
    onBonusActivity({
      warmth: 5,
      energy: 2,
      toast: 'Nặn tò he truyền thống (+5 Ấm áp, +2 năng lượng)!',
      journalTitle: 'Góc tò he Chợ Tết',
      journalDetail: 'Tự tay nặn chú tò he sắc màu tại phiên chợ quê ngày giáp Tết.',
    });
  };

  const getDialogue = () => {
    if (activeHotspot === 'flowers') {
      return {
        speaker: 'Cô Hàng Hoa (Chợ Tết)',
        text: flowerDone
          ? 'Cành đào bích nụ tròn, lộc non xanh biếc này sẽ mang cả mùa xuân vào nhà cháu!'
          : 'Đào Nhật Tân, quất Tứ Liên mới về chợ sáng nay! Cháu ghé chọn một cành thật ưng ý nhé!',
      };
    }
    if (activeHotspot === 'tohe') {
      return {
        speaker: 'Bác Nghệ Nhân (Tò He)',
        text: toheDone
          ? 'Chú tò he nặn khéo lắm! Giữ gìn nét chơi dân gian là giữ trọn hồn Tết Việt đó cháu.'
          : 'Bột gạo nếp dẻo thơm đủ sắc màu đây! Cháu có muốn thử nặn một chú tò he ngày xuân không?',
      };
    }
    if (selectedWord) {
      const found = CALLIGRAPHY_CHOICES.find((c) => c.id === selectedWord);
      return {
        speaker: 'Ông Đồ (Phố Chợ Tết)',
        text: found?.meaning ?? 'Chúc gia đình cháu một năm mới an khang thịnh vượng!',
      };
    }
    return {
      speaker: 'Ông Đồ (Phố Chợ Tết)',
      text: 'Chợ Tết đông vui quá! Cháu muốn xin Ông Đồ chữ gì để treo câu đối đỏ đầu năm?',
    };
  };

  const dialogue = getDialogue();
  const questDone = isChoTetExplored || selectedWord !== null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A150D]/95 p-0 sm:p-3">
      <div className="relative h-full w-full max-w-[1280px] overflow-hidden bg-[#FDF6E7] shadow-2xl sm:aspect-video sm:h-auto sm:rounded-3xl sm:border-4 sm:border-[#D97706]">
        {/* Hand-drawn Chợ Tết Illustration */}
        <GameImage
          src="/images/bg-cho-tet.jpg"
          alt="Chợ Tết truyền thống Việt Nam"
          className="h-full w-full object-cover select-none"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/35" />

        {/* TOP BAR */}
        <div className="absolute top-2 right-2 left-2 z-20 flex flex-wrap items-start justify-between gap-2 sm:top-3 sm:right-4 sm:left-4">
          <div className="flex items-center rounded-xl border-2 border-[#FCD34D] bg-gradient-to-b from-[#B91C1C] via-[#991B1B] to-[#7F1D1D] px-3 py-1.5 shadow-lg sm:px-5 sm:py-2">
            <span className="mr-2 text-xs sm:text-sm" aria-hidden="true"><GameIcon name="lantern" /></span>
            <h2 className="text-[11px] font-black tracking-wide text-[#FEF3C7] sm:text-sm md:text-base">
              BẢN ĐỒ KHÁM PHÁ TẾT - CHỢ TẾT
            </h2>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
            <div
              className={`flex items-center gap-1.5 rounded-full border-2 px-2.5 py-1 text-[10px] font-extrabold shadow-md sm:px-3.5 sm:py-1.5 sm:text-xs ${
                questDone
                  ? 'border-emerald-400 bg-emerald-50/95 text-emerald-900'
                  : 'border-[#F59E0B] bg-[#FFFBEB]/95 text-[#78350F]'
              }`}
            >
              <span>{questDone ? <GameIcon name="check" label="Hoàn thành" /> : <GameIcon name="journey" />}</span>
              <span>{questDone ? 'Đã xin Câu đối đỏ' : 'Nhiệm vụ: Xin chữ Câu đối đỏ'}</span>
            </div>

            <div className="flex items-center gap-1 rounded-full border-2 border-[#F59E0B] bg-[#FFFBEB]/95 px-2.5 py-1 text-[10px] font-black text-[#991B1B] shadow-md sm:px-3 sm:py-1.5 sm:text-xs">
              <span><GameIcon name="flame" /></span>
              <span>{warmth} Ấm áp</span>
            </div>

            <button
              onClick={onOpenMap}
              className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#FCD34D] bg-gradient-to-b from-[#DC2626] to-[#991B1B] text-sm text-white shadow-md transition hover:scale-105 sm:h-9 sm:w-9"
              title="Mở bản đồ"
            >
              <GameIcon name="map" label="Bản đồ" />
            </button>
            <button
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#FCD34D] bg-gradient-to-b from-[#DC2626] to-[#991B1B] text-sm font-black text-white shadow-md transition hover:scale-105 sm:h-9 sm:w-9"
              title="Quay lại"
            >
              <GameIcon name="back" label="Quay lại" />
            </button>
          </div>
        </div>

        {/* HOTSPOTS */}
        <button
          onClick={() => {
            setActiveHotspot('flowers');
            speakVietnamese('Đào Nhật Tân, quất Tứ Liên mới về chợ sáng nay! Cháu ghé chọn một cành nhé!', soundOn);
          }}
          className="absolute top-[46%] left-[15%] z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center transition hover:scale-110"
        >
          <span className={`flex h-10 w-10 items-center justify-center rounded-full border-2 shadow-lg ${flowerDone ? 'border-emerald-400 bg-emerald-50 text-emerald-700' : 'animate-bounce border-pink-400 bg-[#FFFBEB]'}`}>
            {flowerDone ? <GameIcon name="check" label="Hoàn thành" /> : <GameIcon name="peach" />}
          </span>
          <span className="mt-1 rounded-full bg-[#991B1B]/90 px-2 py-0.5 text-[10px] font-bold text-amber-100">
            Sạp hoa đào
          </span>
        </button>

        <button
          onClick={() => {
            setActiveHotspot('tohe');
            speakVietnamese('Bột gạo nếp dẻo thơm đủ sắc màu đây! Cháu thử nặn một chú tò he nhé!', soundOn);
          }}
          className="absolute top-[46%] right-[14%] z-10 flex translate-x-1/2 -translate-y-1/2 flex-col items-center transition hover:scale-110"
        >
          <span className={`flex h-10 w-10 items-center justify-center rounded-full border-2 shadow-lg ${toheDone ? 'border-emerald-400 bg-emerald-50 text-emerald-700' : 'animate-bounce border-amber-400 bg-[#FFFBEB]'}`}>
            {toheDone ? <GameIcon name="check" label="Hoàn thành" /> : <GameIcon name="tohe" />}
          </span>
          <span className="mt-1 rounded-full bg-[#92400E]/90 px-2 py-0.5 text-[10px] font-bold text-amber-100">
            Góc tò he
          </span>
        </button>

        {/* Calligraphy Choice Cards */}
        <div className="absolute top-[33%] left-1/2 z-20 flex -translate-x-1/2 gap-2 sm:gap-4">
          {CALLIGRAPHY_CHOICES.map((c) => {
            const picked = selectedWord === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => handlePickWord(c)}
                className={`flex w-24 flex-col items-center rounded-2xl border-[3px] bg-gradient-to-b from-[#DC2626] to-[#991B1B] p-2.5 text-center text-white shadow-xl transition hover:-translate-y-1 sm:w-32 sm:p-3 ${
                  picked ? 'border-[#4ADE80] ring-4 ring-amber-300/60' : 'border-[#FCD34D]'
                }`}
              >
                <span className="text-lg font-black tracking-widest text-[#FDE047] sm:text-2xl">
                  {c.char}
                </span>
                <span className="mt-1 text-[10px] font-bold text-amber-100 sm:text-xs">
                  {c.title}
                </span>
                <span className="mt-2 rounded-full bg-[#FCD34D] px-2.5 py-0.5 text-[10px] font-black text-[#7F1D1D]">
                  {picked ? <>ĐÃ XIN <GameIcon name="check" label="Hoàn thành" /></> : 'XIN CHỮ'}
                </span>
              </button>
            );
          })}
        </div>

        {/* BOTTOM DIALOGUE */}
        <div className="absolute right-2 bottom-2 left-2 z-30 mx-auto max-w-4xl sm:right-6 sm:bottom-3 sm:left-6">
          <div className="flex items-stretch">
            <div className="w-4 shrink-0 rounded-l-full border-2 border-[#FCD34D] bg-[#991B1B]" />
            <div className="flex flex-1 flex-col gap-2 border-y-[3px] border-[#D97706] bg-gradient-to-b from-[#FFFDF7] to-[#FEF3C7] px-4 py-3 shadow-2xl sm:flex-row sm:items-center sm:gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-[3px] border-[#D97706] bg-amber-100 text-2xl sm:h-14 sm:w-14">
                {activeHotspot === 'ongdo' ? <GameIcon name="brush" /> : activeHotspot === 'flowers' ? <GameIcon name="peach" /> : <GameIcon name="tohe" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-black text-[#991B1B] sm:text-sm">{dialogue.speaker}</p>
                <p className="mt-0.5 text-xs font-semibold text-[#451A03] sm:text-sm">{dialogue.text}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {activeHotspot === 'flowers' && (
                    <button
                      type="button"
                      onClick={handlePickFlower}
                      className="rounded-full bg-[#DC2626] px-3 py-1 text-xs font-extrabold text-white"
                    >
                      {flowerDone ? <><GameIcon name="check" /> Đã chọn hoa (+5 Ấm áp, +30 Xu)</> : <><GameIcon name="peach" /> Chọn cành đào &amp; quất</>}
                    </button>
                  )}
                  {activeHotspot === 'tohe' && (
                    <button
                      type="button"
                      onClick={handleMakeToHe}
                      className="rounded-full bg-[#D97706] px-3 py-1 text-xs font-extrabold text-white"
                    >
                      {toheDone ? <><GameIcon name="check" /> Đã nặn tò he (+5 Ấm áp, +2 <GameIcon name="energy" label="Năng lượng" />)</> : <><GameIcon name="tohe" /> Nặn tò he</>}
                    </button>
                  )}
                  {activeHotspot !== 'ongdo' && (
                    <button
                      type="button"
                      onClick={() => setActiveHotspot('ongdo')}
                      className="rounded-full border border-[#D97706] bg-white px-3 py-1 text-xs font-bold text-[#78350F]"
                    >
                      Quay lại gặp Ông Đồ
                    </button>
                  )}
                </div>
              </div>
            </div>
            <div className="w-4 shrink-0 rounded-r-full border-2 border-[#FCD34D] bg-[#991B1B]" />
          </div>
        </div>
      </div>
    </div>
  );
}
