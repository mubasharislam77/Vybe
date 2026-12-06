'use client';

import { useEffect, useSyncExternalStore } from 'react';

/**
 * Global "waiting on the server" state behind the VYBE loader.
 *
 * Two sources feed it:
 *  - navigations: started when a link is clicked or Next fetches a new
 *    route's payload, finished when the URL actually changes
 *    (see NavigationLoader);
 *  - user-initiated server actions, wrapped in `withLoader()` or
 *    `useLoaderWhile()`. Background actions (cart sync, checkout total
 *    previews) are deliberately not wrapped, so they never flash the loader.
 */

let pendingWork = 0;
let navTarget: string | null = null;
let navTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();

/** Give up on a navigation that never lands (offline, blocked, cancelled). */
const NAV_TIMEOUT_MS = 15_000;

function emit() {
  for (const l of listeners) l();
}

function isActive() {
  return pendingWork > 0 || navTarget !== null;
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useLoaderActive(): boolean {
  return useSyncExternalStore(subscribe, isActive, () => false);
}

/** Marks the start of a navigation to `target` (pathname + search). */
export function startNavigation(target: string) {
  navTarget = target;
  if (navTimer) clearTimeout(navTimer);
  navTimer = setTimeout(finishNavigation, NAV_TIMEOUT_MS);
  emit();
}

export function finishNavigation() {
  if (navTarget === null) return;
  navTarget = null;
  if (navTimer) clearTimeout(navTimer);
  navTimer = null;
  emit();
}

/** Starts a unit of server work; call the returned function (once) when it settles. */
export function beginWork(): () => void {
  pendingWork++;
  emit();
  let done = false;
  return () => {
    if (done) return;
    done = true;
    pendingWork = Math.max(0, pendingWork - 1);
    emit();
  };
}

/** Shows the loader while `promise` is pending. Returns the same result. */
export async function withLoader<T>(promise: Promise<T>): Promise<T> {
  const end = beginWork();
  try {
    return await promise;
  } finally {
    end();
  }
}

/** Shows the loader while `active` is true (e.g. a `useActionState` pending flag). */
export function useLoaderWhile(active: boolean) {
  useEffect(() => {
    if (!active) return;
    return beginWork();
  }, [active]);
}
