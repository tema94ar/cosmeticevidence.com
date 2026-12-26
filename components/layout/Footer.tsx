import Link from 'next/link';
import type { SiteSettings } from '@/lib/types';
import { Logo } from '@/components/ui';

export function Footer({ settings }: { settings: SiteSettings }) {
  const f = settings.footer;
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__about">
            <Logo tone="light" />
            <p className="footer__text">
              {f.tagline}
              <br />
              {f.text}
            </p>
          </div>
          {f.columns.map((col) => (
            <nav key={col.title} className="footer__col" aria-label={col.title}>
              <h2 className="footer__title">{col.title}</h2>
              <ul>
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="footer__bottom">
          <p>{f.copyright}</p>
          <p>{f.disclaimer}</p>
        </div>
      </div>
    </footer>
  );
}
