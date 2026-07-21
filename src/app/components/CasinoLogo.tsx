export default function CasinoLogo({ className = "w-24 h-24" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 400 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* Gradients */}
        <linearGradient id="purpleGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>
        <linearGradient id="greenGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        <linearGradient id="redGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#dc2626" />
        </linearGradient>

        {/* Glow filters */}
        <filter id="neonGlow">
          <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
        <filter id="chipShadow">
          <feGaussianBlur in="SourceAlpha" stdDeviation="3"/>
          <feOffset dx="0" dy="2" result="offsetblur"/>
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.5"/>
          </feComponentTransfer>
          <feMerge>
            <feMergeNode/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      {/* Left Purple Poker Chip */}
      <g transform="translate(80, 100)" filter="url(#chipShadow)">
        {/* Chip base */}
        <circle cx="0" cy="0" r="45" fill="#1a0a2e" />
        <circle cx="0" cy="0" r="45" fill="url(#purpleGradient)" opacity="0.3" />

        {/* Chip border segments */}
        <circle cx="0" cy="0" r="45" stroke="url(#purpleGradient)" strokeWidth="3" fill="none" filter="url(#neonGlow)" />
        <circle cx="0" cy="0" r="37" stroke="url(#purpleGradient)" strokeWidth="1" fill="none" opacity="0.4" />

        {/* Chip dots around edge */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => {
          const x = Math.cos((angle * Math.PI) / 180) * 41;
          const y = Math.sin((angle * Math.PI) / 180) * 41;
          return <circle key={i} cx={x} cy={y} r="2.5" fill="#a855f7" opacity="0.8" />;
        })}

        {/* Ace of Spades symbol */}
        <g transform="scale(0.35) translate(-50, -60)">
          <path
            d="M 50 20 C 50 20, 30 40, 30 55 C 30 67, 38 75, 50 75 C 62 75, 70 67, 70 55 C 70 40, 50 20, 50 20 Z"
            fill="#a855f7"
            filter="url(#neonGlow)"
          />
          <path
            d="M 45 75 Q 40 85, 37 88 L 63 88 Q 60 85, 55 75"
            fill="#a855f7"
            filter="url(#neonGlow)"
          />
        </g>

        {/* A letter */}
        <text x="0" y="30" textAnchor="middle" fill="#a855f7" fontSize="28" fontWeight="bold" filter="url(#neonGlow)">A</text>
      </g>

      {/* Center Green Poker Chip */}
      <g transform="translate(200, 100)" filter="url(#chipShadow)">
        {/* Chip base */}
        <circle cx="0" cy="0" r="50" fill="#0a1f1a" />
        <circle cx="0" cy="0" r="50" fill="url(#greenGradient)" opacity="0.3" />

        {/* Chip border segments */}
        <circle cx="0" cy="0" r="50" stroke="url(#greenGradient)" strokeWidth="3.5" fill="none" filter="url(#neonGlow)" />
        <circle cx="0" cy="0" r="41" stroke="url(#greenGradient)" strokeWidth="1.5" fill="none" opacity="0.5" />

        {/* Chip dots around edge */}
        {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((angle, i) => {
          const x = Math.cos((angle * Math.PI) / 180) * 45;
          const y = Math.sin((angle * Math.PI) / 180) * 45;
          return <circle key={i} cx={x} cy={y} r="3" fill="#10b981" opacity="0.9" />;
        })}

        {/* Ace of Spades symbol - larger */}
        <g transform="scale(0.4) translate(-50, -65)">
          <path
            d="M 50 20 C 50 20, 30 40, 30 55 C 30 67, 38 75, 50 75 C 62 75, 70 67, 70 55 C 70 40, 50 20, 50 20 Z"
            fill="#10b981"
            filter="url(#neonGlow)"
          />
          <path
            d="M 45 75 Q 40 85, 37 88 L 63 88 Q 60 85, 55 75"
            fill="#10b981"
            filter="url(#neonGlow)"
          />
        </g>

        {/* A letter */}
        <text x="0" y="33" textAnchor="middle" fill="#10b981" fontSize="32" fontWeight="bold" filter="url(#neonGlow)">A</text>
      </g>

      {/* Right Red Poker Chip */}
      <g transform="translate(320, 100)" filter="url(#chipShadow)">
        {/* Chip base */}
        <circle cx="0" cy="0" r="45" fill="#1f0a0a" />
        <circle cx="0" cy="0" r="45" fill="url(#redGradient)" opacity="0.3" />

        {/* Chip border segments */}
        <circle cx="0" cy="0" r="45" stroke="url(#redGradient)" strokeWidth="3" fill="none" filter="url(#neonGlow)" />
        <circle cx="0" cy="0" r="37" stroke="url(#redGradient)" strokeWidth="1" fill="none" opacity="0.4" />

        {/* Chip dots around edge */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => {
          const x = Math.cos((angle * Math.PI) / 180) * 41;
          const y = Math.sin((angle * Math.PI) / 180) * 41;
          return <circle key={i} cx={x} cy={y} r="2.5" fill="#ef4444" opacity="0.8" />;
        })}

        {/* Ace of Hearts symbol */}
        <g transform="scale(0.35) translate(-50, -65)">
          <path
            d="M 50 75 L 30 45 C 30 45, 25 35, 30 28 C 35 21, 43 21, 50 28 C 57 21, 65 21, 70 28 C 75 35, 70 45, 70 45 Z"
            fill="#ef4444"
            filter="url(#neonGlow)"
          />
        </g>

        {/* A letter */}
        <text x="0" y="30" textAnchor="middle" fill="#ef4444" fontSize="28" fontWeight="bold" filter="url(#neonGlow)">A</text>
      </g>
    </svg>
  );
}
