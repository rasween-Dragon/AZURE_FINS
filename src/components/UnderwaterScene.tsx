import { useEffect, useRef, type CSSProperties } from 'react';

interface BubbleConfig {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
}

const BUBBLES: BubbleConfig[] = [
  { id: 1, left: '6%', size: 8, duration: '17s', delay: '-2s' },
  { id: 2, left: '14%', size: 13, duration: '23s', delay: '-9s' },
  { id: 3, left: '22%', size: 6, duration: '15s', delay: '-5s' },
  { id: 4, left: '31%', size: 11, duration: '21s', delay: '-14s' },
  { id: 5, left: '42%', size: 7, duration: '19s', delay: '-3s' },
  { id: 6, left: '53%', size: 14, duration: '25s', delay: '-11s' },
  { id: 7, left: '64%', size: 6, duration: '16s', delay: '-7s' },
  { id: 8, left: '73%', size: 10, duration: '22s', delay: '-16s' },
  { id: 9, left: '82%', size: 12, duration: '20s', delay: '-4s' },
  { id: 10, left: '91%', size: 8, duration: '18s', delay: '-12s' },
  { id: 11, left: '47%', size: 5, duration: '14s', delay: '-1s' },
  { id: 12, left: '27%', size: 9, duration: '24s', delay: '-18s' },
];

interface FishLane {
  id: string;
  top: string;
  width: number;
  direction: 'right' | 'left';
  duration: string;
  delay: string;
  opacity: number;
}

const FISH_LANES: FishLane[] = [
  { id: 'f1', top: '19%', width: 68, direction: 'right', duration: '40s', delay: '-8s', opacity: 0.24 },
  { id: 'f2', top: '37%', width: 48, direction: 'left', duration: '36s', delay: '-19s', opacity: 0.18 },
  { id: 'f3', top: '61%', width: 78, direction: 'right', duration: '48s', delay: '-27s', opacity: 0.16 },
  { id: 'f4', top: '79%', width: 54, direction: 'left', duration: '42s', delay: '-5s', opacity: 0.18 },
];

function SwimmingFishSvg({ width, gradientId }: { width: number; gradientId: string }) {
  return (
    <svg
      width={width}
      height={Math.round(width * 0.46)}
      viewBox="0 0 120 56"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="120" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#60C5FF" stopOpacity="0.9" />
          <stop offset="65%" stopColor="#1B7ED6" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#0D4B8C" stopOpacity="0.25" />
        </linearGradient>
      </defs>
      <g className="animate-tail">
        <path
          d="M28 28C16 14 6 10 2 14C7 22 7 34 2 42C6 46 16 42 28 28Z"
          fill={`url(#${gradientId})`}
          opacity="0.78"
        />
      </g>
      <path
        d="M44 17C54 7 70 6 82 14C72 16 58 17 44 17Z"
        fill="#48B5FF"
        opacity="0.52"
      />
      <path
        d="M46 39C55 48 67 49 77 41C67 40 55 39 46 39Z"
        fill="#2C92E6"
        opacity="0.46"
      />
      <path
        d="M26 28C37 14 62 11 88 18C99 21 108 25 114 28C108 31 99 35 88 38C62 45 37 42 26 28Z"
        fill={`url(#${gradientId})`}
      />
      <circle cx="96" cy="25" r="2.2" fill="#DDF3FF" opacity="0.8" />
    </svg>
  );
}

export function UnderwaterScene() {
  const raysLayerRef = useRef<HTMLDivElement | null>(null);
  const fishLayerRef = useRef<HTMLDivElement | null>(null);
  const bubblesLayerRef = useRef<HTMLDivElement | null>(null);

  // Depth-based parallax scrolling (compositor transform only, zero React re-renders)
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let rafId = 0;
    const applyParallax = () => {
      rafId = 0;
      const y = window.scrollY || 0;
      if (raysLayerRef.current) {
        raysLayerRef.current.style.transform = `translate3d(0, ${-(y * 0.08).toFixed(1)}px, 0)`;
      }
      if (fishLayerRef.current) {
        fishLayerRef.current.style.transform = `translate3d(0, ${-(y * 0.16).toFixed(1)}px, 0)`;
      }
      if (bubblesLayerRef.current) {
        bubblesLayerRef.current.style.transform = `translate3d(0, ${-(y * 0.28).toFixed(1)}px, 0)`;
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(applyParallax);
    };

    applyParallax();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      <div
        className="fixed inset-0 pointer-events-none overflow-hidden z-0"
        aria-hidden="true"
      >
        {/* Background Caustic Rays & Ambient Light Layer (Slow Parallax) */}
        <div ref={raysLayerRef} className="absolute inset-0 will-change-transform">
          <div
            className="animate-caustic absolute -top-24 left-1/2 -translate-x-1/2 w-[140vw] h-[58vh]"
            style={{
              background:
                'radial-gradient(ellipse 46% 85% at 50% 0%, var(--tank-caustic) 0%, rgba(16, 102, 198, 0.08) 45%, transparent 72%)',
            }}
          />

          {/* Slanted underwater light shafts */}
          <div
            className="hidden sm:block absolute top-0 left-[18%] w-[22vw] h-[72vh] opacity-18"
            style={{
              background: 'linear-gradient(180deg, var(--tank-beam) 0%, transparent 100%)',
              clipPath: 'polygon(22% 0%, 62% 0%, 100% 100%, 0% 100%)',
            }}
          />
          <div
            className="hidden sm:block absolute top-0 right-[16%] w-[26vw] h-[76vh] opacity-14"
            style={{
              background: 'linear-gradient(180deg, var(--tank-beam) 0%, transparent 100%)',
              clipPath: 'polygon(30% 0%, 70% 0%, 100% 100%, 0% 100%)',
            }}
          />
        </div>

        {/* Mid-layer Swimming Fish (Medium Parallax) */}
        <div ref={fishLayerRef} className="absolute inset-0 will-change-transform">
          {FISH_LANES.map((fish) => {
            const style: CSSProperties = {
              top: fish.top,
              opacity: fish.opacity,
              '--duration': fish.duration,
              '--delay': fish.delay,
            } as CSSProperties;
            return (
              <div
                key={fish.id}
                className={`absolute left-0 ${
                  fish.direction === 'right' ? 'animate-swim-right' : 'animate-swim-left'
                }`}
                style={style}
              >
                <SwimmingFishSvg width={fish.width} gradientId={`azureFishBody-${fish.id}`} />
              </div>
            );
          })}
        </div>

        {/* Foreground Oxygen Bubbles (Fast Parallax) */}
        <div ref={bubblesLayerRef} className="absolute inset-0 will-change-transform">
          {BUBBLES.map((b) => {
            const style: CSSProperties = {
              left: b.left,
              bottom: '-24px',
              width: `${b.size}px`,
              height: `${b.size}px`,
              '--duration': b.duration,
              '--delay': b.delay,
            } as CSSProperties;
            return (
              <span
                key={b.id}
                className="animate-bubble absolute rounded-full border border-sky-200/35"
                style={{
                  ...style,
                  background:
                    'radial-gradient(circle at 30% 30%, rgba(220, 245, 255, 0.48), rgba(46, 168, 255, 0.08) 65%, transparent 100%)',
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Subtle Tank-Edge Glass Reflections */}
      <div className="tank-edge-left hidden sm:block" aria-hidden="true" />
      <div className="tank-edge-right hidden sm:block" aria-hidden="true" />
    </>
  );
}
