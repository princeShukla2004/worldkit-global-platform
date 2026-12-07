import { motion } from 'motion/react';

interface WorldkitLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  animated?: boolean;
}

export function WorldkitLogo({
  size = 'md',
  showWordmark = true,
  animated = true,
}: WorldkitLogoProps) {
  const dim = size === 'sm' ? 28 : size === 'lg' ? 44 : 34;

  return (
    <span className="inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0">
      <svg
        width={dim}
        height={dim}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <radialGradient id="wkSphereGrad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="48%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#4C1D95" />
          </radialGradient>
          <linearGradient id="wkRingGradA" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="50%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
          <linearGradient id="wkRingGradB" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#A78BFA" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.25" />
          </linearGradient>
        </defs>

        {/* Core 3D Globe */}
        <circle cx="32" cy="32" r="16.5" fill="url(#wkSphereGrad)" />
        {/* Subtle latitude / longitude meridians */}
        <ellipse
          cx="32"
          cy="32"
          rx="8"
          ry="16.5"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="1.1"
        />
        <line
          x1="15.5"
          y1="32"
          x2="48.5"
          y2="32"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="1.1"
        />
        <ellipse
          cx="32"
          cy="25"
          rx="14.5"
          ry="4.2"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth="0.9"
        />

        {/* Secondary tilted orbital ring */}
        <ellipse
          cx="32"
          cy="32"
          rx="27"
          ry="10"
          transform="rotate(24 32 32)"
          stroke="url(#wkRingGradB)"
          strokeWidth="1.6"
        />

        {/* Primary tilted orbital ring */}
        <motion.g
          animate={animated ? { rotate: [0, 360] } : undefined}
          transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
          style={{ transformOrigin: '32px 32px' }}
        >
          <ellipse
            cx="32"
            cy="32"
            rx="28"
            ry="10.5"
            transform="rotate(-24 32 32)"
            stroke="url(#wkRingGradA)"
            strokeWidth="2.2"
          />
          <circle cx="57" cy="21" r="2.6" fill="#38BDF8" />
        </motion.g>
      </svg>

      {showWordmark && (
        <span
          className={`font-display font-bold tracking-tight text-slate-900 dark:text-white ${
            size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg'
          }`}
        >
          WORLD<span className="text-blue-600 dark:text-blue-400">KIT</span>
        </span>
      )}
    </span>
  );
}
