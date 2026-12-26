import type { ArtVariant } from '@/lib/types';

/** Placeholder article illustrations in the brand palette (replaced by CMS images in stage 2). */

const V = '#5E17EB';
const V60 = '#9E74F3';
const V40 = '#BFA2F7';
const V20 = '#DFD1FB';
const V10 = '#EFE8FD';

function Svg({ children, id }: { children: React.ReactNode; id: string }) {
  return (
    <svg viewBox="0 0 360 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" data-art={id}>
      {children}
    </svg>
  );
}

function LightBg({ id }: { id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`ce-${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={V20} />
          <stop offset="1" stopColor="#F5F5F5" />
        </linearGradient>
      </defs>
      <rect width="360" height="240" fill={`url(#ce-${id}-bg)`} />
    </>
  );
}

function DarkBg({ id }: { id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`ce-${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#000000" />
          <stop offset="1" stopColor={V} />
        </linearGradient>
      </defs>
      <rect width="360" height="240" fill={`url(#ce-${id}-bg)`} />
    </>
  );
}

function Grid() {
  return (
    <g stroke={V20} strokeWidth="1">
      {Array.from({ length: 17 }).map((_, i) => (
        <line key={`v${i}`} x1={i * 22 + 4} y1="0" x2={i * 22 + 4} y2="240" />
      ))}
      {Array.from({ length: 11 }).map((_, i) => (
        <line key={`h${i}`} x1="0" y1={i * 22 + 10} x2="360" y2={i * 22 + 10} />
      ))}
    </g>
  );
}

export function ArticleArt({ variant }: { variant: ArtVariant }) {
  switch (variant) {
    case 'petri':
      return (
        <Svg id="petri">
          <defs>
            <linearGradient id="ce-art-petri-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={V40} />
              <stop offset="0.6" stopColor={V20} />
              <stop offset="1" stopColor={V10} />
            </linearGradient>
            <radialGradient id="ce-art-petri-dish" cx="0.45" cy="0.45" r="0.6">
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset="1" stopColor={V20} />
            </radialGradient>
          </defs>
          <rect width="360" height="240" fill="url(#ce-art-petri-bg)" />
          <circle cx="180" cy="120" r="96" fill={V60} opacity="0.55" />
          <circle cx="180" cy="120" r="88" fill="url(#ce-art-petri-dish)" />
          <circle cx="180" cy="120" r="74" fill="none" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.7" />
          <g fill="#7E45EF" opacity="0.8">
            <circle cx="150" cy="95" r="9" />
            <circle cx="210" cy="140" r="8" />
            <circle cx="165" cy="155" r="5" />
            <circle cx="200" cy="85" r="4" />
          </g>
        </Svg>
      );
    case 'flow':
      return (
        <Svg id="flow">
          <DarkBg id="flow" />
          <g fill="none" stroke={V40} strokeWidth="0.8" strokeDasharray="5 6" opacity="0.6">
            {Array.from({ length: 9 }).map((_, i) => (
              <path
                key={i}
                d={`M0 ${40 + i * 20}C90 ${30 + i * 22} 140 ${90 + i * 8} 180 ${100 + i * 5}S300 ${50 + i * 18} 360 ${40 + i * 20}`}
              />
            ))}
          </g>
          <circle cx="230" cy="125" r="62" fill="none" stroke="#FFFFFF" strokeWidth="1" strokeDasharray="3 4" opacity="0.75" />
          <circle cx="230" cy="125" r="3.5" fill="#FFFFFF" />
        </Svg>
      );
    case 'wave':
      return (
        <Svg id="wave">
          <LightBg id="wave" />
          <g fill="none" stroke={V} strokeWidth="0.9" opacity="0.7">
            <circle cx="210" cy="100" r="66" />
            <circle cx="215" cy="104" r="48" opacity="0.7" />
            <circle cx="220" cy="108" r="30" opacity="0.5" />
          </g>
          <path d="M20 170C80 175 110 130 170 150S280 140 360 120" fill="none" stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round" />
          <path d="M20 170C80 175 110 130 170 150S280 140 360 120" fill="none" stroke={V40} strokeWidth="1" strokeDasharray="2 3" />
        </Svg>
      );
    case 'chart':
      return (
        <Svg id="chart">
          <rect width="360" height="240" fill="#F5F5F5" />
          <Grid />
          <polyline
            points="30,180 80,160 115,172 165,95 205,120 255,80 300,98"
            fill="none"
            stroke={V}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <g fill="#FFFFFF" stroke={V} strokeWidth="2">
            {[
              [30, 180],
              [80, 160],
              [115, 172],
              [165, 95],
              [205, 120],
              [255, 80],
              [300, 98],
            ].map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r="4" />
            ))}
          </g>
        </Svg>
      );
    case 'shield':
      return (
        <Svg id="shield">
          <DarkBg id="shield" />
          <path
            d="M180 40l62 22v50c0 42-28 70-62 86-34-16-62-44-62-86V62z"
            fill="none"
            stroke={V40}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M150 122l22 22 42-48" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );
    case 'jar':
      return (
        <Svg id="jar">
          <LightBg id="jar" />
          <rect x="146" y="38" width="68" height="18" rx="3" fill="none" stroke={V} strokeWidth="2" />
          <rect x="124" y="56" width="112" height="140" rx="12" fill="#FFFFFF" fillOpacity="0.45" stroke={V} strokeWidth="2" />
          <g stroke={V60} strokeWidth="1.2">
            <line x1="140" y1="110" x2="220" y2="110" />
            <line x1="140" y1="130" x2="220" y2="130" />
            <line x1="140" y1="150" x2="220" y2="150" />
          </g>
          <path d="M236 90c22 0 32 14 32 32s-10 32-32 32" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />
        </Svg>
      );
    case 'sun':
      return (
        <Svg id="sun">
          <defs>
            <linearGradient id="ce-sun-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={V10} />
              <stop offset="1" stopColor={V60} />
            </linearGradient>
          </defs>
          <rect width="360" height="240" fill="url(#ce-sun-bg)" />
          <circle cx="180" cy="120" r="58" fill="none" stroke="#FFFFFF" strokeWidth="2" />
          <g stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round">
            {Array.from({ length: 16 }).map((_, i) => {
              const a = (i / 16) * Math.PI * 2;
              return (
                <line
                  key={i}
                  x1={180 + Math.cos(a) * 72}
                  y1={120 + Math.sin(a) * 72}
                  x2={180 + Math.cos(a) * 88}
                  y2={120 + Math.sin(a) * 88}
                />
              );
            })}
          </g>
        </Svg>
      );
    case 'bubbles':
      return (
        <Svg id="bubbles">
          <DarkBg id="bubbles" />
          <g fill="none" stroke={V40} strokeWidth="1.2">
            <circle cx="170" cy="120" r="64" />
            <circle cx="170" cy="120" r="40" opacity="0.6" />
            <circle cx="240" cy="78" r="24" />
            <circle cx="104" cy="84" r="16" />
            <circle cx="236" cy="168" r="20" />
          </g>
          <g fill="#FFFFFF">
            <circle cx="132" cy="120" r="3.5" />
            <circle cx="240" cy="78" r="3" />
            <circle cx="236" cy="168" r="3" />
            <circle cx="104" cy="84" r="2.5" />
          </g>
        </Svg>
      );
    case 'bars':
      return (
        <Svg id="bars">
          <rect width="360" height="240" fill={V10} />
          {[70, 110, 150, 190, 230, 270, 310].map((x, i) => {
            const h = [90, 120, 70, 140, 100, 130, 110][i];
            const top = 120 - h / 2;
            return (
              <g key={x}>
                <rect x={x - 12} y={top} width="24" height={h} rx="12" fill={i % 2 ? V60 : '#FFFFFF'} stroke={V60} strokeWidth="1.5" />
                <line x1={x - 6} y1="120" x2={x + 6} y2="120" stroke={i % 2 ? '#FFFFFF' : V} strokeWidth="1.5" />
              </g>
            );
          })}
        </Svg>
      );
    case 'lines':
    default:
      return (
        <Svg id="lines">
          <LightBg id="lines" />
          <g fill="none" stroke={V} strokeWidth="0.9" opacity="0.75">
            {Array.from({ length: 12 }).map((_, i) => {
              const x = 70 + i * 20;
              return <path key={i} d={`M${x} 10C${x - 18} 70 ${x + 18} 150 ${x - 6} 230`} />;
            })}
          </g>
          <line x1="30" y1="120" x2="330" y2="120" stroke="#FFFFFF" strokeWidth="2" opacity="0.8" />
        </Svg>
      );
  }
}
