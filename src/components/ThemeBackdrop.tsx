import React from 'react';

/**
 * Full-bleed abstract mint-to-lime geometric wave backdrop inspired by the
 * app's emerald, mint, and chartreuse-lime theme palette.
 */
export const ThemeBackdrop: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none bg-[#116843]"
    >
      {/* Primary luminous mint -> leaf green -> chartreuse lime canvas */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(125deg, #2fc5a0 0%, #6dd984 48%, #daf479 100%)',
        }}
      />

      {/* Organic layered wave ribbons & geometric accents */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full"
      >
        <defs>
          <linearGradient id="waveDeep" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#127049" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#26a979" stopOpacity="0.18" />
          </linearGradient>
          <linearGradient id="waveLime" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#e6fb8e" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#94e37b" stopOpacity="0.24" />
          </linearGradient>
          <linearGradient id="orbGrad" x1="20%" y1="15%" x2="85%" y2="85%">
            <stop offset="0%" stopColor="#e8fc8c" />
            <stop offset="55%" stopColor="#5ed69c" />
            <stop offset="100%" stopColor="#1b8c6c" />
          </linearGradient>
          <filter id="orbShadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#0a422b" floodOpacity="0.28" />
          </filter>
        </defs>

        {/* Top-right luminous lime highlight wave */}
        <path
          d="M 620 0 C 780 180, 960 220, 1140 160 C 1270 115, 1365 55, 1440 85 L 1440 0 Z"
          fill="url(#waveLime)"
        />

        {/* Mid flowing emerald wave */}
        <path
          d="M 0 510 C 180 410, 320 560, 520 630 C 740 705, 860 470, 1110 475 C 1265 478, 1360 545, 1440 500 L 1440 900 L 0 900 Z"
          fill="url(#waveDeep)"
        />

        {/* Bottom-left soft lime wave */}
        <path
          d="M 0 545 C 145 485, 290 615, 425 745 C 510 825, 585 875, 650 900 L 0 900 Z"
          fill="url(#waveLime)"
        />

        {/* Secondary translucent mid-wave */}
        <path
          d="M 190 545 C 340 465, 505 460, 680 555 C 860 655, 1020 795, 1270 765 C 1345 756, 1405 730, 1440 710 L 1440 900 L 420 900 Z"
          fill="#157f54"
          fillOpacity="0.16"
        />

        {/* Concentric geometric diamonds (left) */}
        <g transform="translate(185, 520) rotate(45)" fill="none" stroke="#0d5b3b" strokeOpacity="0.22" strokeWidth="1.75">
          <rect x="-105" y="-105" width="210" height="210" />
          <rect x="-78" y="-78" width="156" height="156" />
          <rect x="-51" y="-51" width="102" height="102" />
          <rect x="-24" y="-24" width="48" height="48" />
        </g>

        {/* Concentric geometric diamonds (top right) */}
        <g transform="translate(1185, 255) rotate(45)" fill="none" stroke="#116843" strokeOpacity="0.18" strokeWidth="1.75">
          <rect x="-105" y="-105" width="210" height="210" />
          <rect x="-78" y="-78" width="156" height="156" />
          <rect x="-51" y="-51" width="102" height="102" />
          <rect x="-24" y="-24" width="48" height="48" />
        </g>

        {/* Concentric geometric diamonds (bottom center) */}
        <g transform="translate(685, 765) rotate(45)" fill="none" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="1.5">
          <rect x="-70" y="-70" width="140" height="140" />
          <rect x="-48" y="-48" width="96" height="96" />
          <rect x="-26" y="-26" width="52" height="52" />
        </g>

        {/* Crisp white chevron rows (top-left) */}
        <g fill="none" stroke="#ffffff" strokeOpacity="0.65" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          {[0, 1, 2, 3].map((row) =>
            [0, 1, 2, 3, 4, 5].map((col) => {
              const x = 68 + col * 24;
              const y = 112 + row * 18;
              return (
                <path
                  key={`tl-${row}-${col}`}
                  d={`M ${x} ${y + 5} L ${x + 5} ${y} L ${x + 10} ${y + 5}`}
                />
              );
            })
          )}
        </g>

        {/* Crisp white chevron rows (bottom-right) */}
        <g fill="none" stroke="#ffffff" strokeOpacity="0.65" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          {[0, 1, 2, 3].map((row) =>
            [0, 1, 2, 3, 4, 5].map((col) => {
              const x = 1215 + col * 24;
              const y = 765 + row * 18;
              return (
                <path
                  key={`br-${row}-${col}`}
                  d={`M ${x} ${y + 5} L ${x + 5} ${y} L ${x + 10} ${y + 5}`}
                />
              );
            })
          )}
        </g>

        {/* Crisp white dot grid (top-right) */}
        <g fill="#ffffff" fillOpacity="0.72">
          {[0, 1, 2].map((row) =>
            [0, 1, 2, 3, 4, 5, 6].map((col) => (
              <circle key={`dot-${row}-${col}`} cx={1070 + col * 32} cy={104 + row * 24} r="3" />
            ))
          )}
        </g>

        {/* Subtle 3D teal-to-lime accent spheres matching theme artwork */}
        <circle cx="315" cy="215" r="24" fill="url(#orbGrad)" filter="url(#orbShadow)" opacity="0.88" />
        <circle cx="405" cy="730" r="22" fill="url(#orbGrad)" filter="url(#orbShadow)" opacity="0.85" />
        <circle cx="1270" cy="610" r="32" fill="url(#orbGrad)" filter="url(#orbShadow)" opacity="0.88" />
      </svg>

      {/* Subtle forest-green edge vignette tying back to the #116843 outer frame */}
      <div
        className="absolute inset-0"
        style={{
          boxShadow: 'inset 0 0 90px rgba(10, 66, 43, 0.28)',
        }}
      />
    </div>
  );
};
