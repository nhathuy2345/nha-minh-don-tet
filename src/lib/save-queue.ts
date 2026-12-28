export interface Snapshot {
  game_data: unknown;
  updated_at: string;
}

export class SaveConflict extends Error {}

export function selectSave(remote: Snapshot | null, pending: Snapshot & { base: string | null } | null) {
  if (!pending) return remote?.game_data;
  if (pending.updated_at === remote?.updated_at) return remote.game_data;
  if (pending.base !== (remote?.updated_at ?? null)) throw new SaveConflict();
  return pending.game_data;
}

// Only one request may be in flight. Keep the newest snapshot while it runs.
export function createSaveQueue<T>(
  send: (value: T) => Promise<void>,
  report: (error: unknown) => void,
  delay = 650
) {
  let latest: T | undefined;
  let running: Promise<void> | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let blocked = false;
  async function flush(): Promise<void> {
    clearTimeout(timer);
    if (running) return running;
    if (blocked || latest === undefined) return;
    running = (async () => {
      while (latest !== undefined) {
        const value = latest;
        latest = undefined;
        try {
          await send(value);
        } catch (error) {
          latest ??= value;
          blocked = true;
          report(error);
          break;
        }
      }
    })();
    try { await running; } finally { running = undefined; }
  }
  return {
    push(value: T) {
      latest = value;
      clearTimeout(timer);
      timer = setTimeout(flush, delay);
    },
    flush,
    retry() { blocked = false; return flush(); },
    get pending() { return blocked || latest !== undefined || !!running; },
  };
}
