import { useEffect, useRef } from 'react';
import { ArrowDown, MessageCircle, Phone } from 'lucide-react';
import { HERO_IMAGE_URL } from '../data/defaultCatalog';
import {
  buildGeneralWhatsAppUrl,
  hasConfiguredPhone,
  type BusinessSettings,
  type EnquiryContext,
} from '../types';
import { SafeImage } from './SafeImage';
import { TankMoodToggle } from './TankMoodToggle';
import type { TankMood } from './UnderwaterEffectsCanvas';

interface HeroBannerProps {
  settings: BusinessSettings;
  mood: TankMood;
  onMoodChange: (mood: TankMood) => void;
  enquiry: EnquiryContext;
}

export function HeroBanner({
  settings,
  mood,
  onMoodChange,
  enquiry,
}: HeroBannerProps) {
  const whatsappUrl = buildGeneralWhatsAppUrl(settings, enquiry);
  const showBusinessCall = hasConfiguredPhone(settings.phoneNumber);
  const bgParallaxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let rafId = 0;
    const update = () => {
      rafId = 0;
      if (bgParallaxRef.current) {
        const y = Math.min(window.scrollY || 0, 700);
        bgParallaxRef.current.style.transform = `translate3d(0, ${(y * 0.14).toFixed(1)}px, 0) scale(1.06)`;
      }
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      id="top"
      className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 pt-4 sm:pt-6 pb-10 sm:pb-14"
    >
      {/* Tank Lighting Mood Switcher Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <p className="text-xs text-[#9FC3E6] tracking-wide">
          {enquiry.district
            ? `Enquiry location: ${enquiry.district}, Kerala`
            : 'Adjust tank lighting'}
        </p>
        <TankMoodToggle mood={mood} onChange={onMoodChange} />
      </div>

      <div className="relative overflow-hidden rounded-3xl border border-sky-300/22 min-h-[460px] sm:min-h-[540px] flex items-end shadow-[0_28px_80px_-24px_rgba(0,95,210,0.42)]">
        {/* Background Underwater Photography with Subtle Parallax */}
        <div
          ref={bgParallaxRef}
          className="absolute inset-0 will-change-transform scale-[1.06]"
        >
          <SafeImage
            src={HERO_IMAGE_URL}
            alt="AZURE FINS sapphire planted freshwater aquarium featuring a Betta fish and schooling tetras"
            fallbackTitle={settings.businessName}
            loading="eager"
            decoding="sync"
            fetchPriority="high"
            className="w-full h-full object-cover object-center"
          />
        </div>

        {/* Animated Caustic Light Waves over Hero Photo */}
        <div className="caustic-wave-layer" aria-hidden="true" />

        {/* Measured Contrast Scrim */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(3, 12, 28, 0.36) 0%, rgba(3, 12, 28, 0.58) 48%, rgba(2, 9, 22, 0.92) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 22% 72%, rgba(24, 138, 255, 0.26), transparent 55%)',
          }}
        />

        {/* Hero Copy */}
        <div className="relative z-10 w-full p-7 sm:p-12 lg:p-16 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
          <div className="max-w-2xl animate-hero-float">
            <h1 className="font-display font-bold tracking-[0.06em] text-[#F4FAFF] azure-glow-text text-[clamp(2.5rem,6vw,4.5rem)] leading-[1.02] text-balance">
              {settings.businessName}
              <span className="sr-only"> – Aquarium Fish Farm Delivering Across Kerala</span>
            </h1>
            <p className="mt-3 font-display font-semibold tracking-[0.14em] text-[#7FD1FF] azure-glow-subtle text-base sm:text-xl text-balance">
              {settings.tagline}
            </p>
            <p className="mt-2 font-display font-medium tracking-[0.1em] text-[#D7ECFF] text-sm sm:text-base">
              {settings.heroSubtitle}
            </p>
            <p id="about" className="mt-5 text-sm sm:text-[15px] text-[#C5DDF5] leading-relaxed max-w-xl scroll-mt-24">
              {settings.aboutText}
            </p>

            {/* Primary Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#collection"
                className="bio-btn inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--accent-primary)] hover:brightness-110 text-white text-sm font-semibold transition-all whitespace-nowrap shadow-[0_10px_28px_-8px_var(--accent-glow)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8AD8FF]"
              >
                Explore Collection
                <ArrowDown className="w-4 h-4" />
              </a>

              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bio-btn inline-flex items-center gap-2 px-6 py-3 rounded-xl glass-panel hover:border-sky-300/45 text-[#EBF6FF] text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8AD8FF]"
                >
                  <MessageCircle className="w-4 h-4 text-[#6BC5FF]" />
                  WhatsApp Enquiry
                </a>
              ) : null}

              {showBusinessCall ? (
                <a
                  href={`tel:${settings.phoneNumber.replace(/[^0-9+]/g, '')}`}
                  className="bio-btn inline-flex items-center gap-2 px-5 py-3 rounded-xl glass-panel hover:border-sky-300/45 text-[#EBF6FF] text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8AD8FF]"
                >
                  <Phone className="w-4 h-4 text-[#6BC5FF]" />
                  Call Now
                </a>
              ) : null}

              {!whatsappUrl && !showBusinessCall && (
                <span className="text-sm text-[#B8D7F4] px-1">
                  Contact details coming soon.
                </span>
              )}
            </div>
          </div>

          {/* Right Logo + Quiet Highlight Panel */}
          <div className="flex flex-col items-center lg:items-end gap-5 shrink-0">
            <div className="relative animate-hero-float">
              <div
                className="absolute inset-0 rounded-full blur-xl opacity-55 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle, var(--accent-glow) 0%, transparent 70%)',
                }}
                aria-hidden="true"
              />
              <img
                src="/assets/aistudio/57427b51-dc50-4830-ab5e-d7a494ac370e_280a7e29.png"
                alt={`${settings.businessName} aquarium fish farm logo featuring a sapphire Betta fish`}
                width={208}
                height={208}
                decoding="async"
                className="relative w-36 h-36 sm:w-44 sm:h-44 lg:w-52 lg:h-52 rounded-full object-cover ring-2 ring-sky-300/40 shadow-[0_0_48px_-6px_var(--accent-glow)]"
              />
            </div>

            <div className="glass-panel bio-card rounded-2xl p-5 sm:p-6 max-w-xs w-full shrink-0">
              <p className="font-display text-sm font-semibold tracking-[0.06em] text-[#8AD4FF]">
                {settings.deliveryBannerTitle}
              </p>
              <p className="mt-2 text-sm text-[#DCEEFF] leading-relaxed">
                {settings.deliveryBannerSubtitle}
              </p>
              <a
                href="#delivery"
                className="inline-block mt-4 text-xs font-semibold text-[#6BC5FF] hover:text-white underline underline-offset-4 transition-colors whitespace-nowrap"
              >
                Delivery information
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
