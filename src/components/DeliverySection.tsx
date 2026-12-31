import { MessageCircle, Phone, Truck } from 'lucide-react';
import {
  buildGeneralWhatsAppUrl,
  hasConfiguredPhone,
  type BusinessSettings,
  type EnquiryContext,
} from '../types';

interface DeliverySectionProps {
  settings: BusinessSettings;
  enquiry: EnquiryContext;
}

const STEPS = [
  {
    num: '01.',
    title: 'Select Your Fish & District',
    body: 'Choose your favourite aquarium fish and pick your Kerala district so your enquiry is ready in one step.',
  },
  {
    num: '02.',
    title: 'Send a WhatsApp Enquiry',
    body: 'Tap Order Now to open WhatsApp with the fish name, price, Kerala district, and optional callback number prefilled.',
  },
  {
    num: '03.',
    title: 'Confirm Kerala Delivery',
    body: 'Our farm team confirms stock availability and shares dispatch details for your location.',
  },
];

export function DeliverySection({ settings, enquiry }: DeliverySectionProps) {
  const whatsappUrl = buildGeneralWhatsAppUrl(settings, enquiry);
  const showBusinessCall = hasConfiguredPhone(settings.phoneNumber);

  return (
    <section
      id="delivery"
      className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-20"
    >
      <div className="relative overflow-hidden rounded-3xl glass-panel p-8 sm:p-12 lg:p-14 border border-sky-300/20">
        {/* Subtle Moving Caustic Light Wave */}
        <div className="caustic-wave-soft" aria-hidden="true" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Banner Copy */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-[#7FD1FF]">
              <Truck className="w-4 h-4" />
              <span>
                {enquiry.district ? `${enquiry.district}, Kerala` : settings.location}
              </span>
            </div>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-[#F4FAFF] azure-glow-subtle tracking-tight text-balance">
              {settings.deliveryBannerTitle}
            </h2>
            <p className="mt-3 font-display text-lg sm:text-xl font-medium text-[#AEE0FF] text-balance">
              {settings.deliveryBannerSubtitle}
            </p>
            <p className="mt-5 text-sm sm:text-[15px] text-[#C2DCF5] leading-relaxed max-w-xl">
              {settings.deliveryDescription}
            </p>
            <p className="mt-3 text-sm text-[#A9CBEB] leading-relaxed max-w-xl">
              We support enquiries from all 14 districts of Kerala, including Thiruvananthapuram, Kollam, Pathanamthitta, Alappuzha, Kottayam, Idukki, Ernakulam (Kochi), Thrissur, Palakkad, Malappuram, Kozhikode, Wayanad, Kannur, and Kasaragod.
            </p>

            {/* Show delivery terms/conditions ONLY when admin explicitly configures them */}
            {settings.deliveryTerms.trim() && (
              <div className="mt-6 pt-5 border-t border-sky-300/15">
                <h3 className="text-xs font-semibold tracking-wide text-[#8CCBFF]">
                  Delivery Information
                </h3>
                <p className="mt-2 text-sm text-[#CBE3F8] leading-relaxed whitespace-pre-line">
                  {settings.deliveryTerms}
                </p>
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bio-btn inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--accent-primary)] hover:brightness-110 text-white text-sm font-semibold transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8AD8FF]"
                >
                  <MessageCircle className="w-4 h-4" />
                  Enquire About Delivery
                </a>
              )}
              {showBusinessCall && (
                <a
                  href={`tel:${settings.phoneNumber.replace(/[^0-9+]/g, '')}`}
                  className="bio-btn inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-sky-400/12 hover:bg-sky-400/20 border border-sky-300/25 text-[#EBF6FF] text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 text-[#7FD1FF]" />
                  Call {settings.phoneNumber}
                </a>
              )}
              {!whatsappUrl && !showBusinessCall && (
                <p className="text-sm text-[#A9CBEB]">
                  Contact details coming soon.
                </p>
              )}
            </div>
          </div>

          {/* Right Ordering Steps */}
          <div className="lg:col-span-6 space-y-6">
            {STEPS.map((step) => (
              <div
                key={step.num}
                className="pb-6 border-b border-sky-300/12 last:border-b-0 last:pb-0"
              >
                <h3 className="font-display text-lg font-semibold text-[#F0F7FF]">
                  <span className="text-[#66C0FF] mr-2 font-mono tabular-nums text-base">
                    {step.num}
                  </span>
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm text-[#A9CBEB] leading-relaxed">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
