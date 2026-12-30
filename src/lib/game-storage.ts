import { parseSave } from './parse-save';
import { supabase } from './supabase';
import { createSaveQueue } from './save-queue';
import type { UserAccount } from '@/components/game/AccountModal';
import type { GameSave } from '@/types/save';

const guestKey = 'don-tet-save-guest';
const importedKey = 'don-tet-guest-migrated-v1';
const legacyKey = (id: string) => 'don-tet-pending-' + id;

class SaveConflict extends Error {}
class SaveRejected extends Error {}

function readLegacy(id: string) {
  try {
    const raw = localStorage.getItem(legacyKey(id));
    return raw ? JSON.parse(raw) as {
      base?: string | null;
      importing?: boolean;
      game_data?: unknown;
      updated_at?: string;
      previous?: string;
    } : null;
  } catch {
    return null;
  }
}

function finishLegacy(id: string, imported: boolean) {
  try {
    if (imported) localStorage.setItem(importedKey, id);
    localStorage.removeItem(legacyKey(id));
  } catch {
    // Cloud access does not depend on browser storage.
  }
}

function readGuestForImport() {
  try {
    return localStorage.getItem(importedKey) ? null : localStorage.getItem(guestKey);
  } catch {
    return null;
  }
}

function normalizeRevision(stamp: string) {
  // PostgREST may omit trailing fractional zeroes and use +00:00.
  const fraction = stamp.match(/\.(\d+)/)?.[1] ?? '';
  return new Date(stamp).toISOString().slice(0, 19) + '.' + fraction.padEnd(6, '0') + 'Z';
}

export type Loaded = {
  account: UserAccount | null;
  saved?: GameSave;
  revision: string | null;
  importing: boolean;
};

export async function loadGame(id: string | null): Promise<Loaded> {
  if (!id) {
    const raw = localStorage.getItem(guestKey);
    return { account: null, saved: raw === null ? undefined : parseSave(JSON.parse(raw)),
      revision: null, importing: false };
  }

  const [profile, save] = await Promise.all([
    supabase.from('profiles').select('username, avatar').eq('id', id).maybeSingle(),
    supabase.from('game_saves').select('game_data, updated_at').eq('user_id', id).maybeSingle(),
  ]);
  if (profile.error || save.error) throw new Error('Không thể tải dữ liệu từ Supabase. Đã tạm dừng lưu.');

  const account = { id, username: profile.data?.username ?? 'Người chơi', avatar: profile.data?.avatar ?? '🧑' };
  const legacy = readLegacy(id);
  if (save.data) {
    const saved = parseSave(save.data.game_data);
    const revision = normalizeRevision(save.data.updated_at);
    finishLegacy(id, !!legacy?.importing && (legacy.updated_at === revision || legacy.previous === revision));
    return { account, saved, revision, importing: false };
  }

  // A legacy first save can initialize an empty account once.
  if (legacy?.base === null && legacy.game_data != null) {
    return { account, saved: parseSave(legacy.game_data), revision: null, importing: !!legacy.importing };
  }
  const guest = readGuestForImport();
  return { account, saved: guest === null ? undefined : parseSave(JSON.parse(guest)),
    revision: null, importing: guest !== null };
}

export function createStorage(loaded: Loaded, report: (message: string) => void) {
  const id = loaded.account?.id;
  let base = loaded.revision;
  let importing = loaded.importing;
  let unconfirmed: { revision: string; value: GameSave } | undefined;
  let last: string | undefined;
  let unsavedGuest: string | undefined;
  let requiresReload = false;

  const confirm = (revision: string) => {
    if (id && base === null) finishLegacy(id, importing);
    importing = false;
    base = revision;
    unconfirmed = undefined;
    report('');
  };

  const queue = createSaveQueue<GameSave>(async (value) => {
    if (!id) return;
    const table = supabase.from('game_saves');
    if (unconfirmed) {
      const { data, error } = await table.select('updated_at').eq('user_id', id).maybeSingle();
      if (error) throw error;
      const revision = data ? normalizeRevision(data.updated_at) : null;
      if (revision === unconfirmed.revision) {
        const alreadySaved = unconfirmed.value === value;
        confirm(revision);
        if (alreadySaved) return;
      } else if (revision !== base) {
        throw new SaveConflict();
      }
    }

    // Preserve the database's microsecond compare-and-swap token.
    const micros = crypto.getRandomValues(new Uint32Array(1))[0] % 1000;
    const revision = new Date().toISOString().replace('Z', String(micros).padStart(3, '0') + 'Z');
    const row = { user_id: id, updated_at: revision, game_data: value };
    const query = base === null ? table.insert(row) :
      table.update(row).eq('user_id', id).eq('updated_at', base);
    unconfirmed = { revision, value };
    const { data, error } = await query.select('updated_at').maybeSingle();
    if (error?.code === '23505' || (!error && !data)) throw new SaveConflict();
    if (error?.code === 'P0001') throw new SaveRejected();
    if (error) throw error;
    confirm(revision);
  }, error => {
    requiresReload = error instanceof SaveConflict || error instanceof SaveRejected;
    if (error instanceof SaveConflict) {
      report('Tiến trình tài khoản đã thay đổi trên thiết bị khác.');
    } else if (error instanceof SaveRejected) {
      report('Máy chủ từ chối thay đổi vừa thực hiện. Tải bản đã lưu của tài khoản để tiếp tục.');
    } else {
      report('Chưa kết nối được để lưu tiến trình lên tài khoản.');
    }
  });

  const saveGuest = (data: string) => {
    try {
      localStorage.setItem(guestKey, data);
      if (unsavedGuest !== undefined) report('');
      unsavedGuest = undefined;
      last = data;
    } catch {
      unsavedGuest = data;
      report('Không thể lưu trên thiết bị. Hãy kiểm tra dung lượng và quyền lưu trữ.');
    }
  };

  return {
    save(value: GameSave) {
      const data = JSON.stringify(value);
      if (requiresReload || (data === last && unsavedGuest === undefined)) return;
      if (!id) {
        saveGuest(data);
        return;
      }
      const first = last === undefined;
      if (!first || base === null || loaded.saved?.selectedHouseId !== value.selectedHouseId) {
        queue.push(value);
        if (first) void queue.flush();
      }
      last = data;
    },
    flush: queue.flush,
    async retry() {
      if (unsavedGuest !== undefined) saveGuest(unsavedGuest);
      if (!requiresReload) await queue.retry();
    },
    get requiresReload() { return requiresReload; },
    get pending() { return unsavedGuest !== undefined || queue.pending; },
  };
}
