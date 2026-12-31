import { Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import {
  buildGeneralWhatsAppUrl,
  hasConfiguredPhone,
  type BusinessSettings,
  type EnquiryContext,
  type SocialLink,
} from '../types';
import { getPlatformIcon } from './admin/AdminSocialLinksTab';

interface ContactFooterProps {
  settings: BusinessSettings;
  socialLinks: SocialLink[];
  enquiry: EnquiryContext;
}

export function ContactFooter({ settings, socialLinks, enquiry }: ContactFooterProps) {
  const whatsappUrl = buildGeneralWhatsAppUrl(settings, enquiry);
  const showPhone = hasConfiguredPhone(settings.phoneNumber);
  const showEmail = Boolean(settings.email.trim());

  return (
    <footer
      id="contact"
      className="relative z-10 border-t border-sky-300/14 bg-[#020814]/70 backdrop-blur-lg mt-12"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-12 border-b border-sky-300/12">
          {/* Brand Summary */}
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-3">
              <img
                src="/assets/aistudio/57427b51-dc50-4830-ab5e-d7a494ac370e_280a7e29.png"
                alt={`${settings.businessName} aquarium fish farm logo`}
                width={44}
                height={44}
                loading="lazy"
                decoding="async"
                className="w-11 h-11 rounded-full object-cover ring-1 ring-sky-300/35 shadow-[0_0_20px_-4px_var(--accent-glow)] shrink-0"
              />
              <p className="font-display text-2xl font-bold tracking-[0.14em] text-[#F0F7FF] azure-glow-subtle">
                {settings.businessName}
              </p>
            </div>
            <p className="mt-2 text-xs font-semibold tracking-[0.14em] text-[#7FD1FF]">
              {settings.tagline} · {settings.heroSubtitle}
            </p>
            <p className="mt-4 text-sm text-[#9FC3E6] leading-relaxed max-w-md">
              Aquarium fish farm and online fish sales serving hobbyists across Kerala, India.
            </p>

            {/* Primary & Admin-Added Social Links */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bio-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:brightness-110 text-white text-xs font-semibold transition-all whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp Enquiry
                </a>
              )}
              {showPhone && (
                <a
                  href={`tel:${settings.phoneNumber.replace(/[^0-9+]/g, '')}`}
                  className="bio-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-400/12 hover:bg-sky-400/20 border border-sky-300/22 text-[#EBF6FF] text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 text-[#7FD1FF]" />
                  Call Now
                </a>
              )}
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bio-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-400/10 hover:bg-sky-400/18 border border-sky-300/20 text-[#E0F0FF] text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <Instagram className="w-4 h-4 text-[#7FD1FF]" />
                {settings.instagramHandle}
              </a>

              {socialLinks.map((link) => {
                const Icon = getPlatformIcon(link.platform);
                return (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bio-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-400/10 hover:bg-sky-400/18 border border-sky-300/20 text-[#E0F0FF] text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <Icon className="w-4 h-4 text-[#7FD1FF]" />
                    {link.label}
                  </a>
                );
              })}
            </div>
          </div>

          {/* Contact Details */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="font-display text-sm font-semibold tracking-wide text-[#E5F2FF]">
              Contact Details
            </h3>

            <div className="flex items-start gap-3 text-sm text-[#B2D3F0]">
              <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#5BB8FF]" />
              <span>{settings.location}</span>
            </div>

            {showPhone ? (
              <div className="flex items-center gap-3 text-sm text-[#B2D3F0]">
                <Phone className="w-4 h-4 shrink-0 text-[#5BB8FF]" />
                <a
                  href={`tel:${settings.phoneNumber.replace(/[^0-9+]/g, '')}`}
                  className="hover:text-white transition-colors font-mono tabular-nums"
                >
                  {settings.phoneNumber}
                </a>
              </div>
            ) : !whatsappUrl ? (
              <div className="flex items-center gap-3 text-sm text-[#9FC3E6]">
                <Phone className="w-4 h-4 shrink-0 text-[#5BB8FF]/70" />
                <span>Contact details coming soon.</span>
              </div>
            ) : null}

            {showEmail && (
              <div className="flex items-center gap-3 text-sm text-[#B2D3F0]">
                <Mail className="w-4 h-4 shrink-0 text-[#5BB8FF]" />
                <a
                  href={`mailto:${settings.email}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {settings.email}
                </a>
              </div>
            )}
          </div>

          {/* Quick Navigation (Admin link removed) */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-display text-sm font-semibold tracking-wide text-[#E5F2FF]">
              Explore
            </h3>
            <ul className="space-y-2 text-sm text-[#9FC3E6]">
              <li>
                <a href="#collection" className="hover:text-white transition-colors">
                  Fish Collection
                </a>
              </li>
              <li>
                <a href="#delivery" className="hover:text-white transition-colors">
                  Kerala-Wide Delivery
                </a>
              </li>
              <li>
                <a href="#gallery" className="hover:text-white transition-colors">
                  Instagram Gallery
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#7FA6CC]">
          <span>© {new Date().getFullYear()} {settings.businessName}. All rights reserved.</span>
          <span>Aquarium Fish Farm &amp; Online Sales · {settings.location}</span>
        </div>
      </div>
    </footer>
  );
}
