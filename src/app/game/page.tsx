'use client';

import { useEffect, useState } from 'react';
import GameSession from '@/components/game/GameSession';
import { loadGame, type Loaded } from '@/lib/game-storage';
import { supabase } from '@/lib/supabase';
import { loadGameConfig, type GameConfig } from '@/lib/game-config';

export default function HomePage() {
  const [loaded, setLoaded] = useState<{ game: Loaded; config: GameConfig } | null>(null);
  const [error, setError] = useState('');
  const [suspended, setSuspended] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let generation = 0;
    let disposed = false;
    let current: string | null | undefined;
    // INITIAL_SESSION is emitted by Supabase. Ignore duplicate sign-ins and token refreshes.
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (disposed) return;
      const id = session?.user.id ?? null;
      if (current === id || (!session && event !== 'SIGNED_OUT' && event !== 'INITIAL_SESSION')) return;
      current = id;
      const token = ++generation;
      setLoaded(null);
      setError('');
      setSuspended(false);
      // Leave the auth callback before making database requests.
      setTimeout(async () => {
        if (token !== generation) return;
        try {
          if (id) {
            const { data: allowed } = await supabase.rpc('game_session_ping');
            if (token !== generation) return;
            if (allowed === false) {
              setSuspended(true);
              return;
            }
          }
          const [game, config] = await Promise.all([loadGame(id), loadGameConfig()]);
          if (token === generation) setLoaded({ game, config });
        } catch {
          if (token !== generation) return;
          setError('Không tải được tiến trình. Đã dừng ghi để bảo vệ bản lưu. Hãy kiểm tra kết nối và dữ liệu.');
        }
      }, 0);
    });
    return () => { disposed = true; generation++; data.subscription.unsubscribe(); };
  }, [attempt]);

  const accountId = loaded?.game.account?.id;
  useEffect(() => {
    if (!accountId) return;
    let active = true;
    const ping = async () => {
      if (document.hidden) return;
      const { data: allowed } = await supabase.rpc('game_session_ping');
      if (active && allowed === false) {
        setLoaded(null);
        setSuspended(true);
      }
    };
    const timer = window.setInterval(ping, 60_000);
    document.addEventListener('visibilitychange', ping);
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', ping);
    };
  }, [accountId]);

  if (!loaded) return (
    <main className="grid min-h-screen place-content-center gap-4 bg-red-950 p-6 text-center text-amber-100">
      <p role="status">{suspended ? 'Tài khoản này đang bị tạm khóa trong game.' : error || 'Đang tải tiến trình…'}</p>
      {suspended && <button onClick={() => void supabase.auth.signOut({ scope: 'local' })}>Đăng xuất</button>}
      {error && <button onClick={() => setAttempt(n => n + 1)}>Thử lại</button>}
    </main>
  );
  return <GameSession key={accountId ?? 'guest'} loaded={loaded.game} config={loaded.config} />;
}

