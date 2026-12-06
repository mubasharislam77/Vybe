'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { finishNavigation, startNavigation, useLoaderActive } from './loader-store';
import { VybeLoader } from './VybeLoader';

/** Don't show anything for work that finishes faster than this: no flashes. */
const BAR_DELAY_MS = 120;
/** Escalate from the thin bar to the logo overlay only for genuinely slow waits. */
const OVERLAY_DELAY_MS = 400;
/** Once the overlay is up, keep it long enough to read as intentional, not a flicker. */
const OVERLAY_MIN_MS = 350;

function currentUrl() {
  return window.location.pathname + window.location.search;
}

/** pathname+search of a same-origin URL, minus Next's internal cache-busting param. */
function routeKey(url: URL) {
  const params = new URLSearchParams(url.search);
  params.delete('_rsc');
  const qs = params.toString();
  return url.pathname + (qs ? `?${qs}` : '');
}

function headerValue(headers: HeadersInit | undefined, name: string): string | null {
  if (!headers) return null;
  if (headers instanceof Headers) return headers.get(name);
  const lower = name.toLowerCase();
  const entries = Array.isArray(headers) ? headers : Object.entries(headers);
  for (const [k, v] of entries) if (k.toLowerCase() === lower) return String(v);
  return null;
}

export function NavigationLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const active = useLoaderActive();

  const [barVisible, setBarVisible] = useState(false);
  const [barDone, setBarDone] = useState(false);
  const [overlayVisible, setOverlayVisible] = useState(false);
  const overlayShownAt = useRef(0);

  // A committed URL change means the new page is on screen.
  useEffect(() => {
    finishNavigation();
  }, [pathname, searchParams]);

  // Detect navigations: link clicks, plus programmatic router.push/replace
  // (spotted as Next fetching a different route's payload).
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a');
      if (!a || !a.href || a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      const key = routeKey(url);
      if (key === currentUrl()) return; // same page, or an in-page #anchor
      startNavigation(key);
    }
    document.addEventListener('click', onClick);

    const originalFetch = window.fetch;
    window.fetch = function patchedFetch(input: RequestInfo | URL, init?: RequestInit) {
      try {
        const headers = init?.headers ?? (input instanceof Request ? input.headers : undefined);
        const isRsc = headerValue(headers, 'RSC') === '1';
        const isPrefetch = headerValue(headers, 'Next-Router-Prefetch') !== null;
        if (isRsc && !isPrefetch) {
          const raw = input instanceof Request ? input.url : String(input);
          const url = new URL(raw, window.location.href);
          const key = routeKey(url);
          if (url.origin === window.location.origin && key !== currentUrl()) startNavigation(key);
        }
      } catch {
        // Never let loader bookkeeping break a request.
      }
      return originalFetch.call(window, input, init);
    } as typeof window.fetch;

    return () => {
      document.removeEventListener('click', onClick);
      window.fetch = originalFetch;
    };
  }, []);

  // Drive the two visual stages from the single active flag.
  useEffect(() => {
    if (active) {
      setBarDone(false);
      const barT = setTimeout(() => setBarVisible(true), BAR_DELAY_MS);
      const overlayT = setTimeout(() => {
        overlayShownAt.current = Date.now();
        setOverlayVisible(true);
      }, OVERLAY_DELAY_MS);
      return () => {
        clearTimeout(barT);
        clearTimeout(overlayT);
      };
    }

    // Finished: complete the bar, then fade everything out.
    setBarDone(true);
    const hideOverlayIn = Math.max(0, OVERLAY_MIN_MS - (Date.now() - overlayShownAt.current));
    const overlayT = setTimeout(() => setOverlayVisible(false), overlayShownAt.current ? hideOverlayIn : 0);
    const barT = setTimeout(() => {
      setBarVisible(false);
      setBarDone(false);
      overlayShownAt.current = 0;
    }, 450);
    return () => {
      clearTimeout(overlayT);
      clearTimeout(barT);
    };
  }, [active]);

  return (
    <>
      {/* Top progress bar */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-x-0 top-0 z-[80] h-[3px] transition-opacity duration-300 ${
          barVisible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className={`h-full bg-burgundy shadow-[0_0_10px_rgba(107,36,56,0.6)] ${
            !barVisible
              ? 'w-0'
              : barDone
                ? 'w-full transition-[width] duration-200 ease-out'
                : 'w-[85%] transition-[width] duration-[8000ms] ease-[cubic-bezier(0.1,0.7,0.2,1)]'
          }`}
        />
      </div>

      {/* Logo overlay for slower waits */}
      <div
        className={`fixed inset-0 z-[75] flex items-center justify-center bg-ivory/70 backdrop-blur-[3px] transition-opacity duration-300 motion-reduce:transition-none ${
          overlayVisible ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!overlayVisible}
      >
        {overlayVisible && (
          <div className="rounded-2xl bg-ivory px-10 py-8 shadow-[0_24px_60px_-20px_rgba(23,23,23,0.35)] ring-1 ring-ink/5">
            <VybeLoader />
          </div>
        )}
      </div>

      <div role="status" aria-live="polite" className="sr-only">
        {overlayVisible ? 'Loading' : ''}
      </div>
    </>
  );
}
