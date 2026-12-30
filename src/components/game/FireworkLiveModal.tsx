'use client';

import { GameIcon } from '@/components/game/TetIcons';
import { useEffect, useRef, useState } from 'react';
import { useLiveCanvas } from '@/hooks/useLiveCanvas';
import { supabase } from '@/lib/supabase';
import { playChiuBum, stopAllFireworkSounds } from '@/lib/firework-audio';

export const TARGET_LIVE_TIME = '2027-02-06T00:00:00+07:00';

export interface LiveComment {
  id: string;
  sender: string;
  text: string;
}

interface FloatingReaction {
  id: string;
  emoji: string;
  offsetX: number;
}

interface FireworkLiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerName: string;
  onlineCount: number;
  initialSoundOn?: boolean;
  wishes: LiveComment[];
  onSendComment: (text: string) => Promise<boolean>;
  onLaunch: () => Promise<boolean>;
  fireworkCount?: number;
  sendNotice: string;
}

function formatCountdown(ms: number) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
}

export default function FireworkLiveModal({
  isOpen,
  onClose,
  playerName,
  onlineCount,
  initialSoundOn = true,
  wishes,
  onSendComment, onLaunch, fireworkCount, sendNotice,
}: FireworkLiveModalProps) {
  const reactionChannelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const targetMs = new Date(TARGET_LIVE_TIME).getTime();
  const [remainingMs, setRemainingMs] = useState<number>(() =>
    Math.max(0, targetMs - Date.now())
  );
  const [forceLivePreview, setForceLivePreview] = useState(false);
  const [isMuted, setIsMuted] = useState(!initialSoundOn);
  const [commentInput, setCommentInput] = useState('');
  const [reactions, setReactions] = useState<FloatingReaction[]>([]);

  const isLiveActive = remainingMs === 0 || forceLivePreview;
  const { canvasRef, lastAutoSoundAtRef, triggerExtraBurst } = useLiveCanvas(isOpen && isLiveActive, isMuted);

  // Countdown tick
  useEffect(() => {
    if (!isOpen) return;
    const tick = () => {
      setRemainingMs(Math.max(0, targetMs - Date.now()));
    };
    tick();
    const timer = window.setInterval(tick, 500);
    return () => window.clearInterval(timer);
  }, [isOpen, targetMs]);

  useEffect(() => () => stopAllFireworkSounds(), []);

  // Reset preview & sound state when opened/closed
  useEffect(() => {
    if (!isOpen) {
      setForceLivePreview(false);
      stopAllFireworkSounds();
    } else {
      setIsMuted(!initialSoundOn);
    }
  }, [isOpen, initialSoundOn]);

  // Realtime floating reactions channel
  useEffect(() => {
    if (!isOpen) return;
    const channel = supabase.channel('giao-thua-live-reactions', {
      config: { broadcast: { self: true } },
    });

    channel
      .on('broadcast', { event: 'reaction' }, ({ payload }) => {
        const emoji = typeof payload?.emoji === 'string' ? payload.emoji : '❤️';
        const id = `${Date.now()}-${Math.random()}`;
        const offsetX = Math.round((Math.random() - 0.5) * 44);
        setReactions((prev) => [...prev.slice(-18), { id, emoji, offsetX }]);
        window.setTimeout(() => {
          setReactions((prev) => prev.filter((r) => r.id !== id));
        }, 2200);
      })
      .subscribe();

    reactionChannelRef.current = channel;
    return () => {
      supabase.removeChannel(channel);
      reactionChannelRef.current = null;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const { days, hours, minutes, seconds } = formatCountdown(remainingMs);

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (nextMuted) {
      stopAllFireworkSounds();
    } else {
      lastAutoSoundAtRef.current = Date.now();
      playChiuBum(true);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commentInput.trim();
    if (!trimmed) return;
    if (await onSendComment(trimmed)) setCommentInput(prev => prev === commentInput ? '' : prev);
  };

  const handleSendReaction = async (emoji: string) => {
    if (emoji === '🎆') {
      if (!(await onLaunch())) return;
      triggerExtraBurst();
    }
    if (reactionChannelRef.current) {
      reactionChannelRef.current.send({
        type: 'broadcast',
        event: 'reaction',
        payload: { sender: playerName, emoji },
      });
    } else {
      const id = `${Date.now()}-${Math.random()}`;
      setReactions((prev) => [
        ...prev.slice(-18),
        { id, emoji, offsetX: Math.round((Math.random() - 0.5) * 40) },
      ]);
      window.setTimeout(() => {
        setReactions((prev) => prev.filter((r) => r.id !== id));
      }, 2200);
    }
  };

  const displayedWishes = [...wishes].slice(0, 12).reverse();

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black text-white select-none">
      {!isLiveActive ? (
        <div className="flex h-full w-full flex-col items-center justify-center bg-black px-4 text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-red-500/40 bg-red-950/50 px-3 py-1 text-xs font-bold text-red-300">
            <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
            SẮP PHÁT SÓNG TRỰC TIẾP
          </div>

          <div className="grid grid-cols-4 gap-2 sm:gap-4">
            {[
              { label: 'Ngày', value: days },
              { label: 'Giờ', value: hours },
              { label: 'Phút', value: minutes },
              { label: 'Giây', value: seconds },
            ].map((item) => (
              <div
                key={item.label}
                className="flex min-w-[4.2rem] flex-col items-center rounded-2xl border border-white/15 bg-white/5 px-3 py-3 backdrop-blur-sm sm:min-w-[5.5rem] sm:py-4"
              >
                <span className="font-mono text-2xl font-black tabular-nums text-amber-300 sm:text-5xl">
                  {item.value}
                </span>
                <span className="mt-1 text-[10px] font-bold tracking-wider text-white/60 uppercase sm:text-xs">
                  {item.label}
                </span>
              </div>
            ))}
          </div>

          <p className="mt-4 text-xs text-white/70 sm:text-sm">
            Chờ đến giờ bắn pháo hoa trực tiếp...
          </p>

          <button
            type="button"
            onClick={() => setForceLivePreview(true)}
            className="mt-5 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-bold text-white/85 transition hover:bg-white/20 active:scale-95"
          >
            Xem thử LIVE
          </button>
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          className="pointer-events-none fixed inset-0 z-0 h-dvh w-full"
        />
      )}

      {/* Top-Right Status Bar */}
      <div className="fixed top-4 right-4 z-20 flex flex-wrap items-center justify-end gap-2">
        <div className="inline-flex items-center gap-2 rounded-full bg-black/55 px-3 py-1.5 text-xs font-extrabold text-white backdrop-blur-md">
          <span className="inline-flex items-center gap-1 text-red-400">
            <span className="h-2 w-2 animate-ping rounded-full bg-red-500" />
            LIVE
          </span>
          <span className="text-white/40">|</span>
          <span className="text-white/90"><GameIcon name="eye" label="Người xem" /> {onlineCount}</span>
        </div>

        <button
          type="button"
          onClick={handleToggleMute}
          aria-label={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          title={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-base text-white backdrop-blur-md transition hover:bg-black/80 active:scale-95"
        >
          {isMuted ? <GameIcon name="mute" /> : <GameIcon name="sound" />}
        </button>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1 rounded-full bg-black/55 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md transition hover:bg-red-700/80 active:scale-95"
        >
          <span><GameIcon name="back" /> Quay lại</span>
        </button>
      </div>

      {/* Bottom-Left Livestream Chat Overlay */}
      <div className="fixed bottom-4 left-4 z-20 flex w-80 max-w-[90vw] flex-col gap-2">
        <div className="flex max-h-56 flex-col justify-end gap-1.5 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_25%)]">
          {displayedWishes.length === 0 ? (
            <div className="w-fit rounded-2xl bg-black/40 px-3 py-1.5 text-xs text-white/75 backdrop-blur-sm">
              Hãy gửi lời chúc đầu tiên trong buổi phát trực tiếp!
            </div>
          ) : (
            displayedWishes.map((msg) => (
              <div
                key={msg.id}
                className="w-fit max-w-full rounded-2xl bg-black/40 px-3 py-1.5 text-sm leading-snug text-white backdrop-blur-sm"
              >
                <span className="mr-1.5 font-bold text-amber-200">
                  {msg.sender}:
                </span>
                <span className="break-words">{msg.text}</span>
              </div>
            ))
          )}
        </div>

        {sendNotice && <p role="status" className="mb-1 text-xs text-amber-200">{sendNotice}</p>}
        <form onSubmit={handleSubmitComment} className="flex items-center gap-1.5">
          <input
            type="text"
            value={commentInput}
            onChange={(e) => setCommentInput(e.target.value)}
            maxLength={140}
            placeholder="Nhập bình luận tại đây..."
            className="min-w-0 flex-1 rounded-full border border-white/25 bg-black/35 px-3.5 py-2 text-xs text-white placeholder-white/60 backdrop-blur-md focus:border-amber-300 focus:outline-none sm:text-sm"
          />
          <button
            type="submit"
            className="shrink-0 rounded-full bg-red-600/90 px-3.5 py-2 text-xs font-extrabold text-white backdrop-blur-md transition hover:bg-red-500 active:scale-95"
          >
            Gửi
          </button>
        </form>
      </div>

      {/* Right-Edge Floating Reactions & Quick Buttons */}
      <div className="pointer-events-none fixed right-4 bottom-20 z-20 h-64 w-20">
        {reactions.map((r) => (
          <span
            key={r.id}
            style={{
              left: `calc(50% + ${r.offsetX}px)`,
              animation: 'liveFloatUp 2.1s ease-out forwards',
            }}
            className="absolute bottom-0 -translate-x-1/2 text-2xl drop-shadow"
          >
            {r.emoji}
          </span>
        ))}
      </div>

      <div className="fixed right-4 bottom-4 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={() => handleSendReaction('❤️')}
          aria-label="Thả tim"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/45 text-xl backdrop-blur-md transition hover:scale-110 active:scale-90"
        >
          ❤️
        </button>
        <button
          type="button"
          onClick={() => handleSendReaction('🎆')}
          disabled={fireworkCount === 0}
          aria-label={fireworkCount === undefined ? 'Bắn pháo hoa' : `Bắn pháo hoa, còn ${fireworkCount} lượt hôm nay`}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-amber-300/40 bg-black/45 text-xl backdrop-blur-md transition hover:scale-110 active:scale-90 disabled:opacity-50"
        >
          🎆 <span className="text-xs">{fireworkCount}</span>
        </button>
      </div>

      <style jsx>{`
        @keyframes liveFloatUp {
          0% {
            transform: translate(-50%, 0) scale(0.8);
            opacity: 0;
          }
          15% {
            opacity: 1;
          }
          100% {
            transform: translate(-50%, -220px) scale(1.35);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
