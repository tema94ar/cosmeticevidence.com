import type { Cover } from '@/lib/types';
import { RichTitle } from '@/components/ui';

/**
 * Magazine cover. Art is drawn in SVG as a placeholder;
 * in stage 2 a cover image from the CMS can replace <CoverArt />.
 */
export function IssueCover({
  cover,
  size = 'md',
  className = '',
  decorative = false,
}: {
  cover: Cover;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  decorative?: boolean;
}) {
  return (
    <div
      className={`cover cover--${cover.variant} cover--${size} ${className}`}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : `Cover of issue ${cover.number}: ${cover.title.replace(/\*/g, '')}`}
      aria-hidden={decorative || undefined}
    >
      <CoverArt variant={cover.variant} />
      <div className="cover__content" aria-hidden="true">
        <div className="cover__top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="cover__logo"
            src={cover.variant === 'light' ? '/logo.png' : cover.variant === 'violet' ? '/logo-mono-white.png' : '/logo-white.png'}
            alt=""
            width={640}
            height={248}
            loading="lazy"
          />
          <span className="cover__num">{cover.number}</span>
        </div>
        <div className="cover__bottom">
          <span className="cover__kicker">{cover.kicker}</span>
          <span className="cover__title">
            <RichTitle text={cover.title} />
          </span>
          <span className="cover__text">{cover.text}</span>
          <span className="cover__foot">
            <span>{cover.date}</span>
            <span>{cover.tags}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

function CoverArt({ variant }: { variant: Cover['variant'] }) {
  if (variant === 'dark') {
    return (
      <svg className="cover__art" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id="ce-dark-glow" cx="0.55" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#9E74F3" stopOpacity="0.9" />
            <stop offset="0.45" stopColor="#5E17EB" stopOpacity="0.75" />
            <stop offset="1" stopColor="#1a0547" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="ce-dark-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#9E74F3" />
            <stop offset="1" stopColor="#5E17EB" />
          </linearGradient>
        </defs>
        <rect width="300" height="400" fill="#000000" />
        <circle cx="215" cy="175" r="118" fill="url(#ce-dark-glow)" />
        <circle cx="215" cy="175" r="122" fill="none" stroke="url(#ce-dark-ring)" strokeWidth="16" opacity="0.9" />
        <g fill="none" stroke="#BFA2F7" strokeWidth="0.7" opacity="0.55">
          <ellipse cx="215" cy="175" rx="98" ry="92" />
          <ellipse cx="220" cy="180" rx="78" ry="70" transform="rotate(-18 220 180)" />
          <ellipse cx="210" cy="172" rx="60" ry="102" transform="rotate(30 210 172)" />
        </g>
      </svg>
    );
  }
  if (variant === 'light') {
    return (
      <svg className="cover__art" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <rect width="300" height="400" fill="#EFE8FD" />
        <g stroke="#DFD1FB" strokeWidth="0.6">
          {Array.from({ length: 14 }).map((_, i) => (
            <line key={i} x1={i * 22 + 8} y1="0" x2={i * 22 - 12} y2="400" />
          ))}
        </g>
        <circle cx="190" cy="170" r="95" fill="#DFD1FB" opacity="0.8" />
        <g fill="none" stroke="#5E17EB" strokeWidth="0.9">
          <circle cx="190" cy="170" r="78" />
          <circle cx="200" cy="175" r="52" opacity="0.5" />
          <circle cx="205" cy="178" r="30" opacity="0.35" />
        </g>
        <path d="M30 250C90 240 110 190 160 200S240 140 300 125" fill="none" stroke="#5E17EB" strokeWidth="2.2" />
        <g fill="none" stroke="#5E17EB" strokeWidth="0.6" opacity="0.5">
          <path d="M40 262C95 250 120 205 165 212S245 155 300 140" />
          <path d="M50 274C100 262 128 220 170 226S250 172 300 158" />
        </g>
      </svg>
    );
  }
  return (
    <svg className="cover__art" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="ce-violet-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5E17EB" />
          <stop offset="1" stopColor="#7E45EF" />
        </linearGradient>
      </defs>
      <rect width="300" height="400" fill="url(#ce-violet-bg)" />
      <g fill="none" stroke="#ffffff" strokeWidth="0.6" opacity="0.35">
        {Array.from({ length: 12 }).map((_, i) => (
          <circle key={i} cx="40" cy="-60" r={140 + i * 26} />
        ))}
      </g>
      <g fill="none" stroke="#ffffff" strokeWidth="0.8" opacity="0.7">
        <circle cx="185" cy="185" r="80" />
        <circle cx="185" cy="185" r="45" opacity="0.6" />
        <line x1="185" y1="95" x2="185" y2="275" opacity="0.5" />
        <line x1="95" y1="185" x2="275" y2="185" opacity="0.5" />
      </g>
      <circle cx="185" cy="185" r="3.5" fill="#ffffff" />
    </svg>
  );
}
