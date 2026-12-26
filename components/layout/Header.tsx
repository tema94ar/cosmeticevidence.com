'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { SiteSettings } from '@/lib/types';
import { IconArrow, Logo } from '@/components/ui';
import { Icon } from '@/components/ui/Icon';

export function Header({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname() ?? '/';
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <>
      <header className={`header${open ? ' header--open' : ''}`}>
        <div className="container header__inner">
          <Link href="/" className="header__logo">
            <Logo priority />
          </Link>

          <button
            type="button"
            className="header__burger"
            aria-expanded={open}
            aria-controls="main-nav"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
            <Icon name="menu" size={26} className="header__burger-open" />
            <Icon name="close" size={26} className="header__burger-close" />
          </button>

          <nav id="main-nav" className="header__nav" aria-label="Main">
            <ul className="header__list">
              {settings.nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="header__link"
                    aria-current={isActive(item.href) ? 'page' : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href={settings.headerCta.href} className="btn btn--commercial header__cta">
              <span>{settings.headerCta.label}</span>
              <IconArrow />
            </Link>
          </nav>
        </div>
      </header>
    </>
  );
}
