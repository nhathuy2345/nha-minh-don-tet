'use client';

import { GameIcon } from '@/components/game/TetIcons';
import { useEffect, useState } from 'react';
import { playGameSound, speakVietnamese, stopVietnameseSpeech } from '@/lib/game-audio';

interface ImperialExploreSceneProps {
  warmth: number;
  soundOn: boolean;
  isCungDinhExplored: boolean;
  onCompleteCungDinhQuest: (warmthBonus: number) => void;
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

const RITUAL_BEATS = [
  { id: 'chieng-1', icon: 'gong' as const, label: 'Chiêng đồng', soundWord: 'Boong!', stepDesc: 'Khai chiêng vang vọng sân Đại Triều' },
  { id: 'trong', icon: 'drum' as const, label: 'Trống cái', soundWord: 'Tùng!', stepDesc: 'Trống lễ rền vang đón khí xuân' },
  { id: 'senh', icon: 'senh' as const, label: 'Sênh tiền', soundWord: 'Cách!', stepDesc: 'Nhịp sênh Nhã nhạc hòa điệu cung đình' },
  { id: 'chieng-2', icon: 'bamboo' as const, label: 'Dựng Nêu', soundWord: 'Chúc xuân thái hòa!', stepDesc: 'Kéo phướn đỏ, hoàn thành Lễ Dựng Nêu' },
];

export default function ImperialExploreScene({
  warmth,
  soundOn,
  isCungDinhExplored,
  onCompleteCungDinhQuest,
  bonusClaims,
  onBonusActivity,
  onOpenMap,
  onClose,
}: ImperialExploreSceneProps) {
  const [beatIndex, setBeatIndex] = useState(isCungDinhExplored ? 4 : 0);
  const [activeBeatPulse, setActiveBeatPulse] = useState<number | null>(null);
  const teaDone = bonusClaims.includes('Ẩm thực Cung Đình Huế');
  const lanternDone = bonusClaims.includes('Thắp đèn lồng Cung Đình Huế');
  const [speakerText, setSpeakerText] = useState(
    isCungDinhExplored
      ? 'Hoàng Thành Huế rực rỡ sắc xuân! Bạn có thể gõ lại nhạc cụ Nhã nhạc hoặc thưởng thức trà sen và ngắm đèn lồng cung đình.'
      : 'Chào mừng đến Hoàng Thành Huế! Hãy gõ đủ 4 nhịp Nhã nhạc theo thứ tự để cử hành Lễ Dựng Nêu đón Tết!'
  );

  useEffect(() => {
    speakVietnamese(
      isCungDinhExplored
        ? 'Hoàng Thành Huế rực rỡ sắc xuân! Bạn có thể thưởng thức trà sen và ngắm đèn lồng cung đình.'
        : 'Chào mừng đến Hoàng Thành Huế! Hãy gõ đủ 4 nhịp Nhã nhạc để cử hành Lễ Dựng Nêu đón Tết!',
      soundOn
    );
    return () => stopVietnameseSpeech();
  }, [soundOn, isCungDinhExplored]);

  const questDone = isCungDinhExplored || beatIndex >= 4;

  const triggerBeatPulse = (idx: number) => {
    setActiveBeatPulse(idx);
    window.setTimeout(() => setActiveBeatPulse((prev) => (prev === idx ? null : prev)), 450);
  };

  const handleBeat = (idx: number) => {
    triggerBeatPulse(idx);

    if (questDone) {
      playGameSound('tap', soundOn);
      const beat = RITUAL_BEATS[idx];
      const msg = `${beat.label}: "${beat.soundWord}" — ${beat.stepDesc}.`;
      setSpeakerText(msg);
      speakVietnamese(beat.soundWord, soundOn);
      return;
    }

    if (idx !== beatIndex || beatIndex >= 4) return;
    const next = beatIndex + 1;
    setBeatIndex(next);
    playGameSound(next === 4 ? 'level-up' : 'tap', soundOn);

    if (next === 4) {
      const msg = 'Lễ Dựng Nêu hoàn thành viên mãn! Nhận Ấn phẩm Hoàng thành và 25 Ấm áp!';
      setSpeakerText(msg);
      speakVietnamese(msg, soundOn);
      onCompleteCungDinhQuest(25);
    } else {
      speakVietnamese(RITUAL_BEATS[idx].soundWord, soundOn);
      setSpeakerText(`Tuyệt lắm! Nhịp ${next}/4 — ${RITUAL_BEATS[idx].stepDesc}: ${RITUAL_BEATS[idx].soundWord}`);
    }
  };

  const handleRoyalSweets = () => {
    if (teaDone) {
      playGameSound('tap', soundOn);
      const msg = 'Mè xửng dẻo thơm cùng trà sen Tịnh Tâm cung đình rất thanh tao!';
      setSpeakerText(msg);
      speakVietnamese(msg, soundOn);
      return;
    }
    playGameSound('reward', soundOn);
    const msg = 'Thưởng thức trà sen & mè xửng tiến vua (+6 Ấm áp, +40 Xu)!';
    setSpeakerText(msg);
    speakVietnamese(msg, soundOn);
    onBonusActivity({
      warmth: 6,
      coins: 40,
      toast: msg,
      journalTitle: 'Ẩm thực Cung Đình Huế',
      journalDetail: 'Thưởng thức trà sen Hoàng thành cùng mè xửng và bánh in ngày Tết.',
    });
  };

  const handleRoyalLanterns = () => {
    if (lanternDone) {
      playGameSound('tap', soundOn);
      const msg = 'Ánh đèn lồng lục giác son vàng lung linh soi sáng thềm rồng Điện Thái Hòa!';
      setSpeakerText(msg);
      speakVietnamese(msg, soundOn);
      return;
    }
    playGameSound('reward', soundOn);
    const msg = 'Thắp sáng đèn lồng cung đình Huế (+5 Ấm áp, +2 Năng lượng)!';
    setSpeakerText(msg);
    speakVietnamese(msg, soundOn);
    onBonusActivity({
      warmth: 5,
      energy: 2,
      toast: msg,
      journalTitle: 'Thắp đèn lồng Cung Đình Huế',
      journalDetail: 'Chiêm ngưỡng và thắp sáng hàng đèn lồng cung đình rực rỡ trước Điện Thái Hòa.',
    });
  };

  const neuProgress = questDone ? 4 : beatIndex;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#180A0F]/95 p-2 sm:p-4">
      <div className="relative h-full w-full max-w-[1440px] overflow-hidden rounded-2xl border border-amber-200/70 bg-[#FDF6E7] shadow-[0_24px_100px_-20px_rgba(0,0,0,0.8)] sm:aspect-video sm:h-auto sm:rounded-3xl sm:border-4 sm:border-[#D97706]">
        {/* Illustrated SVG Cung Đình Huế (Hoàng Thành - Điện Thái Hòa) Backdrop */}
        <svg viewBox="0 0 1280 720" className="h-full w-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="impSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#17123B" />
              <stop offset="38%" stopColor="#4C1D3D" />
              <stop offset="72%" stopColor="#9A3412" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
            <radialGradient id="impMoonGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.95" />
              <stop offset="40%" stopColor="#FCD34D" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="neuAura" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FDE047" stopOpacity="0.7" />
              <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="impRoofGold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="50%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#92400E" />
            </linearGradient>
            <linearGradient id="impWallRed" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7F1D1D" />
              <stop offset="100%" stopColor="#450A0A" />
            </linearGradient>
            <linearGradient id="impCourtyard" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C9A87C" />
              <stop offset="55%" stopColor="#E7CFA8" />
              <stop offset="100%" stopColor="#A67C52" />
            </linearGradient>
            <linearGradient id="impPillar" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#7F1D1D" />
              <stop offset="35%" stopColor="#DC2626" />
              <stop offset="70%" stopColor="#991B1B" />
              <stop offset="100%" stopColor="#450A0A" />
            </linearGradient>
            <linearGradient id="impGoldTrim" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>

          {/* Sky */}
          <rect width="1280" height="720" fill="url(#impSky)" />

          {/* Twinkling Stars */}
          {[
            [110, 75, 2], [230, 55, 1.5], [340, 110, 1.8], [480, 62, 1.6],
            [790, 58, 2], [930, 95, 1.5], [1080, 66, 2.2], [1190, 115, 1.6],
          ].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill="#FEF3C7" opacity="0.8" />
          ))}

          {/* Moon / Royal Sun Halo */}
          <circle cx="1030" cy="145" r="105" fill="url(#impMoonGlow)" />
          <circle cx="1030" cy="145" r="34" fill="#FEF3C7" opacity="0.92" />

          {/* Distant Ngự Bình Mountain & Clouds */}
          <path d="M0 365 Q160 295 330 355 T680 340 T1020 350 T1280 330 L1280 460 L0 460 Z" fill="#2E1032" opacity="0.65" />
          <path d="M0 390 Q210 340 430 385 T880 375 T1280 395 L1280 470 L0 470 Z" fill="#431426" opacity="0.7" />
          {/* Decorative Imperial Clouds */}
          <g fill="#FDE68A" opacity="0.18">
            <path d="M85 155 Q115 130 155 148 Q185 135 215 155 Q235 162 215 174 L95 174 Q72 168 85 155Z" />
            <path d="M860 125 Q895 102 935 120 Q965 108 995 125 Q1015 134 992 145 L872 145 Q845 138 860 125Z" />
          </g>

          {/* Outer Citadel Wall (Tử Cấm Thành) */}
          <rect x="0" y="375" width="1280" height="80" fill="#5C1919" />
          <rect x="0" y="370" width="1280" height="8" fill="#D97706" />
          {/* Wall battlements */}
          {Array.from({ length: 32 }).map((_, i) => (
            <rect key={i} x={i * 42 + 6} y="356" width="24" height="16" rx="2" fill="#7F1D1D" stroke="#B45309" strokeWidth="1.5" />
          ))}

          {/* Side Pavilions (Tả Vu & Hữu Vu) */}
          <g>
            {/* Left Pavilion */}
            <path d="M35 330 Q140 275 255 330 L238 342 L52 342 Z" fill="url(#impRoofGold)" stroke="#78350F" strokeWidth="2.5" />
            <rect x="65" y="342" width="160" height="115" fill="#5C1414" stroke="#B45309" strokeWidth="2" />
            <rect x="85" y="342" width="14" height="115" fill="#B91C1C" />
            <rect x="191" y="342" width="14" height="115" fill="#B91C1C" />
            {/* Right Pavilion */}
            <path d="M1025 330 Q1140 275 1245 330 L1228 342 L1042 342 Z" fill="url(#impRoofGold)" stroke="#78350F" strokeWidth="2.5" />
            <rect x="1055" y="342" width="160" height="115" fill="#5C1414" stroke="#B45309" strokeWidth="2" />
            <rect x="1075" y="342" width="14" height="115" fill="#B91C1C" />
            <rect x="1181" y="342" width="14" height="115" fill="#B91C1C" />
          </g>

          {/* MAIN PALACE: ĐIỆN THÁI HÒA (Two-tiered Hoàng Lưu Ly Roof) */}
          <g>
            {/* Palace Base Terrace */}
            <rect x="210" y="425" width="860" height="32" rx="3" fill="#D6D3D1" stroke="#78716C" strokeWidth="2" />
            <rect x="235" y="405" width="810" height="22" rx="2" fill="#E7E5E4" stroke="#A8A29E" strokeWidth="2" />

            {/* Palace Body */}
            <rect x="275" y="255" width="730" height="152" fill="url(#impWallRed)" stroke="#D97706" strokeWidth="3" />

            {/* Ornate Golden Lattice Doors (Cửa Bức Bàn) */}
            {[365, 465, 590, 715, 815].map((dx, i) => (
              <g key={dx}>
                <rect x={dx} y="285" width={i === 2 ? 100 : 72} height="120" rx="2" fill="#450A0A" stroke="#F59E0B" strokeWidth="2.5" />
                <rect x={dx + 8} y="295" width={i === 2 ? 84 : 56} height="55" fill="#991B1B" stroke="#FCD34D" strokeWidth="1.5" opacity="0.85" />
                <line x1={dx + (i === 2 ? 50 : 36)} y1="285" x2={dx + (i === 2 ? 50 : 36)} y2="405" stroke="#F59E0B" strokeWidth="2" />
              </g>
            ))}

            {/* Red & Gold Lacquered Pillars (Cột son thếp vàng) */}
            {[295, 442, 566, 714, 838, 965].map((px) => (
              <g key={px}>
                <rect x={px} y="250" width="22" height="156" fill="url(#impPillar)" stroke="#F59E0B" strokeWidth="1.5" />
                {/* Dragon gold band */}
                <rect x={px - 1} y="275" width="24" height="8" fill="url(#impGoldTrim)" />
                <rect x={px - 1} y="370" width="24" height="8" fill="url(#impGoldTrim)" />
                {/* Stone plinth */}
                <rect x={px - 4} y="398" width="30" height="10" rx="2" fill="#D6D3D1" stroke="#57534E" strokeWidth="1.5" />
              </g>
            ))}

            {/* Lower Roof Tier (Tầng mái dưới - Đao cong) */}
            <path
              d="M175 268 Q225 262 270 218 L1010 218 Q1055 262 1105 268 L1078 278 Q1030 274 998 260 L282 260 Q250 274 202 278 Z"
              fill="url(#impRoofGold)"
              stroke="#78350F"
              strokeWidth="3"
            />
            {/* Roof tile ribs lower */}
            {Array.from({ length: 24 }).map((_, i) => (
              <line key={i} x1={275 + i * 31} y1="220" x2={265 + i * 32} y2="260" stroke="#92400E" strokeWidth="1.5" opacity="0.55" />
            ))}

            {/* Upper Hall (Cổ lầu) */}
            <rect x="355" y="172" width="570" height="46" fill="#7F1D1D" stroke="#F59E0B" strokeWidth="2.5" />
            {/* Royal Plaque (Hoành phi: Điện Thái Hòa) */}
            <rect x="550" y="178" width="180" height="32" rx="4" fill="#450A0A" stroke="#FDE047" strokeWidth="2.5" />
            <text x="640" y="199" textAnchor="middle" fill="#FDE047" fontSize="14" fontWeight="900" letterSpacing="2">
              ĐIỆN THÁI HÒA
            </text>

            {/* Upper Roof Tier (Tầng mái trên - Hoàng Lưu Ly) */}
            <path
              d="M270 184 Q320 176 365 112 L915 112 Q960 176 1010 184 L982 194 Q935 188 905 174 L375 174 Q345 188 298 194 Z"
              fill="url(#impRoofGold)"
              stroke="#78350F"
              strokeWidth="3"
            />
            {/* Roof Ridge & Lưỡng Long Chầu Nguyệt */}
            <rect x="360" y="106" width="560" height="10" rx="4" fill="#B45309" stroke="#FDE047" strokeWidth="2" />
            {/* Sun Pearl */}
            <circle cx="640" cy="94" r="14" fill="#DC2626" stroke="#FDE047" strokeWidth="3" />
            <circle cx="640" cy="94" r="6" fill="#FEF08A" />
            {/* Twin Dragon Silhouettes */}
            <path d="M560 106 Q585 82 618 94 Q600 102 582 106 Z" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1.5" />
            <path d="M720 106 Q695 82 662 94 Q680 102 698 106 Z" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1.5" />
            {/* Curved Dragon Eaves */}
            <path d="M270 184 Q248 172 254 155 Q264 166 280 172" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
            <path d="M1010 184 Q1032 172 1026 155 Q1016 166 1000 172" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
          </g>

          {/* Hanging Royal Lanterns under Palace Eaves */}
          {[335, 420, 860, 945].map((lx, idx) => (
            <g key={lx}>
              <line x1={lx} y1="262" x2={lx} y2="288" stroke="#FCD34D" strokeWidth="2" />
              {lanternDone && (
                <circle cx={lx} cy="306" r="28" fill="#FDE047" opacity="0.25" />
              )}
              <ellipse cx={lx} cy="304" rx="14" ry="18" fill={lanternDone ? '#EF4444' : '#B91C1C'} stroke="#FCD34D" strokeWidth="2" />
              <line x1={lx - 13} y1="304" x2={lx + 13} y2="304" stroke="#FCD34D" strokeWidth="1.2" />
              <line x1={lx} y1="322" x2={lx} y2="338" stroke="#F59E0B" strokeWidth="2.5" />
              <circle cx={lx} cy="304" r="4" fill={lanternDone ? '#FEF08A' : '#FCA5A5'} opacity={idx % 2 === 0 ? 0.95 : 0.85} />
            </g>
          ))}

          {/* Courtyard Floor (Sân Đại Triều Nghi) */}
          <rect y="455" width="1280" height="265" fill="url(#impCourtyard)" />
          {/* Perspective Stone Tiles */}
          <g stroke="#9C7A54" strokeWidth="1.5" opacity="0.45">
            <line x1="0" y1="495" x2="1280" y2="495" />
            <line x1="0" y1="545" x2="1280" y2="545" />
            <line x1="0" y1="605" x2="1280" y2="605" />
            <line x1="640" y1="455" x2="640" y2="720" />
            <line x1="480" y1="455" x2="320" y2="720" />
            <line x1="800" y1="455" x2="960" y2="720" />
            <line x1="340" y1="455" x2="80" y2="720" />
            <line x1="940" y1="455" x2="1200" y2="720" />
          </g>

          {/* Imperial Carpet / Dragon Steps (Thềm Rồng) */}
          <path d="M565 405 L715 405 L760 475 L520 475 Z" fill="#991B1B" stroke="#FCD34D" strokeWidth="3" />
          <path d="M585 405 L695 405 L728 475 L552 475 Z" fill="#DC2626" opacity="0.85" />
          {/* Stone Dragon Balustrades */}
          <path d="M555 405 L510 475 L528 475 L568 405 Z" fill="#E7E5E4" stroke="#78716C" strokeWidth="2" />
          <path d="M725 405 L770 475 L752 475 L712 405 Z" fill="#E7E5E4" stroke="#78716C" strokeWidth="2" />

          {/* Imperial Bronze Cauldrons (Cửu Đỉnh / Vạc đồng) */}
          {[430, 850].map((cx) => (
            <g key={cx}>
              <ellipse cx={cx} cy="482" rx="22" ry="6" fill="#451A03" opacity="0.35" />
              <path d={`M${cx - 18} 455 Q${cx - 22} 480 ${cx} 480 Q${cx + 22} 480 ${cx + 18} 455 Z`} fill="#78350F" stroke="#F59E0B" strokeWidth="2" />
              <ellipse cx={cx} cy="455" rx="18" ry="5" fill="#92400E" stroke="#FCD34D" strokeWidth="1.5" />
              <circle cx={cx - 20} cy="462" r="4" fill="#D97706" />
              <circle cx={cx + 20} cy="462" r="4" fill="#D97706" />
            </g>
          ))}

          {/* Blooming Royal Apricot (Hoa Mai Hoàng Thành) on Left & Right */}
          <g>
            <path d="M125 565 Q138 495 110 445 M132 515 Q165 485 182 465 M122 485 Q88 465 72 440" stroke="#5C2D16" strokeWidth="9" strokeLinecap="round" fill="none" />
            <path d="M110 565 L145 565 L152 595 L103 595 Z" fill="#1E3A8A" stroke="#FCD34D" strokeWidth="2.5" />
            {[
              [80, 442, 18], [112, 432, 22], [148, 452, 20], [178, 466, 17], [96, 472, 16], [136, 480, 15],
            ].map(([fx, fy, fr], i) => (
              <circle key={i} cx={fx} cy={fy} r={fr} fill={i % 2 === 0 ? '#FACC15' : '#FDE047'} opacity="0.92" />
            ))}
          </g>

          {/* Royal Tea Table on Right */}
          <g>
            <ellipse cx="1115" cy="545" rx="68" ry="20" fill="#78350F" stroke="#F59E0B" strokeWidth="2.5" />
            <rect x="1103" y="545" width="24" height="45" fill="#5C2D16" />
            <ellipse cx="1115" cy="590" rx="34" ry="9" fill="#451A03" />
            {/* Tea pot & plate */}
            <circle cx="1095" cy="536" r="10" fill="#FEF3C7" stroke="#B45309" strokeWidth="2" />
            <ellipse cx="1132" cy="540" rx="16" ry="7" fill="#FFFBEB" stroke="#D97706" strokeWidth="2" />
            <circle cx="1128" cy="538" r="3" fill="#F59E0B" />
            <circle cx="1136" cy="539" r="3" fill="#D97706" />
          </g>

          {/* CEREMONIAL CÂY NÊU HOÀNG THÀNH IN CENTER */}
          <g>
            {/* Stone base */}
            <ellipse cx="640" cy="492" rx="30" ry="9" fill="#57534E" opacity="0.4" />
            <rect x="622" y="472" width="36" height="18" rx="4" fill="#991B1B" stroke="#FCD34D" strokeWidth="2" />

            {/* Aura when complete */}
            {neuProgress >= 4 && (
              <circle cx="640" cy="215" r="120" fill="url(#neuAura)" />
            )}

            {/* Bamboo Pole */}
            <line
              x1="640"
              y1="476"
              x2="640"
              y2={neuProgress >= 1 ? 120 : 250}
              stroke="#65A30D"
              strokeWidth="11"
              strokeLinecap="round"
            />
            {/* Bamboo Joints */}
            {[430, 380, 330, 280, 230, 180].map((jy) => (
              (neuProgress >= 1 || jy >= 260) && (
                <line key={jy} x1="634" y1={jy} x2="646" y2={jy} stroke="#365314" strokeWidth="2.5" />
              )
            ))}

            {/* Step 1+: Top Bamboo Leaves */}
            {neuProgress >= 1 && (
              <g fill="#4D7C0F" stroke="#365314" strokeWidth="1.5">
                <path d="M640 124 Q612 104 595 118 Q616 128 640 128 Z" />
                <path d="M640 124 Q668 104 685 118 Q664 128 640 128 Z" />
                <path d="M640 120 Q636 90 648 82 Q652 104 640 120 Z" />
              </g>
            )}

            {/* Step 2+: Golden Ring & Khánh / Lantern */}
            {neuProgress >= 2 && (
              <g>
                <line x1="608" y1="148" x2="672" y2="148" stroke="#FCD34D" strokeWidth="3.5" strokeLinecap="round" />
                <circle cx="612" cy="166" r="10" fill="#DC2626" stroke="#FCD34D" strokeWidth="2" />
                <path d="M660 156 L676 156 L672 174 L664 174 Z" fill="#FDE047" stroke="#B45309" strokeWidth="2" />
              </g>
            )}

            {/* Step 3+: Red Imperial Banner (Phướn Đỏ) */}
            {neuProgress >= 3 && (
              <g>
                <rect x="647" y="160" width="42" height="106" rx="6" fill="#DC2626" stroke="#FCD34D" strokeWidth="3" />
                <text x="668" y="205" textAnchor="middle" fill="#FEF08A" fontSize="16" fontWeight="900">
                  XUÂN
                </text>
                <text x="668" y="232" textAnchor="middle" fill="#FEF08A" fontSize="14" fontWeight="900">
                  THỌ
                </text>
                <path d="M652 266 L668 282 L684 266" fill="#F59E0B" />
              </g>
            )}

            {/* Step 4: Full Radiant Crown & Sparkles */}
            {neuProgress >= 4 && (
              <g>
                <circle cx="640" cy="118" r="13" fill="#FDE047" stroke="#FEF9C3" strokeWidth="3" />
                <circle cx="592" cy="132" r="4" fill="#FEF08A" />
                <circle cx="692" cy="138" r="4.5" fill="#FEF08A" />
                <circle cx="612" cy="220" r="3.5" fill="#FDE047" />
              </g>
            )}
          </g>

          {/* Falling Golden Apricot Petals */}
          {[
            [210, 210], [320, 340], [490, 150], [770, 165], [960, 290], [1140, 220],
          ].map(([px, py], i) => (
            <ellipse
              key={i}
              cx={px}
              cy={py}
              rx="4.5"
              ry="2.5"
              transform={`rotate(${i * 35} ${px} ${py})`}
              fill="#FDE047"
              opacity="0.75"
            />
          ))}
        </svg>

        {/* TOP BAR */}
        <div className="absolute top-2 right-2 left-2 z-20 flex flex-wrap items-start justify-between gap-2 sm:top-4 sm:right-5 sm:left-5">
          <div className="flex items-center rounded-2xl border border-amber-200/80 bg-gradient-to-b from-[#991B1B]/95 to-[#651313]/95 px-3 py-2 shadow-lg shadow-black/25 backdrop-blur-md sm:px-5 sm:py-2.5">
            <span className="mr-2 text-xs sm:text-sm"><GameIcon name="temple" /></span>
            <h2 className="text-[11px] font-black tracking-wide text-[#FEF3C7] sm:text-sm md:text-base">
              BẢN ĐỒ KHÁM PHÁ TẾT - CUNG ĐÌNH HUẾ
            </h2>
          </div>

          <div className="flex max-w-full flex-wrap items-center justify-end gap-1.5 sm:gap-2">
            <div className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-extrabold shadow-lg backdrop-blur-md sm:px-4 sm:py-2 sm:text-xs ${questDone ? 'border-emerald-300/90 bg-emerald-50/95 text-emerald-900' : 'border-amber-300/90 bg-[#FFFBEB]/95 text-[#78350F]'}`}>
              <span>{questDone ? <GameIcon name="check" label="Hoàn thành" /> : <GameIcon name="journey" />}</span>
              <span>{questDone ? 'Đã nhận Ấn phẩm Hoàng thành' : `Lễ Dựng Nêu (${neuProgress}/4 nhịp)`}</span>
            </div>
            <div className="flex items-center gap-1 rounded-full border border-amber-300/90 bg-[#FFFBEB]/95 px-3 py-1.5 text-[10px] font-black text-[#991B1B] shadow-lg backdrop-blur-md sm:px-4 sm:py-2 sm:text-xs">
              <span><GameIcon name="flame" /></span>
              <span>{warmth} Ấm áp</span>
            </div>
            <button
              type="button"
              onClick={onOpenMap}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-amber-200 bg-[#991B1B]/95 text-sm text-white shadow-lg transition hover:scale-105 hover:bg-[#7F1D1D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 sm:h-10 sm:w-10"
            >
              <GameIcon name="map" label="Bản đồ" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-amber-200 bg-[#991B1B]/95 text-sm font-black text-white shadow-lg transition hover:scale-105 hover:bg-[#7F1D1D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 sm:h-10 sm:w-10"
            >
              <GameIcon name="back" label="Quay lại" />
            </button>
          </div>
        </div>

        {/* BONUS HOTSPOT 1: Royal Lanterns (Left) */}
        <button
          type="button"
          onClick={handleRoyalLanterns}
          className="absolute top-[43%] left-[5%] z-20 flex flex-col items-center transition hover:scale-105 sm:top-[44%] sm:left-[10%]"
        >
          <span className={`flex h-11 w-11 items-center justify-center rounded-full border-2 shadow-xl ring-4 ring-amber-100/20 transition sm:h-13 sm:w-13 ${lanternDone ? 'border-emerald-400 bg-emerald-50' : 'animate-pulse border-[#FCD34D] bg-[#FFFBEB]'}`}>
            {lanternDone ? <GameIcon name="check" label="Hoàn thành" /> : <GameIcon name="lantern" />}
          </span>
          <span className="mt-1 whitespace-nowrap rounded-full border border-amber-200/50 bg-[#451A03]/85 px-2.5 py-1 text-[10px] font-bold text-amber-100 shadow-lg backdrop-blur-sm">
            Đèn lồng Hoàng Thành
          </span>
        </button>

        {/* BONUS HOTSPOT 2: Royal Sweets & Tea (Right) */}
        <button
          type="button"
          onClick={handleRoyalSweets}
          className="absolute top-[52%] right-[5%] z-20 flex flex-col items-center transition hover:scale-105 sm:top-[56%] sm:right-[9%]"
        >
          <span className={`flex h-11 w-11 items-center justify-center rounded-full border-2 shadow-xl ring-4 ring-amber-100/20 transition sm:h-13 sm:w-13 ${teaDone ? 'border-emerald-400 bg-emerald-50' : 'animate-bounce border-[#FCD34D] bg-[#FFFBEB]'}`}>
            {teaDone ? <GameIcon name="check" label="Hoàn thành" /> : <GameIcon name="tea" />}
          </span>
          <span className="mt-1 whitespace-nowrap rounded-full border border-amber-200/50 bg-[#451A03]/85 px-2.5 py-1 text-[10px] font-bold text-amber-100 shadow-lg backdrop-blur-sm">
            Trà sen & Mè xửng
          </span>
        </button>

        {/* RHYTHM RITUAL BUTTONS (Nhã Nhạc Cung Đình) */}
        <div className="absolute top-[60%] left-1/2 z-20 flex max-w-[calc(100%-1.5rem)] -translate-x-1/2 flex-wrap justify-center gap-2 rounded-3xl border border-amber-200/75 bg-[#3B1010]/70 p-2 shadow-2xl shadow-black/35 backdrop-blur-md sm:top-[61%] sm:max-w-none sm:gap-3 sm:p-3">
          {RITUAL_BEATS.map((b, idx) => {
            const done = idx < neuProgress;
            const current = idx === neuProgress && !questDone;
            const isPulsing = activeBeatPulse === idx;
            return (
              <button
                key={b.id}
                type="button"
                disabled={!questDone && !current}
                onClick={() => handleBeat(idx)}
                className={`flex min-w-[4.7rem] flex-col items-center rounded-2xl border px-3 py-2 text-xs font-extrabold shadow-lg transition duration-200 sm:min-w-[6.4rem] sm:px-4 sm:py-2.5 ${
                  isPulsing ? 'scale-95' : ''
                } ${
                  done
                    ? 'border-emerald-300 bg-emerald-50/95 text-emerald-900 hover:scale-105'
                    : current
                      ? 'animate-pulse border-[#FCD34D] bg-gradient-to-b from-[#DC2626] to-[#991B1B] text-white ring-4 ring-amber-300/60 hover:scale-105'
                      : 'cursor-not-allowed border-amber-300/40 bg-amber-50/75 text-amber-950/55'
                }`}
              >
                <span className="flex items-center gap-1"><GameIcon name={b.icon} /> {b.label}</span>
                <span className="mt-1 text-[10px]">
                  {done ? (
                    <span className="inline-flex items-center gap-0.5">
                      <GameIcon name="check" label="Hoàn thành" /> {questDone ? 'Nghe lại' : 'Xong'}
                    </span>
                  ) : current ? (
                    'Chạm nhịp!'
                  ) : (
                    `Nhịp ${idx + 1}`
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* BOTTOM DIALOGUE */}
        <div className="absolute right-3 bottom-3 left-3 z-30 mx-auto max-w-4xl sm:right-6 sm:bottom-5 sm:left-6">
          <div className="flex items-stretch rounded-2xl border-2 border-[#D97706] bg-gradient-to-br from-[#FFFDF7] to-[#FEF3C7] shadow-[0_16px_40px_-12px_rgba(0,0,0,0.65)]">
            <div className="w-2 shrink-0 rounded-l-2xl bg-gradient-to-b from-[#FCD34D] to-[#991B1B] sm:w-3" />
            <div className="flex flex-1 items-center gap-3 px-3 py-2.5 sm:gap-4 sm:px-5 sm:py-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#D97706] bg-amber-100 text-xl shadow-inner sm:h-14 sm:w-14 sm:border-[3px] sm:text-2xl">
                <GameIcon name="lute" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-black uppercase tracking-wide text-[#991B1B] sm:text-sm">
                  Nhạc Công Cung Đình
                </p>
                <p className="mt-0.5 text-[11px] font-semibold leading-relaxed text-[#451A03] sm:text-sm">
                  {speakerText}
                </p>
              </div>
            </div>
            <div className="w-2 shrink-0 rounded-r-2xl bg-gradient-to-b from-[#FCD34D] to-[#991B1B] sm:w-3" />
          </div>
        </div>
      </div>
    </div>
  );
}
