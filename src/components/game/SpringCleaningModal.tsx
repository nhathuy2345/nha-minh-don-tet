'use client';

import { GameIcon } from '@/components/game/TetIcons';
import { useCallback, useEffect, useRef, useState } from 'react';
import { playGameSound, speakVietnamese, stopVietnameseSpeech } from '@/lib/game-audio';

export type CleaningPhase = 'idle' | 'sweeping' | 'wiping' | 'sparkling' | 'done';

interface DustParticle {
  id: number;
  x: number;
  y: number;
  size: number;
  dx: number;
  dy: number;
  color: string;
}

interface ShimmerTrail {
  id: number;
  x: number;
  y: number;
}

interface SparkleStar {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
  color: string;
}

interface SpringCleaningModalProps {
  isOpen: boolean;
  soundOn: boolean;
  rewardWarmth?: number;
  rewardCoins?: number;
  rewardXp?: number;
  onComplete: () => void;
  onClose: () => void;
}

const SWEEP_DURATION_MS = 15_000;
const WIPE_DURATION_MS = 10_000;
const TOTAL_DURATION_MS = SWEEP_DURATION_MS + WIPE_DURATION_MS; // 25s
const SPARKLE_DURATION_MS = 2_400;

const WIPE_STATUS_TEXTS = [
  'Đang lau bàn trà...',
  'Đang lau khung cửa sổ...',
  'Đang đánh bóng câu đối đỏ...',
  'Đang lau sáng nền gạch...',
  'Sắp sạch bong kin kít rồi!',
];

function VietnameseBroomSvg() {
  return (
    <svg viewBox="0 0 96 120" className="h-24 w-20 drop-shadow-xl sm:h-28 sm:w-24" aria-hidden="true">
      {/* Bamboo/Reed Handle */}
      <rect x="44" y="6" width="8" height="58" rx="4" fill="#B45309" stroke="#78350F" strokeWidth="2" />
      {/* Red Woven Binding */}
      <rect x="38" y="56" width="20" height="12" rx="3" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2" />
      <path d="M40 60H56M40 64H56" stroke="#FCD34D" strokeWidth="1.5" />
      {/* Straw/Đót Bristles */}
      <path
        d="M36 68L18 112C32 116 64 116 78 112L60 68Z"
        fill="#EAB308"
        stroke="#A16207"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M42 70L30 113M48 70V114M54 70L66 113"
        stroke="#CA8A04"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function WipingClothSvg() {
  return (
    <svg viewBox="0 0 110 90" className="h-20 w-24 drop-shadow-xl sm:h-24 sm:w-28" aria-hidden="true">
      {/* Folded Cloth */}
      <path
        d="M18 30C22 18 52 14 78 20C92 24 96 48 84 62C66 76 28 74 18 58C12 48 14 38 18 30Z"
        fill="#38BDF8"
        stroke="#0284C7"
        strokeWidth="2.5"
      />
      <path
        d="M28 32C44 26 66 28 78 36C74 48 52 56 32 52C26 46 24 38 28 32Z"
        fill="#BAE6FD"
        fillOpacity="0.65"
      />
      {/* Soap Bubbles */}
      <circle cx="22" cy="20" r="6" fill="#E0F2FE" stroke="#7DD3FC" strokeWidth="1.5" />
      <circle cx="88" cy="24" r="8" fill="#E0F2FE" stroke="#7DD3FC" strokeWidth="1.5" />
      <circle cx="92" cy="58" r="5" fill="#FFFBEB" stroke="#FDE047" strokeWidth="1.5" />
    </svg>
  );
}

export default function SpringCleaningModal({
  isOpen,
  soundOn,
  rewardWarmth = 15,
  rewardCoins = 180,
  rewardXp = 45,
  onComplete,
  onClose,
}: SpringCleaningModalProps) {
  const [phase, setPhase] = useState<CleaningPhase>('idle');
  const [secondsLeft, setSecondsLeft] = useState(25);
  const [progressPct, setProgressPct] = useState(0);
  const [toolPos, setToolPos] = useState({ x: 15, y: 20, angle: 0 });
  const [dustParticles, setDustParticles] = useState<DustParticle[]>([]);
  const [shimmerTrails, setShimmerTrails] = useState<ShimmerTrail[]>([]);
  const [sparkles, setSparkles] = useState<SparkleStar[]>([]);
  const [wipeStatusIdx, setWipeStatusIdx] = useState(0);

  const particleIdRef = useRef(0);
  const lastEmitRef = useRef(0);
  const phaseRef = useRef<CleaningPhase>('idle');
  phaseRef.current = phase;

  const triggerSparkleToDone = useCallback((timers: number[]) => {
    setPhase('sparkling');
    setProgressPct(100);
    setSecondsLeft(0);
    playGameSound('level-up', soundOn);
    speakVietnamese('Nhà cửa sạch bóng, sẵn sàng đón Tết!', soundOn);

    const generatedSparkles: SparkleStar[] = Array.from({ length: 22 }, (_, i) => ({
      id: i,
      x: 8 + Math.random() * 84,
      y: 14 + Math.random() * 72,
      size: 16 + Math.random() * 18,
      delay: Math.random() * 0.9,
      color: i % 2 === 0 ? '#FFD700' : '#FFFFFF',
    }));
    setSparkles(generatedSparkles);

    const doneTimer = window.setTimeout(() => {
      setPhase('done');
    }, SPARKLE_DURATION_MS);
    timers.push(doneTimer);
  }, [soundOn]);

  useEffect(() => {
    if (!isOpen) {
      setPhase('idle');
      setDustParticles([]);
      setShimmerTrails([]);
      setSparkles([]);
      stopVietnameseSpeech();
      return;
    }

    setPhase('sweeping');
    setSecondsLeft(25);
    setProgressPct(0);
    setDustParticles([]);
    setShimmerTrails([]);
    setSparkles([]);
    speakVietnamese('Bắt đầu dọn nhà đón Xuân! Quét sạch bụi bặm năm cũ nhé!', soundOn);

    const startTime = performance.now();
    const timers: number[] = [];
    let animId = 0;
    let announcedWiping = false;
    let announcedSparkling = false;

    const tick = (now: number) => {
      const currentPhase = phaseRef.current;
      if (currentPhase === 'sparkling' || currentPhase === 'done') return;

      const elapsed = now - startTime;
      const remaining = Math.max(0, Math.ceil((TOTAL_DURATION_MS - elapsed) / 1000));
      setSecondsLeft(remaining);
      setProgressPct(Math.min(100, (elapsed / TOTAL_DURATION_MS) * 100));

      if (elapsed < SWEEP_DURATION_MS) {
        // Phase 1: Sweeping (0 -> 15s) in Zigzag Z-pattern
        const t = elapsed / SWEEP_DURATION_MS;
        const rows = 4;
        const rowProgress = t * rows;
        const rowIndex = Math.floor(rowProgress);
        const withinRow = rowProgress - rowIndex;
        const x = rowIndex % 2 === 0 ? 12 + withinRow * 76 : 88 - withinRow * 76;
        const y = 20 + t * 62;
        const angle = Math.sin(elapsed * 0.015) * 18;
        setToolPos({ x, y, angle });

        if (now - lastEmitRef.current > 130) {
          lastEmitRef.current = now;
          const colors = ['#A8A29E', '#D6D3D1', '#D97706', '#CA8A04'];
          const newDust: DustParticle = {
            id: ++particleIdRef.current,
            x: x + (Math.random() - 0.5) * 6,
            y: y + 4,
            size: 4 + Math.random() * 8,
            dx: (rowIndex % 2 === 0 ? 1 : -1) * (18 + Math.random() * 28),
            dy: -(18 + Math.random() * 26),
            color: colors[Math.floor(Math.random() * colors.length)],
          };
          setDustParticles((prev) => [...prev.slice(-24), newDust]);
        }
      } else if (elapsed < TOTAL_DURATION_MS) {
        // Phase 2: Wiping (15s -> 25s) in circular polishing motion
        if (!announcedWiping) {
          announcedWiping = true;
          setPhase('wiping');
          setDustParticles([]);
          playGameSound('reward', soundOn);
          speakVietnamese('Quét xong rồi! Giờ mình lau chùi bàn ghế cho sáng bóng nhé!', soundOn);
        }

        const w = (elapsed - SWEEP_DURATION_MS) / WIPE_DURATION_MS;
        const baseX = 16 + ((w * 2.5) % 1) * 68;
        const baseY = 22 + w * 58;
        const circleX = baseX + Math.cos(elapsed * 0.012) * 5;
        const circleY = baseY + Math.sin(elapsed * 0.012) * 4;
        setToolPos({ x: circleX, y: circleY, angle: Math.sin(elapsed * 0.01) * 10 });
        setWipeStatusIdx(Math.min(WIPE_STATUS_TEXTS.length - 1, Math.floor(w * WIPE_STATUS_TEXTS.length)));

        if (now - lastEmitRef.current > 160) {
          lastEmitRef.current = now;
          setShimmerTrails((prev) => [
            ...prev.slice(-14),
            { id: ++particleIdRef.current, x: circleX, y: circleY },
          ]);
        }
      } else if (!announcedSparkling) {
        announcedSparkling = true;
        setShimmerTrails([]);
        triggerSparkleToDone(timers);
        return;
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      timers.forEach((id) => window.clearTimeout(id));
      stopVietnameseSpeech();
    };
  }, [isOpen, soundOn, triggerSparkleToDone]);

  if (!isOpen || phase === 'idle') return null;

  // Dust veil fades out gradually during sweeping (0.4 -> 0)
  const dustOverlayOpacity =
    phase === 'sweeping' ? Math.max(0, 0.4 * (1 - progressPct / 60)) : 0;

  const phaseLabel =
    phase === 'sweeping'
      ? 'Giai đoạn 1: Quét dọn bụi bặm (15s)'
      : phase === 'wiping'
        ? 'Giai đoạn 2: Lau chùi sáng bóng (10s)'
        : 'Hoàn thành: Nhà sạch đón Tết!';

  return (
    <div className="fixed inset-0 z-50 pointer-events-auto overflow-hidden select-none">
      {/* Dust Veil Layer during Phase 1 */}
      {dustOverlayOpacity > 0.01 && (
        <div
          style={{ opacity: dustOverlayOpacity }}
          className="pointer-events-none fixed inset-0 bg-[#78716C]/35 backdrop-blur-[1px] transition-opacity duration-300"
        />
      )}

      {/* Top Traditional Progress Bar */}
      <div className="relative z-30 mx-auto mt-3 w-[min(94vw,42rem)] px-2 sm:mt-4">
        <div className="rounded-2xl border-2 border-[#D4AF37] bg-[#FFFDF7]/95 p-3 shadow-2xl backdrop-blur-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-lg" aria-hidden="true">
                {phase === 'sweeping' ? <GameIcon name="broom" /> : phase === 'wiping' ? <GameIcon name="sponge" /> : <GameIcon name="spark" />}
              </span>
              <span className="text-xs font-black text-[#8B1A1A] sm:text-sm">
                {phaseLabel}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {(phase === 'sweeping' || phase === 'wiping') && (
                <>
                  <span className="rounded-full border border-[#D4AF37] bg-amber-100 px-2.5 py-0.5 font-mono text-xs font-black text-[#78350F]">
                    {secondsLeft}s
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const timers: number[] = [];
                      setDustParticles([]);
                      setShimmerTrails([]);
                      triggerSparkleToDone(timers);
                    }}
                    className="rounded-full border border-red-300 bg-red-50 px-2.5 py-0.5 text-[11px] font-bold text-red-800 hover:bg-red-100"
                  >
                    Dọn nhanh <GameIcon name="next" />
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900 hover:bg-amber-200"
                aria-label="Đóng"
              >
                <GameIcon name="close" label="Đóng" />
              </button>
            </div>
          </div>

          <div className="mt-2 h-3 w-full overflow-hidden rounded-full border border-[#D4AF37]/80 bg-amber-100">
            <div
              className="h-full bg-gradient-to-r from-[#B91C1C] via-[#DC2626] to-[#F59E0B] transition-all duration-150"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {phase === 'wiping' && (
            <p className="mt-1.5 text-center text-xs font-bold text-[#0369A1]">
              {WIPE_STATUS_TEXTS[wipeStatusIdx]}
            </p>
          )}
        </div>
      </div>

      {/* Phase 1: Dust Particles */}
      {phase === 'sweeping' &&
        dustParticles.map((p) => (
          <span
            key={p.id}
            style={
              {
                left: `${p.x}%`,
                top: `${p.y}%`,
                width: `${p.size}px`,
                height: `${p.size}px`,
                backgroundColor: p.color,
                '--dx': `${p.dx}px`,
                '--dy': `${p.dy}px`,
              } as React.CSSProperties
            }
            className="dust-particle pointer-events-none fixed z-20 rounded-full"
          />
        ))}

      {/* Phase 2: Shimmer Trails */}
      {phase === 'wiping' &&
        shimmerTrails.map((s) => (
          <span
            key={s.id}
            style={{ left: `${s.x}%`, top: `${s.y}%` }}
            className="wipe-shimmer pointer-events-none fixed z-20 h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/45 blur-md"
          />
        ))}

      {/* Active Tool (Broom or Cloth) */}
      {(phase === 'sweeping' || phase === 'wiping') && (
        <div
          style={{
            left: `${toolPos.x}%`,
            top: `${toolPos.y}%`,
            transform: `translate(-50%, -50%) rotate(${toolPos.angle}deg) skewX(${toolPos.angle * 0.25}deg)`,
          }}
          className="pointer-events-none fixed z-20 will-change-transform"
        >
          {phase === 'sweeping' ? <VietnameseBroomSvg /> : <WipingClothSvg />}
        </div>
      )}

      {/* Phase 3: Glossy Diagonal Sheen & Sparkles */}
      {(phase === 'sparkling' || phase === 'done') && (
        <>
          <div className="sheen-sweep pointer-events-none fixed inset-0 z-20" />
          {sparkles.map((sp) => (
            <svg
              key={sp.id}
              viewBox="0 0 24 24"
              style={{
                left: `${sp.x}%`,
                top: `${sp.y}%`,
                width: `${sp.size}px`,
                height: `${sp.size}px`,
                animationDelay: `${sp.delay}s`,
              }}
              className="sparkle-star pointer-events-none fixed z-20 -translate-x-1/2 -translate-y-1/2"
              aria-hidden="true"
            >
              <path
                d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2Z"
                fill={sp.color}
              />
            </svg>
          ))}
        </>
      )}

      {/* Final Royal Palace Congratulatory Card */}
      {phase === 'done' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/35 p-4">
          <div className="w-full max-w-sm rounded-3xl border-[4px] border-double border-[#D4AF37] bg-gradient-to-b from-[#FFFDF7] to-[#FEF3C7] p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#D4AF37] bg-red-100 text-3xl shadow-inner">
              <GameIcon name="spark" />
            </div>
            <h3 className="mt-3 text-lg font-black text-[#8B1A1A] sm:text-xl">
              Nhà cửa sạch bóng, sẵn sàng đón Tết!
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#674832]">
              Không gian đã tinh tươm, ngập tràn sinh khí mới đón xuân về.
            </p>

            <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs font-extrabold">
              <span className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-emerald-800">
                <GameIcon name="heart" label="Ấm áp" /> +{rewardWarmth} Ấm áp
              </span>
              <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-amber-900">
                <GameIcon name="coin" /> +{rewardCoins} Xu
              </span>
              <span className="rounded-full border border-red-300 bg-red-50 px-3 py-1 text-red-800">
                <GameIcon name="star" /> +{rewardXp} XP
              </span>
            </div>

            <button
              type="button"
              onClick={onComplete}
              className="mt-5 w-full rounded-xl border-2 border-[#FCD34D] bg-gradient-to-r from-[#B91C1C] to-[#DC2626] py-2.5 text-sm font-black text-white shadow-lg transition hover:brightness-110 active:scale-95"
            >
              Hoàn thành
            </button>
          </div>
        </div>
      )}

      <style jsx>{`
        .dust-particle {
          animation: dustFly 0.85s ease-out forwards;
        }
        @keyframes dustFly {
          0% {
            transform: translate(0, 0) scale(1);
            opacity: 0.95;
          }
          100% {
            transform: translate(var(--dx), var(--dy)) scale(0.35);
            opacity: 0;
          }
        }
        .wipe-shimmer {
          animation: shimmerFade 0.65s ease-out forwards;
        }
        @keyframes shimmerFade {
          0% {
            transform: translate(-50%, -50%) scale(0.7);
            opacity: 0.75;
          }
          100% {
            transform: translate(-50%, -50%) scale(1.6);
            opacity: 0;
          }
        }
        .sheen-sweep {
          background: linear-gradient(
            125deg,
            transparent 20%,
            rgba(255, 255, 255, 0.45) 48%,
            rgba(253, 224, 71, 0.35) 52%,
            transparent 75%
          );
          animation: diagonalSweep 1.3s ease-in-out forwards;
        }
        @keyframes diagonalSweep {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
        .sparkle-star {
          animation: twinkleBurst 1.4s ease-in-out infinite;
        }
        @keyframes twinkleBurst {
          0%,
          100% {
            transform: translate(-50%, -50%) scale(0.4) rotate(0deg);
            opacity: 0.25;
          }
          50% {
            transform: translate(-50%, -50%) scale(1.2) rotate(45deg);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
