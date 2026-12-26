'use client';

import { useEffect, useRef } from 'react';

/**
 * Cloudflare Turnstile (spam protection), rendered only when
 * NEXT_PUBLIC_TURNSTILE_SITE_KEY is set. "interaction-only": invisible for most visitors,
 * shows a checkbox only when Cloudflare is unsure. Adds a hidden "cf-turnstile-response"
 * input to the surrounding form; WordPress verifies it (CE_TURNSTILE_SECRET).
 */
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? '';
const SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  remove: (id: string) => void;
  reset: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let loader: Promise<TurnstileApi | undefined> | null = null;
function loadTurnstile() {
  loader ??= new Promise((resolve) => {
    if (window.turnstile) return resolve(window.turnstile);
    const s = document.createElement('script');
    s.src = SRC;
    s.async = true;
    s.defer = true;
    s.onload = () => resolve(window.turnstile);
    s.onerror = () => resolve(undefined);
    document.head.appendChild(s);
  });
  return loader;
}

export function Turnstile({ resetKey = 0 }: { resetKey?: number }) {
  const el = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);

  useEffect(() => {
    if (!SITE_KEY || !el.current) return;
    let cancelled = false;
    loadTurnstile().then((api) => {
      if (cancelled || !api || !el.current || widget.current) return;
      widget.current = api.render(el.current, { sitekey: SITE_KEY, appearance: 'interaction-only', theme: 'light' });
    });
    return () => {
      cancelled = true;
      if (widget.current && window.turnstile) window.turnstile.remove(widget.current);
      widget.current = null;
    };
  }, []);

  useEffect(() => {
    if (resetKey && widget.current && window.turnstile) window.turnstile.reset(widget.current);
  }, [resetKey]);

  if (!SITE_KEY) return null;
  return <div ref={el} className="turnstile" />;
}
