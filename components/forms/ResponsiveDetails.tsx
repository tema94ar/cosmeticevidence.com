'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/** <details> that is open on desktop and collapsed on mobile (≤ 900px) at first render. */
export function ResponsiveDetails({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (ref.current && window.matchMedia('(max-width: 900px)').matches) ref.current.open = false;
  }, []);
  return (
    <details ref={ref} className={className} open data-desktop-open>
      {children}
    </details>
  );
}
