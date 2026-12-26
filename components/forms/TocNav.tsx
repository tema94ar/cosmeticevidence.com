'use client';

import { useEffect, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { ResponsiveDetails } from '@/components/forms/ResponsiveDetails';

/**
 * "In this article": anchor navigation generated from H2 ids.
 * Desktop: sticky list; mobile: <details> disclosure. Active item: aria-current="location".
 */
export function TocNav({ title, items }: { title: string; items: { id: string; text: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-110px 0px -60% 0px' },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [items]);

  return (
    <nav aria-label={title} className="toc ce-toc" data-toc>
      <ResponsiveDetails className="ce-disclosure toc__details">
        <summary className="toc__title">
          <span>{title}</span>
          <Icon name="chevron-down" size={18} className="toc__chevron" />
        </summary>
        <ol>
          {items.map((h) => (
            <li key={h.id}>
              <a href={`#${h.id}`} aria-current={active === h.id ? 'location' : undefined} onClick={() => setActive(h.id)}>
                {h.text}
              </a>
            </li>
          ))}
        </ol>
      </ResponsiveDetails>
    </nav>
  );
}
