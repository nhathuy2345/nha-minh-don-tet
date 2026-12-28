'use client';

import { useEffect, useState } from 'react';
import GameSession from '@/components/game/GameSession';
import { archivePending, loadGame, type Loaded } from '@/lib/game-storage';
import { SaveConflict } from '@/lib/save-queue';
import { supabase } from '@/lib/supabase';

export default function HomePage() {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [error, setError] = useState('');
  const [conflict, setConflict] = useState<string | null>(null);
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
      setConflict(null);
      setLoaded(null);
      setError('');
      // Leave the auth callback before making database requests.
      setTimeout(async () => {
        if (token !== generation) return;
        try {
          const result = await loadGame(id);
          if (token === generation) setLoaded(result);
        } catch (err) {
          if (token !== generation) return;
          if (err instanceof SaveConflict) setConflict(id);
          setError(err instanceof SaveConflict
            ? 'Có hai bản lưu khác nhau. Bản tạm vẫn nằm trên thiết bị và bản trên máy chủ được giữ nguyên.'
            : 'Không tải được tiến trình. Đã dừng ghi để bảo vệ bản lưu. Hãy kiểm tra kết nối và dữ liệu.');
        }
      }, 0);
    });
    return () => { disposed = true; generation++; data.subscription.unsubscribe(); };
  }, [attempt]);

  if (!loaded) return (
    <main className="grid min-h-screen place-content-center gap-4 bg-red-950 p-6 text-center text-amber-100">
      <p role="status">{error || 'Đang tải tiến trình…'}</p>
      {conflict && <button onClick={() => {
        if (archivePending(conflict)) setAttempt(n => n + 1);
        else setError('Không tạo được bản sao. Hãy kiểm tra dung lượng lưu trữ.');
      }}>Sao lưu bản tạm trên máy và dùng bản máy chủ</button>}
      {error && <button onClick={() => setAttempt(n => n + 1)}>Thử lại</button>}
    </main>
  );
  return <GameSession key={loaded.account?.id ?? 'guest'} loaded={loaded} />;
}

