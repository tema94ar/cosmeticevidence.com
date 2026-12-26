import type { ReactNode } from 'react';
import { RichTitle } from '@/components/ui';

/**
 * CE Typography & Editorial Text System 1.0 — one section heading for every page.
 *   label  → uppercase section label with a 22×2 violet rule
 *   title  → H1 (hero / issue / article) or H2 (sections); "*text*" = serif italic accent (image headings only)
 *   intro  → one or more paragraphs
 * Layouts: stack (A), split 60/40 (B), hero, issue, article, newsletter, compact.
 */
export type HeadingLayout = 'stack' | 'split' | 'hero' | 'issue' | 'article' | 'newsletter' | 'compact';

export function Heading({
  id,
  label,
  title,
  intro,
  layout = 'stack',
  as,
  dark = false,
  action,
  className = '',
}: {
  id?: string;
  label?: ReactNode;
  title?: string | ReactNode;
  intro?: string | string[];
  layout?: HeadingLayout;
  as?: 'h1' | 'h2' | 'h3';
  dark?: boolean;
  action?: ReactNode;
  className?: string;
}) {
  const H = as ?? (layout === 'hero' || layout === 'issue' || layout === 'article' ? 'h1' : 'h2');
  const paras = intro === undefined ? [] : Array.isArray(intro) ? intro : [intro];
  return (
    <header
      className={`ce-heading ce-heading--${layout}${dark ? ' ce-heading--dark' : ''}${action ? ' ce-heading--action' : ''} ${className}`}
    >
      <div className="ce-heading__main">
        {label && <p className="ce-heading__label">{label}</p>}
        {(title || paras.length > 0) && (
          <div className="ce-heading__body">
            {title && (
              <H id={id} className="ce-heading__title">
                {typeof title === 'string' ? <RichTitle text={title} /> : title}
              </H>
            )}
            {paras.length > 0 && (
              <div className="ce-heading__intro">
                {paras.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      {action && <div className="ce-heading__action">{action}</div>}
    </header>
  );
}
