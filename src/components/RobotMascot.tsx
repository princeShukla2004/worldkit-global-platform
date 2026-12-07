import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

interface RobotMascotProps {
  className?: string;
}

export function RobotMascot({ className = '' }: RobotMascotProps) {
  const { reducedMotion } = useApp();
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);

  const [isBlinking, setIsBlinking] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [waving, setWaving] = useState(false);

  // Smooth spring-driven cursor tracking for head & eyes
  const rawEyeX = useMotionValue(0);
  const rawEyeY = useMotionValue(0);
  const rawHeadTilt = useMotionValue(0);

  const eyeX = useSpring(rawEyeX, { stiffness: 180, damping: 20 });
  const eyeY = useSpring(rawEyeY, { stiffness: 180, damping: 20 });
  const headTilt = useSpring(rawHeadTilt, { stiffness: 120, damping: 18 });

  // Natural blinking schedule (occasional single & double blinks)
  useEffect(() => {
    if (reducedMotion) return;
    let timeoutId: ReturnType<typeof setTimeout>;
    let innerId: ReturnType<typeof setTimeout>;

    const scheduleBlink = () => {
      const delay = 2400 + Math.random() * 2600;
      timeoutId = setTimeout(() => {
        setIsBlinking(true);
        innerId = setTimeout(() => {
          setIsBlinking(false);
          // Occasional quick double-blink (~25% chance)
          if (Math.random() < 0.25) {
            setTimeout(() => {
              setIsBlinking(true);
              setTimeout(() => setIsBlinking(false), 110);
            }, 130);
          }
          scheduleBlink();
        }, 125);
      }, delay);
    };

    scheduleBlink();
    return () => {
      clearTimeout(timeoutId);
      clearTimeout(innerId);
    };
  }, [reducedMotion]);

  // Occasional cursor tracking: follows cursor smoothly, relaxes back to center after inactivity
  useEffect(() => {
    if (reducedMotion) {
      rawEyeX.set(0);
      rawEyeY.set(0);
      rawHeadTilt.set(0);
      return;
    }

    let idleResetTimer: ReturnType<typeof setTimeout>;
    let lastActiveWindow = true;

    // Periodically toggle attention so tracking feels organic and occasional
    const attentionInterval = setInterval(() => {
      lastActiveWindow = Math.random() > 0.25;
      if (!lastActiveWindow) {
        rawEyeX.set(0);
        rawEyeY.set(0);
        rawHeadTilt.set(0);
      }
    }, 5500);

    const handlePointerMove = (e: PointerEvent) => {
      if (!containerRef.current || !lastActiveWindow) return;
      const rect = containerRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const dx = e.clientX - centerX;
      const dy = e.clientY - centerY;
      const dist = Math.hypot(dx, dy) || 1;
      const clamped = Math.min(1, dist / 360);

      const nx = (dx / dist) * clamped;
      const ny = (dy / dist) * clamped;

      rawEyeX.set(nx * 5.5);
      rawEyeY.set(ny * 3.5);
      rawHeadTilt.set(nx * 7);

      clearTimeout(idleResetTimer);
      idleResetTimer = setTimeout(() => {
        rawEyeX.set(0);
        rawEyeY.set(0);
        rawHeadTilt.set(0);
      }, 2800);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      clearTimeout(idleResetTimer);
      clearInterval(attentionInterval);
    };
  }, [reducedMotion, rawEyeX, rawEyeY, rawHeadTilt]);

  const handleClick = () => {
    setWaving(true);
    setTimeout(() => {
      setWaving(false);
      navigate('/ai-assistant');
    }, 320);
  };

  return (
    <div
      ref={containerRef}
      className={`inline-flex items-center gap-3 select-none ${className}`}
    >
      <motion.button
        type="button"
        onClick={handleClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        aria-label="WORLDKIT Assistant Mascot — open AI Assistant"
        whileHover={reducedMotion ? undefined : { scale: 1.06 }}
        whileTap={reducedMotion ? undefined : { scale: 0.96 }}
        className="group relative flex items-center gap-3 rounded-2xl border border-blue-500/35 bg-[#070D20]/95 px-3.5 py-2.5 text-start shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
      >
        {/* Animated SVG Robot Mascot */}
        <motion.div
          animate={
            reducedMotion
              ? undefined
              : {
                  y: waving ? [0, -8, 0] : [0, -4.5, 0],
                }
          }
          transition={
            waving
              ? { duration: 0.35, ease: 'easeOut' }
              : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
          }
          className="relative shrink-0"
        >
          <svg
            width="54"
            height="62"
            viewBox="0 0 88 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="wkBotShell" x1="16" y1="8" x2="72" y2="88" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#F8FAFC" />
                <stop offset="55%" stopColor="#CBD5E1" />
                <stop offset="100%" stopColor="#94A3B8" />
              </linearGradient>
              <linearGradient id="wkBotAccent" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="100%" stopColor="#7C3AED" />
              </linearGradient>
              <linearGradient id="wkBotVisor" x1="20" y1="22" x2="68" y2="48" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#09122A" />
                <stop offset="100%" stopColor="#030712" />
              </linearGradient>
            </defs>

            {/* Hover Shadow */}
            <motion.ellipse
              cx="44"
              cy="94"
              rx="18"
              ry="3.5"
              fill="#3B82F6"
              opacity={0.22}
              animate={reducedMotion ? undefined : { scaleX: [1, 0.86, 1], opacity: [0.24, 0.14, 0.24] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '44px 94px' }}
            />

            {/* Left Arm */}
            <motion.g
              animate={
                reducedMotion
                  ? undefined
                  : waving
                    ? { rotate: [0, -28, 12, 0] }
                    : { rotate: [0, -4, 0] }
              }
              transition={
                waving
                  ? { duration: 0.4 }
                  : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
              }
              style={{ transformOrigin: '20px 60px' }}
            >
              <rect x="10" y="56" width="9" height="20" rx="4.5" fill="url(#wkBotShell)" />
              <circle cx="14.5" cy="57" r="3.5" fill="#475569" />
            </motion.g>

            {/* Right Arm (waves on hover/click) */}
            <motion.g
              animate={
                reducedMotion
                  ? undefined
                  : isHovered || waving
                    ? { rotate: [0, -34, -14, -32, 0] }
                    : { rotate: [0, 4, 0] }
              }
              transition={
                isHovered || waving
                  ? { duration: 0.9, repeat: isHovered ? Infinity : 0, ease: 'easeInOut' }
                  : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
              }
              style={{ transformOrigin: '68px 60px' }}
            >
              <rect x="69" y="56" width="9" height="20" rx="4.5" fill="url(#wkBotShell)" />
              <circle cx="73.5" cy="57" r="3.5" fill="#475569" />
            </motion.g>

            {/* Torso with subtle idle breathing */}
            <motion.g
              animate={
                reducedMotion
                  ? undefined
                  : { scaleY: [1, 1.03, 1], scaleX: [1, 1.015, 1] }
              }
              transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '44px 72px' }}
            >
              <rect x="24" y="54" width="40" height="30" rx="14" fill="url(#wkBotShell)" />
              {/* Titanium Neck Collar */}
              <rect x="33" y="51" width="22" height="5" rx="2.5" fill="#334155" />
              {/* Chest Energy Core */}
              <motion.circle
                cx="44"
                cy="69"
                r="6.5"
                fill="url(#wkBotAccent)"
                animate={reducedMotion ? undefined : { opacity: [0.8, 1, 0.8], scale: [0.96, 1.06, 0.96] }}
                transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                style={{ transformOrigin: '44px 69px' }}
              />
              <circle cx="44" cy="69" r="2.6" fill="#E0F2FE" />
            </motion.g>

            {/* Head Group with Cursor Tilt */}
            <motion.g
              style={{
                rotate: headTilt,
                transformOrigin: '44px 44px',
              }}
            >
              {/* Antenna */}
              <line x1="44" y1="15" x2="44" y2="6" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" />
              <motion.circle
                cx="44"
                cy="5"
                r="3.6"
                fill="#38BDF8"
                animate={reducedMotion ? undefined : { opacity: [0.75, 1, 0.75] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              />

              {/* Head Shell */}
              <rect x="17" y="15" width="54" height="38" rx="18" fill="url(#wkBotShell)" />
              {/* Side Ear Pods */}
              <rect x="13" y="28" width="5" height="12" rx="2.5" fill="#475569" />
              <rect x="70" y="28" width="5" height="12" rx="2.5" fill="#475569" />

              {/* Dark Glass Visor */}
              <rect x="22" y="21" width="44" height="26" rx="11" fill="url(#wkBotVisor)" stroke="#38BDF8" strokeOpacity="0.35" strokeWidth="1" />

              {/* Blinking & Cursor-Tracking Eyes */}
              <motion.g style={{ x: eyeX, y: eyeY }}>
                <motion.rect
                  x="31"
                  y="29"
                  width="7"
                  height="10"
                  rx="3.5"
                  fill="#38BDF8"
                  animate={{
                    scaleY: isBlinking ? 0.12 : isHovered ? 0.85 : 1,
                  }}
                  transition={{ duration: 0.09 }}
                  style={{ transformOrigin: '34.5px 34px' }}
                />
                <motion.rect
                  x="50"
                  y="29"
                  width="7"
                  height="10"
                  rx="3.5"
                  fill="#38BDF8"
                  animate={{
                    scaleY: isBlinking ? 0.12 : isHovered ? 0.85 : 1,
                  }}
                  transition={{ duration: 0.09 }}
                  style={{ transformOrigin: '53.5px 34px' }}
                />
                {/* Crisp Eye Highlights */}
                {!isBlinking && (
                  <>
                    <circle cx="33" cy="31.5" r="1.1" fill="#FFFFFF" opacity="0.9" />
                    <circle cx="52" cy="31.5" r="1.1" fill="#FFFFFF" opacity="0.9" />
                  </>
                )}
              </motion.g>
            </motion.g>
          </svg>
        </motion.div>

        <div className="pe-1">
          <p className="text-[11px] font-medium text-blue-300">WORLDKIT Companion</p>
          <p className="font-display text-xs font-semibold text-white group-hover:text-sky-300 transition-colors">
            Ask AI Assistant →
          </p>
        </div>
      </motion.button>
    </div>
  );
}
