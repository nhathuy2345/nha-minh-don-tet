'use client';

import { GameIcon } from '@/components/game/TetIcons';
import { useFestivalCanvas } from '@/hooks/useFestivalCanvas';
import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { playChiuBum, stopAllFireworkSounds } from '@/lib/firework-audio';
import dynamic from 'next/dynamic';
import VietnamMap, { MapPlayer, REGION_CULTURE, VIETNAM_CITIES } from './VietnamMap';

const FireworkLiveModal = dynamic(() => import('./FireworkLiveModal'), {
  loading: () => <p role="status" className="fixed inset-0 z-[99] grid place-items-center bg-slate-950/90">Đang tải buổi diễn…</p>,
});

interface GiaoThuaOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  playerName: string;
  isLoggedIn: boolean;
  onRequireLogin: () => void;
  soundOn: boolean;
  onToggleSound: () => void;
  onWishSent: () => void;
  onCountdownDone: () => void;
}

interface FireworkQuota {
  limit: number;
  remaining: number;
  accepted: boolean;
  finishedLimit?: number;
}

interface LiveWish {
  id: string;
  sender: string;
  text: string;
}

// Mùng 1 Tết Đinh Mùi 2027 (00:00:00 GMT+7)
const TET_2027_MS = new Date('2027-02-06T00:00:00+07:00').getTime();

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
    totalSec,
  };
}

function GiaoThuaLantern({ className = 'h-12 w-8' }: { className?: string }) {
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

export default function GiaoThuaOverlay({
  isOpen,
  onClose,
  playerName,
  isLoggedIn,
  onRequireLogin,
  soundOn,
  onToggleSound,
  onWishSent, onCountdownDone,
}: GiaoThuaOverlayProps) {
  const chatListRef = useRef<HTMLDivElement | null>(null);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const sending = useRef(false);
  const quotaRequest = useRef(0);
  const [quota, setQuota] = useState<FireworkQuota | null>(null);
  const [sendNotice, setSendNotice] = useState('');
  const soundOnRef = useRef(soundOn);

  const [watchSky, setWatchSky] = useState(true);
  const [targetMs, setTargetMs] = useState<number>(TET_2027_MS);
  const [remainingMs, setRemainingMs] = useState<number>(() =>
    Math.max(0, TET_2027_MS - Date.now())
  );
  const [isNewYearReached, setIsNewYearReached] = useState(false);
  const [onlineCount, setOnlineCount] = useState<number>(1);
  const [myKey] = useState(() => `${playerName}-${Math.random().toString(36).slice(2, 7)}`);
  const [cityName, setCityName] = useState('');
  const selectedCityObj = VIETNAM_CITIES.find(c => c.name === cityName);
  const gpsRequest = useRef(0);
  useEffect(() => {
    if (!isOpen) {
      setWatchSky(true);
      gpsRequest.current++;
      setCityName('');
      setSendNotice('');
      setIsLiveOpen(false);
      setGpsStatus('');
    }
    const request = gpsRequest;
    return () => { request.current++; };
  }, [isOpen]);
  const [players, setPlayers] = useState<MapPlayer[]>([]);
  const [gpsStatus, setGpsStatus] = useState<string>('');
  const [wishInput, setWishInput] = useState('');
  const [liveWishes, setLiveWishes] = useState<LiveWish[]>([]);
  const [communityFireworks, setCommunityFireworks] = useState(0);
  const [isLiveOpen, setIsLiveOpen] = useState(false);
  const isMuted = !soundOn;
  const liveSoundEnabled = isOpen && !isLiveOpen && soundOn;
  const { canvasRef, spawnFirework } = useFestivalCanvas(isOpen && !isLiveOpen, isNewYearReached);

  useEffect(() => {
    // LIVE controls its own sound, including the player's mute preference.
    soundOnRef.current = liveSoundEnabled;
    if (!liveSoundEnabled) {
      stopAllFireworkSounds();
    }
  }, [liveSoundEnabled]);

  useEffect(() => () => {
    soundOnRef.current = false;
    stopAllFireworkSounds();
  }, []);

  // Countdown timer
  useEffect(() => {
    if (!isOpen) return;
    const tick = () => {
      const diff = Math.max(0, targetMs - Date.now());
      setRemainingMs(diff);
      if (diff === 0 && !isNewYearReached) {
        setIsNewYearReached(true);
      }
    };
    tick();
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [isOpen, targetMs, isNewYearReached]);

  useEffect(() => {
    if (isOpen && isNewYearReached && targetMs === TET_2027_MS) onCountdownDone();
  }, [isOpen, isNewYearReached, targetMs, onCountdownDone]);

  useEffect(() => {
    if (!isOpen || !isLoggedIn) {
      setQuota(null);
      return;
    }
    let active = true;
    const refresh = async () => {
      if (sending.current) return;
      const request = ++quotaRequest.current;
      const { data } = await supabase.rpc('daily_fireworks');
      if (active && request === quotaRequest.current && data) setQuota(data as FireworkQuota);
    };
    void refresh();
    const timer = window.setInterval(refresh, 60_000);
    window.addEventListener('focus', refresh);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, [isOpen, isLoggedIn]);

  // Supabase Realtime: Presence + Broadcast
  useEffect(() => {
    if (!isOpen) return;
    const channel = supabase.channel('giao-thua-online', {
      config: {
        presence: { key: myKey },
        broadcast: { self: true, ack: true },
      },
    });

    const receiveWish = (payload: { sender?: unknown; wish?: unknown }) => {
      if (typeof payload?.wish !== 'string' || !payload.wish.trim()) return;
      const message = {
        id: crypto.randomUUID(),
        sender: typeof payload.sender === 'string' ? payload.sender : 'Người chơi',
        text: payload.wish.slice(0, 200),
      };
      setLiveWishes(prev => [message, ...prev.slice(0, 49)]);
    };

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState<{
          name?: string;
          lat?: number;
          lng?: number;
          city?: string;
        }>();
        const entries = Object.entries(state);
        setOnlineCount(Math.max(1, entries.length));
        const mapped: MapPlayer[] = entries.flatMap(([key, metas]) => {
          const meta = metas[0];
          const city = VIETNAM_CITIES.find(c => c.name === meta?.city);
          if (!city) return [];
          return [{ key, name: typeof meta.name === 'string' ? meta.name : 'Người chơi',
            lat: city.lat, lng: city.lng, city: city.name }];
        });
        setPlayers(mapped);
      })
      .on('broadcast', { event: 'firework' }, ({ payload }) => {
        setCommunityFireworks(n => n + 1);
        spawnFirework(payload?.xRatio, payload?.yRatio);
        if (payload?.originKey !== myKey) {
          playChiuBum(soundOnRef.current);
        }
        receiveWish(payload);
      })
      .on('broadcast', { event: 'wish' }, ({ payload }) => receiveWish(payload))
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({
            name: playerName,
            city: selectedCityObj?.name,
            joinedAt: Date.now(),
          });
        }
      });

    channelRef.current = channel;
    return () => {
      supabase.removeChannel(channel);
      channelRef.current = null;
    };
  }, [isOpen, myKey, playerName, selectedCityObj, spawnFirework]);

  if (!isOpen) return null;

  const { days, hours, minutes, seconds } = formatCountdown(remainingMs);

  const sendToRoom = async (launch: boolean, text = '', point?: { x: number; y: number }) => {
    if (!isLoggedIn) {
      setIsLiveOpen(false);
      onRequireLogin();
      return false;
    }
    if (sending.current) return false;
    const channel = channelRef.current;
    if (!channel || channel.state !== 'joined') {
      setSendNotice('Chưa kết nối phòng Giao thừa. Hãy thử lại sau.');
      return false;
    }
    sending.current = true;
    setSendNotice('');
    const wish = text.trim();
    try {
      if (launch) {
        const request = ++quotaRequest.current;
        const { data, error } = await supabase.rpc('daily_fireworks', {
          p_launch_id: crypto.randomUUID(), p_origin: myKey, p_wish: wish || null,
          p_x: point?.x ?? (0.15 + Math.random() * 0.7),
          p_y: point?.y ?? (0.15 + Math.random() * 0.45),
        });
        if (error || !data) throw new Error('firework request failed');
        if (request !== quotaRequest.current || channelRef.current !== channel) return false;
        const updatedQuota = data as FireworkQuota;
        setQuota(updatedQuota);
        if (!updatedQuota.accepted) {
          const finishedLimit = updatedQuota.finishedLimit ?? 50;
          setSendNotice(updatedQuota.limit < finishedLimit
            ? `Đã hết lượt hôm nay. Hoàn thành Sổ Du Xuân để nâng hạn mức lên ${finishedLimit} lượt/ngày.`
            : 'Đã hết lượt hôm nay. Lượt mới được cấp lúc 0 giờ Việt Nam.');
          return false;
        }
        playChiuBum(soundOnRef.current);
        if (wish) onWishSent();
        return true;
      }
      const result = await channel.send({
        type: 'broadcast',
        event: 'wish',
        payload: { sender: playerName, originKey: myKey, wish },
      });
      if (result !== 'ok') throw new Error('broadcast failed');
      if (wish) onWishSent();
      return true;
    } catch {
      setSendNotice(launch ? 'Chưa xác nhận được lượt bắn. Hãy kiểm tra kết nối và thử lại.' : 'Chưa gửi được lời chúc. Hãy thử lại.');
      return false;
    } finally {
      sending.current = false;
    }
  };

  const handleSendWish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wishInput.trim()) return;
    if (await sendToRoom(false, wishInput)) setWishInput(prev => prev === wishInput ? '' : prev);
  };

  const handleTestCountdown = () => {
    setIsNewYearReached(false);
    setTargetMs(Date.now() + 10_000);
  };

  const handleResetRealCountdown = () => {
    setIsNewYearReached(false);
    setTargetMs(TET_2027_MS);
  };

  const handleSaveMemoryCard = () => {
    const srcCanvas = canvasRef.current;
    if (!srcCanvas) return;
    const out = document.createElement('canvas');
    out.width = srcCanvas.width;
    out.height = srcCanvas.height;
    const ctx = out.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(srcCanvas, 0, 0);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(0, out.height - 130, out.width, 130);

    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CHÚC MỪNG NĂM MỚI ĐINH MÙI 2027', out.width / 2, out.height - 78, out.width * 0.94);

    ctx.fillStyle = '#ffffff';
    ctx.font = '18px sans-serif';
    ctx.fillText(
      `${playerName} (${selectedCityObj?.name ?? 'Việt Nam'}) · ${communityFireworks} pháo hoa cộng đồng`,
      out.width / 2,
      out.height - 40,
      out.width * 0.94
    );

    const link = document.createElement('a');
    link.download = `giao-thua-2027-${Date.now()}.png`;
    link.href = out.toDataURL('image/png');
    link.click();
  };

  const regionInfo = selectedCityObj ? REGION_CULTURE[selectedCityObj.region] : null;
  const communityGoal = 100;
  const goalPercent = Math.min(100, Math.round((communityFireworks / communityGoal) * 100));

  const handleGetGpsLocation = () => {
    if (!navigator.geolocation) {
      setGpsStatus('Trình duyệt không hỗ trợ GPS');
      return;
    }
    const request = ++gpsRequest.current;
    setGpsStatus('Đang tìm tỉnh/thành gần bạn trên thiết bị…');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (request !== gpsRequest.current) return;
        const distance = (c: typeof VIETNAM_CITIES[number]) =>
          (c.lat - coords.latitude) ** 2 + (c.lng - coords.longitude) ** 2;
        const nearest = VIETNAM_CITIES.reduce((a, b) => distance(a) < distance(b) ? a : b);
        setGpsStatus('Gợi ý: ' + nearest.name + '. Chọn trong danh sách nếu muốn chia sẻ.');
      },
      () => {
        if (request === gpsRequest.current) setGpsStatus('Không lấy được GPS, hãy chọn tỉnh/thành');
      },
      { timeout: 8000 }
    );
  };

  return (
    <div className="fixed inset-0 z-50 isolate flex h-[100dvh] min-h-[100dvh] flex-col overflow-x-hidden overflow-y-auto bg-[linear-gradient(180deg,#080D20_0%,#11152B_56%,#2B151F_100%)] px-3 py-3 text-[#FFF3D1] sm:px-5 sm:py-4 md:overflow-hidden">
      <canvas
        ref={canvasRef}
        aria-label="Bầu trời giao thừa, chạm để bắn một lượt pháo hoa"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          void sendToRoom(true, '', {
            x: (e.clientX - rect.left) / rect.width,
            y: (e.clientY - rect.top) / rect.height,
          });
        }}
        className="fixed inset-0 z-[1] h-dvh w-full cursor-crosshair"
      />
      <header className="relative z-10 mx-auto flex w-full max-w-7xl shrink-0 flex-wrap items-center justify-between gap-2 px-1">
        <div className="inline-flex items-center gap-2 rounded-full border-2 border-double border-[#D4AF37] bg-[rgba(62,18,18,.85)] px-3 py-2 text-xs font-bold text-[#FFF0C2] shadow-lg backdrop-blur-md sm:px-4 sm:text-sm">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
          <span>{onlineCount} người đang cùng đón Giao Thừa</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setWatchSky(value => !value)}
            aria-expanded={!watchSky}
            className="rounded-full border border-amber-300 bg-[#42152e]/85 px-3 py-2 text-xs font-bold text-amber-100 hover:bg-red-900 sm:text-sm"
          >
            {watchSky ? <><GameIcon name="map" /> Lời chúc &amp; bản đồ</> : <><GameIcon name="firework" /> Ngắm pháo hoa</>}
          </button>
          <button
            type="button"
            onClick={() => setIsLiveOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-red-400 bg-gradient-to-r from-red-700 to-red-600 px-3 py-2 text-xs font-black text-white shadow-[0_0_15px_rgba(239,68,68,0.65)] transition hover:brightness-110 active:scale-95 sm:text-sm"
            title="Xem trực tiếp pháo hoa toàn màn hình"
          >
            <span className="h-2.5 w-2.5 animate-ping rounded-full bg-red-300" />
            <span><GameIcon name="live" /> LIVE</span>
          </button>
          {quota && <div className="hidden lg:inline-flex items-center gap-1.5 rounded-full border-2 border-double border-[#D4AF37] bg-[rgba(62,18,18,.85)] px-3 py-2 text-xs font-extrabold text-[#FFE27A] shadow-lg backdrop-blur-md sm:text-sm">
            <span aria-hidden="true" className="text-base"><GameIcon name="firework" /></span>
            Còn {quota.remaining}/{quota.limit} lượt hôm nay
          </div>}
          <button
            type="button"
            onClick={() => {
              onToggleSound();
            }}
            aria-label={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            aria-pressed={!isMuted}
            title={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            className="rounded-full border border-[#D4AF37] bg-[#681817]/90 px-2.5 py-2 text-xs font-extrabold text-[#FFF3D1] shadow-lg transition hover:bg-[#9E2420] sm:px-3"
          >
            <span aria-hidden="true">{isMuted ? <GameIcon name="mute" /> : <GameIcon name="sound" />}</span>
            <span className="hidden sm:inline">
              {isMuted ? ' Bật âm thanh' : ' Tắt âm thanh'}
            </span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[#D4AF37] bg-[#681817]/90 px-3 py-2 text-xs font-extrabold text-[#FFF3D1] shadow-lg transition hover:bg-[#9E2420] sm:px-4 sm:text-sm"
          >
            Đóng <GameIcon name="close" />
          </button>
        </div>
      </header>

      {watchSky ? (
        <main className="pointer-events-none relative z-10 flex min-h-48 flex-1 flex-col items-center pt-3 text-center text-amber-100">
          <h2 className="text-sm font-black tracking-widest drop-shadow-lg sm:text-xl">
            {isNewYearReached ? 'CHÚC MỪNG NĂM MỚI' : 'GIAO THỪA ĐINH MÙI'}
          </h2>
          <p className="text-xl font-black tabular-nums text-amber-300 drop-shadow-lg sm:text-3xl">
            {isNewYearReached ? '2027' : `${days} ngày · ${hours}:${minutes}:${seconds}`}
          </p>
        </main>
      ) : (
        <main className="relative z-10 mx-auto grid min-h-0 w-full max-w-7xl flex-none grid-cols-1 gap-3 px-1 py-3 md:flex-1 md:grid-cols-2 md:gap-4 md:py-4">
          <section className="flex min-h-[32rem] flex-col gap-3 rounded-3xl border-[3px] border-double border-[#D4AF37] bg-[rgba(62,18,18,.85)] p-3 shadow-[0_18px_50px_rgba(0,0,0,.35)] backdrop-blur-md sm:p-4 md:min-h-0">
            <div className="shrink-0 rounded-2xl border border-[#D4AF37]/70 bg-gradient-to-b from-[#612522]/85 to-[#32151A]/90 p-3 text-center shadow-inner sm:p-4">
              <p className="mb-3 text-xs font-black tracking-[0.14em] text-[#FFE27A] uppercase sm:text-sm">
                {isNewYearReached
                  ? <><GameIcon name="spark" /> CHÚC MỪNG NĂM MỚI ĐINH MÙI 2027 <GameIcon name="spark" /></>
                  : 'ĐẾM NGƯỢC GIAO THỪA TẾT ĐINH MÙI 2027'}
              </p>

              {!isNewYearReached ? (
                <div className="grid grid-cols-4 gap-1.5 sm:gap-3">
                  {[
                    { label: 'Ngày', value: days },
                    { label: 'Giờ', value: hours },
                    { label: 'Phút', value: minutes },
                    { label: 'Giây', value: seconds },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="relative flex min-w-0 flex-col items-center overflow-hidden rounded-xl border-2 border-[#D4AF37] bg-gradient-to-b from-[#F6E7C1] via-[#E6D0A0] to-[#C6A76A] px-1 py-2 text-[#4C1E18] shadow-[0_4px_0_#70451D,inset_0_1px_0_rgba(255,255,255,.7)] sm:rounded-2xl sm:py-3"
                    >
                      <span className="absolute inset-x-0 top-1/2 h-px bg-[#8C642E]/35" />
                      <span className="relative font-mono text-xl font-black tabular-nums sm:text-4xl">
                        {item.value}
                      </span>
                      <span className="relative mt-1 text-[10px] font-extrabold uppercase tracking-wide sm:text-xs">
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-[#D4AF37]/70 bg-[#8B1A1A]/70 px-3 py-3 shadow-lg sm:px-6 sm:py-4">
                  <h2 className="text-lg font-extrabold text-[#FFE27A] sm:text-3xl">
                    An Khang Thịnh Vượng - Vạn Sự Như Ý!
                  </h2>
                  <p className="mt-1 text-xs text-[#FFF3D1] sm:text-sm">
                    Chạm vào bầu trời hoặc bấm nút bên dưới để cùng bắn pháo hoa!
                  </p>
                </div>
              )}
            </div>

            <div className="flex min-h-48 flex-1 flex-col rounded-2xl border-2 border-double border-[#D4AF37]/80 bg-[rgba(38,14,17,.72)] p-3 shadow-inner sm:p-4">
              <div className="mb-2 flex items-center justify-between gap-2 border-b border-[#D4AF37]/40 pb-2">
                <h2 className="text-xs font-extrabold text-[#FFE27A] sm:text-sm">
                  Lời chúc Giao Thừa ({liveWishes.length})
                </h2>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      chatListRef.current?.scrollBy({ top: -80, behavior: 'smooth' })
                    }
                    className="rounded-md border border-[#D4AF37]/60 bg-[#6E2922]/80 px-2 py-1 text-[10px] text-[#FFE7A3] transition hover:bg-[#9A3829]"
                    title="Cuộn lên"
                    aria-label="Cuộn lời chúc lên"
                  >
                    ▲
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      chatListRef.current?.scrollBy({ top: 80, behavior: 'smooth' })
                    }
                    className="rounded-md border border-[#D4AF37]/60 bg-[#6E2922]/80 px-2 py-1 text-[10px] text-[#FFE7A3] transition hover:bg-[#9A3829]"
                    title="Cuộn xuống"
                    aria-label="Cuộn lời chúc xuống"
                  >
                    ▼
                  </button>
                </div>
              </div>
              <div
                ref={chatListRef}
                className="flex min-h-28 flex-1 flex-col gap-1.5 overflow-y-auto pr-1"
              >
                {liveWishes.length === 0 ? (
                  <p className="m-auto py-3 text-center text-xs leading-relaxed text-[#F5E7C8]/75 sm:text-sm">
                    Chưa có lời chúc nào — hãy gửi lời chúc đầu tiên!
                  </p>
                ) : (
                  liveWishes.map((w) => (
                    <div
                      key={w.id}
                      className="rounded-lg border border-[#D4AF37]/15 bg-white/5 px-3 py-2 text-xs text-[#FFF3D1] sm:text-sm"
                    >
                      <span className="font-bold text-[#FFE27A]">{w.sender}:</span>{' '}
                      <span>{w.text}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>

          <section className="relative flex min-h-[34rem] flex-col overflow-hidden rounded-3xl border-[3px] border-double border-[#D4AF37] bg-[rgba(62,18,18,.85)] p-3 shadow-[0_18px_50px_rgba(0,0,0,.35)] backdrop-blur-md sm:p-4 md:min-h-0">
            <GiaoThuaLantern className="pointer-events-none absolute top-1 left-2 z-10 h-10 w-7 drop-shadow-[0_0_10px_rgba(255,190,90,.55)] sm:h-12 sm:w-8" />
            <GiaoThuaLantern className="pointer-events-none absolute top-1 right-2 z-10 h-10 w-7 drop-shadow-[0_0_10px_rgba(255,190,90,.55)] sm:h-12 sm:w-8" />
            <div className="relative flex min-h-[17rem] flex-1 items-center justify-center overflow-hidden rounded-2xl border border-[#D4AF37]/70 bg-[radial-gradient(ellipse_at_center,rgba(174,94,23,.2),rgba(10,13,28,.92)_72%)] pt-5">
              <VietnamMap
                players={players}
                myKey={myKey}
              />
            </div>

            <p className="text-center text-xs">Mọi người trong phòng sẽ thấy tỉnh/thành bạn chọn. Tọa độ GPS chỉ dùng trên máy.</p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleGetGpsLocation}
                className="rounded-lg border border-[#D4AF37] bg-gradient-to-r from-[#9E1B1B] to-[#C0392B] px-3 py-2 text-xs font-bold text-white shadow transition hover:brightness-110"
              >
                <GameIcon name="pin" /> Gợi ý bằng GPS (chỉ trên máy)
              </button>
              <select
                value={selectedCityObj?.name ?? ''}
                onChange={(e) => {
                  gpsRequest.current++;
                  setCityName(e.target.value);
                  setGpsStatus(e.target.value ? 'Đang chia sẻ ' + e.target.value : 'Đã ẩn vị trí');
                }}
                className="max-w-full rounded-lg border border-[#D4AF37]/80 bg-[#2B171A] px-3 py-2 text-xs font-semibold text-[#FFF3D1] outline-none focus:border-[#FFE27A]"
                aria-label="Chọn tỉnh hoặc thành phố"
              >
                <option value="">
                  Không chia sẻ vị trí
                </option>
                {VIETNAM_CITIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            {gpsStatus && (
              <span className="mt-1 text-center text-[11px] text-[#FFE7A3]/85">{gpsStatus}</span>
            )}

            {regionInfo && (
              <div className="mt-2 rounded-xl border border-[#D4AF37]/65 bg-[#321719]/85 px-3 py-2 text-center shadow-inner">
                <p className="text-[11px] font-bold leading-relaxed text-[#FFE27A] sm:text-xs">
                  Miền {selectedCityObj?.region}: {regionInfo.specialty}
                </p>
                <button
                  type="button"
                  onClick={() => sendToRoom(false, regionInfo.wish)}
                  className="mt-1.5 rounded-full border border-[#D4AF37]/60 bg-[#9E4E20]/45 px-3 py-1 text-[11px] font-semibold text-[#FFF3D1] transition hover:bg-[#C16B28]/60"
                >
                  <GameIcon name="spark" /> Gửi câu chúc miền {selectedCityObj?.region}
                </button>
              </div>
            )}

            <div className="mt-2 rounded-xl border border-[#D4AF37]/40 bg-[#261316]/75 px-3 py-2">
              <div className="mb-1 flex justify-between gap-2 text-[10px] font-bold text-[#F3DFAE] sm:text-xs">
                <span>Pháo hoa trong phiên này</span>
                <span>{communityFireworks}/{communityGoal} pháo hoa</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full border border-[#D4AF37]/35 bg-black/40">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#C96C25] via-[#F0B638] to-[#FFE27A] shadow-[0_0_12px_rgba(243,198,35,.55)] transition-all"
                  style={{ width: `${goalPercent}%` }}
                />
              </div>
            </div>
          </section>
        </main>
      )}

      <footer className="relative z-10 mx-auto flex w-full max-w-5xl shrink-0 flex-col gap-2 px-1 pb-1 sm:pb-2">
        {sendNotice && <p role="status" className="text-center text-xs text-yellow-100">{sendNotice}</p>}
        {!watchSky && <form
          onSubmit={handleSendWish}
          className="flex gap-2 rounded-2xl border-2 border-double border-[#D4AF37] bg-[rgba(62,18,18,.9)] p-2 shadow-xl backdrop-blur-md sm:p-2.5"
        >
          <input
            type="text"
            value={wishInput}
            onChange={(e) => setWishInput(e.target.value)}
            placeholder="Nhập lời chúc Tết gửi mọi người..."
            maxLength={80}
            className="min-w-0 flex-1 rounded-xl border border-[#D4AF37]/45 bg-[#1D1119]/90 px-3 py-2 text-xs text-white placeholder-[#F3DFAE]/55 outline-none focus:border-[#FFE27A] sm:px-4 sm:text-sm"
          />
          <button
            type="submit"
            className="shrink-0 rounded-xl border border-[#F6D46A] bg-gradient-to-b from-[#FFD45F] to-[#D98B23] px-3 py-2 text-[11px] font-black text-[#421C12] shadow-[0_3px_0_#79441B] transition hover:brightness-110 active:translate-y-0.5 sm:px-5 sm:text-sm"
          >
            {isLoggedIn ? 'Gửi lời chúc' : 'Đăng nhập để gửi'}
          </button>
        </form>}

        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={async () => {
              if (await sendToRoom(true)) setWatchSky(true);
            }}
            disabled={quota?.remaining === 0}
            className="rounded-full border border-[#D4AF37] bg-gradient-to-r from-[#9E1B1B] to-[#C0392B] px-4 py-2 text-xs font-bold text-white shadow-lg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 sm:px-5 sm:text-sm"
          >
            {!isLoggedIn
              ? 'Đăng nhập để bắn pháo hoa'
              : quota?.remaining === 0
                ? `Đã hết ${quota.limit} lượt hôm nay`
                : <><GameIcon name="firework" /> Bắn pháo hoa{quota && ` (${quota.remaining}/${quota.limit})`}</>}
          </button>
          <button
            type="button"
            onClick={() => sendToRoom(false, 'Chúc mừng năm mới Bình An - Sum Họp!')}
            className="rounded-full border border-[#D4AF37]/65 bg-[#5D291F]/80 px-4 py-2 text-xs font-semibold text-[#FFE7A3] transition hover:bg-[#8B3D28]"
          >
            <GameIcon name="spark" /> Gửi lời chúc Sum Họp
          </button>
          {isNewYearReached && (
            <button
              type="button"
              onClick={handleSaveMemoryCard}
              className="rounded-full border border-[#D4AF37] bg-[#2E7D6F]/90 px-4 py-2 text-xs font-bold text-white transition hover:bg-[#369681]"
            >
              <GameIcon name="camera" /> Lưu ảnh kỷ niệm
            </button>
          )}
          {process.env.NODE_ENV === 'development' && (
            <button
              type="button"
              onClick={handleTestCountdown}
              className="rounded-full border border-[#D4AF37]/60 bg-[#321719]/85 px-4 py-2 text-xs font-semibold text-[#FFE7A3] transition hover:bg-[#55231D]"
            >
              <GameIcon name="timer" /> Test đếm ngược 10s
            </button>
          )}
          {targetMs !== TET_2027_MS && (
            <button
              type="button"
              onClick={handleResetRealCountdown}
              className="rounded-full border border-[#D4AF37]/60 bg-[#321719]/85 px-4 py-2 text-xs font-semibold text-[#FFE7A3] transition hover:bg-[#55231D]"
            >
              <GameIcon name="back" label="Quay lại" /> Về giờ Giao Thừa thật
            </button>
          )}
        </div>
      </footer>

      {isLiveOpen && <FireworkLiveModal
        isOpen={isLiveOpen}
        onClose={() => setIsLiveOpen(false)}
        playerName={playerName}
        onlineCount={onlineCount}
        initialSoundOn={soundOn}
        wishes={liveWishes}
        onSendComment={text => sendToRoom(false, text)}
        onLaunch={() => sendToRoom(true)}
        fireworkCount={quota?.remaining}
        sendNotice={sendNotice}
      />}
    </div>
  );
}
