import { parseSave } from './parse-save';
import { supabase } from './supabase';
import { createSaveQueue, SaveConflict, selectSave, type Snapshot } from './save-queue';
import type { UserAccount } from '@/components/game/AccountModal';
import type { GameSave } from '@/types/save';

const guestKey = 'don-tet-save-guest';
const importedKey = 'don-tet-guest-migrated-v1';
const pendingKey = (id: string) => 'don-tet-pending-' + id;
type Pending = Snapshot & { base: string | null; importing: boolean; previous?: string };

// Preserve the divergent copy before letting the player continue with the server revision.
export function archivePending(id: string) {
  try {
    const key = pendingKey(id);
    const raw = localStorage.getItem(key);
    if (!raw) return false;
    localStorage.setItem(key + '-backup-' + Date.now(), raw);
    if (localStorage.getItem(key) !== raw) return false;
    localStorage.removeItem(key);
    return true;
  } catch { return false; }
}

export type Loaded = {
  account: UserAccount | null;
  saved?: GameSave;
  remote: Snapshot | null;
  importing: boolean;
  pending: Pending | null;
};

export async function loadGame(id: string | null): Promise<Loaded> {
  if (!id) {
    const raw = localStorage.getItem(guestKey);
    return { account: null, saved: raw === null ? undefined : parseSave(JSON.parse(raw)),
      remote: null, importing: false, pending: null };
  }
  const [profile, save] = await Promise.all([
    supabase.from('profiles').select('username, avatar').eq('id', id).maybeSingle(),
    supabase.from('game_saves').select('game_data, updated_at').eq('user_id', id).maybeSingle(),
  ]);
  if (profile.error || save.error) throw new Error('Không thể tải dữ liệu từ Supabase. Đã tạm dừng lưu.');
  const remote: Snapshot | null = save.data;
  // PostgREST returns +00:00 and can omit trailing fractional zeroes.
  if (remote) {
    const stamp = remote.updated_at;
    const fraction = stamp.match(/\.(\d+)/)?.[1] ?? '';
    remote.updated_at = new Date(stamp).toISOString().slice(0,19) + '.' + fraction.padEnd(6,'0') + 'Z';
  }
  const raw = localStorage.getItem(pendingKey(id));
  let pending: Pending | null = raw === null ? null : JSON.parse(raw);
  if (pending && pending.updated_at === remote?.updated_at) {
    if (pending.importing) localStorage.setItem(importedKey, id);
    localStorage.removeItem(pendingKey(id));
    pending = null;
  }
  if (pending && pending.previous && pending.previous === remote?.updated_at) pending.base = remote.updated_at;
  let input = selectSave(remote, pending);
  let importing = pending?.importing ?? false;
  if (!remote && !pending && !localStorage.getItem(importedKey)) {
    const guest = localStorage.getItem(guestKey);
    if (guest !== null) {
      input = JSON.parse(guest);
      importing = true;
    }
  }
  return {
    account: { id, username: profile.data?.username ?? 'Người chơi', avatar: profile.data?.avatar ?? '🧑' },
    saved: remote || pending || importing ? parseSave(input) : undefined,
    remote, importing, pending,
  };
}

export function createStorage(loaded: Loaded, report: (message: string) => void) {
  const id = loaded.account?.id;
  let base = loaded.remote?.updated_at ?? null;
  let latest = loaded.pending;
  let importing = loaded.importing;
  let sending: string | undefined;
  let last = '';
  let storageFailed = false;
  let canArchive = false;
  const conflict = () => report('Bản lưu đã thay đổi trên thiết bị khác. Đã dừng đồng bộ và giữ bản cục bộ.');
  const queue = createSaveQueue<Pending>(async (entry) => {
    if (!id) return;
    sending = entry.updated_at;
    const row = { user_id: id, updated_at: entry.updated_at, game_data: entry.game_data };
    const table = supabase.from('game_saves');
    const query = base === null ? table.insert(row) :
      table.update(row).eq('user_id', id).eq('updated_at', base);
    const {data, error} = await query.select('updated_at').maybeSingle();
    if (error?.code === '23505' || (!error && !data)) throw new SaveConflict();
    if (error) throw error;
    base = entry.updated_at;
    sending = undefined;
    if (importing) {
      localStorage.setItem(importedKey, id);
      importing = false;
    }
    const key = pendingKey(id);
    const persisted = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (persisted?.updated_at !== latest?.updated_at) throw new SaveConflict();
    if (latest === entry) {
      localStorage.removeItem(key);
      latest = null;
    } else if (latest) {
      latest.base = base;
      latest.importing = false;
      localStorage.setItem(key, JSON.stringify(latest));
    }
    report('');
  }, error => {
    canArchive = !!loaded.remote;
    if (error instanceof SaveConflict) conflict();
    else report('Chưa đồng bộ được. Bản tạm đã lưu trên thiết bị này.');
  });
  return {
    save(value: GameSave) {
      const data = JSON.stringify(value);
      if (data === last) return;
      const first = !last;
      try {
        if (!id) {
          localStorage.setItem(guestKey, data);
        } else if (!first || loaded.pending || !loaded.remote ||
          loaded.saved?.selectedHouseId !== value.selectedHouseId) {
          const key = pendingKey(id);
          const persisted = JSON.parse(localStorage.getItem(key) ?? 'null');
          if (persisted?.updated_at !== latest?.updated_at) {
            localStorage.setItem(key + '-backup-' + Date.now(), data);
            storageFailed = true;
            conflict();
            return;
          }
          // Distinct microseconds keep the timestamp usable as a compare-and-swap token.
          const micros = crypto.getRandomValues(new Uint32Array(1))[0] % 1000;
          const stamp = new Date().toISOString().replace('Z', String(micros).padStart(3,'0') + 'Z');
          const entry = { base, importing, game_data: value, updated_at: stamp, previous: sending };
          localStorage.setItem(key, JSON.stringify(entry));
          latest = entry;
          queue.push(entry);
          if (first) void queue.flush();
        }
        last = data;
        storageFailed = false;
      } catch {
        storageFailed = true;
        report('Không thể lưu trên thiết bị. Hãy kiểm tra dung lượng và quyền lưu trữ.');
      }
    },
    flush: queue.flush,
    get canArchive() { return canArchive; },
    get pending() { return storageFailed || queue.pending; },
  };
}
