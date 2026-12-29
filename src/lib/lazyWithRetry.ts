import { lazy, type ComponentType } from "react";

const RELOAD_KEY = "tha_chunk_reload_at";
const RELOAD_COOLDOWN_MS = 15_000;

/**
 * Triggers a single safe hard reload if a lazy route chunk went stale after a deploy.
 * Returns true if a reload was initiated, false if skipped to prevent reload loops.
 */
export function triggerChunkRecoveryReload(): boolean {
  try {
    const now = Date.now();
    const last = Number(window.sessionStorage.getItem(RELOAD_KEY) || "0");
    if (Number.isFinite(last) && now - last < RELOAD_COOLDOWN_MS) {
      return false;
    }
    window.sessionStorage.setItem(RELOAD_KEY, String(now));
    window.location.reload();
    return true;
  } catch {
    return false;
  }
}

export function isChunkLoadError(err: unknown): boolean {
  if (!err) return false;
  const msg = err instanceof Error ? err.message : String(err);
  return /Failed to fetch dynamically imported module|Loading chunk|ChunkLoadError|Importing a module script failed|text\/html/i.test(msg);
}

/**
 * Wraps React.lazy so a stale hashed JS chunk automatically reloads once
 * instead of rendering a blank white screen.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function lazyWithRetry<T extends ComponentType<any>>(
  importer: () => Promise<{ default: T }>
) {
  return lazy(() =>
    importer().catch((err) => {
      if (isChunkLoadError(err) && triggerChunkRecoveryReload()) {
        return new Promise<{ default: T }>(() => {});
      }
      throw err;
    })
  );
}
