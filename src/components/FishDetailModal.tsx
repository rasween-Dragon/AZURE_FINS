import { useEffect } from 'react';
import { MessageCircle, Phone, Truck, X } from 'lucide-react';
import {
  buildFishWhatsAppUrl,
  formatInr,
  hasConfiguredPhone,
  type BusinessSettings,
  type FishProduct,
  type KeralaDistrict,
} from '../types';
import { KeralaDistrictSelector } from './KeralaDistrictSelector';
import { SafeImage } from './SafeImage';

interface FishDetailModalProps {
  fish: FishProduct | null;
  settings: BusinessSettings;
  selectedDistrict: KeralaDistrict | '';
  customerPhone: string;
  onDistrictChange: (district: KeralaDistrict | '') => void;
  onCustomerPhoneChange: (phone: string) => void;
  onClose: () => void;
}

export function FishDetailModal({
  fish,
  settings,
  selectedDistrict,
  customerPhone,
  onDistrictChange,
  onCustomerPhoneChange,
  onClose,
}: FishDetailModalProps) {
  useEffect(() => {
    if (!fish) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fish, onClose]);

  if (!fish) return null;

  const orderUrl = buildFishWhatsAppUrl(settings, fish, {
    district: selectedDistrict,
    customerPhone,
  });
  const showBusinessCall = hasConfiguredPhone(settings.phoneNumber);
  const availabilityColor =
    fish.availability === 'In Stock'
      ? 'text-[#7BE0BA]'
      : fish.availability === 'Limited Stock'
      ? 'text-[#F5CC7B]'
      : fish.availability === 'Pre-Order'
      ? 'text-[#84CAFF]'
      : 'text-[#F1A3A8]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#020814]/82 backdrop-blur-md overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fish-detail-title"
      onClick={onClose}
    >
      <div
        className="glass-panel rounded-3xl max-w-4xl w-full overflow-hidden shadow-[0_32px_90px_-20px_var(--accent-glow)] grid grid-cols-1 md:grid-cols-2 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left Image with subtle caustic wave */}
        <div className="relative bg-[#041022] aspect-[4/3] md:aspect-auto md:min-h-[460px] overflow-hidden">
          <SafeImage
            src={fish.imageUrl}
            alt={`${fish.name}${fish.scientificName ? ` (${fish.scientificName})` : ''} – ${fish.category} aquarium fish`}
            fallbackTitle={fish.name}
            loading="eager"
            className="w-full h-full object-cover"
          />
          <div className="caustic-wave-soft" aria-hidden="true" />
        </div>

        {/* Right Contiguous Purchase Module */}
        <div className="p-6 sm:p-8 flex flex-col relative max-h-[85vh] overflow-y-auto">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="absolute top-5 right-5 p-2 rounded-lg text-[#9FC3E6] hover:text-white hover:bg-sky-400/15 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#91B8DD] pr-8">
            <span>{fish.category}</span>
            {fish.sizeLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span>{fish.sizeLabel}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className={`font-medium ${availabilityColor}`}>{fish.availability}</span>
          </div>

          <h2
            id="fish-detail-title"
            className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#F4FAFF] leading-tight pr-6"
          >
            {fish.name}
          </h2>

          {fish.scientificName && (
            <p className="mt-1 text-sm italic text-[#8BB3D9]">{fish.scientificName}</p>
          )}

          <div className="mt-4 flex items-baseline gap-2.5">
            <span className="font-mono tabular-nums text-3xl font-semibold text-[#F4FAFF]">
              {formatInr(fish.priceInr)}
            </span>
            <span className="text-sm text-[#9FC3E6]">{fish.priceUnit}</span>
          </div>

          <p className="mt-4 text-sm text-[#C4DDF4] leading-relaxed">
            {fish.description}
          </p>

          {/* Delivery Availability */}
          <div className="mt-5 pt-4 border-t border-sky-300/15 space-y-2 text-sm text-[#CBE3F8]">
            <div className="flex items-start gap-2.5">
              <Truck className="w-4 h-4 mt-0.5 shrink-0 text-[#5BB8FF]" />
              <span>
                {fish.deliveryAvailable
                  ? fish.deliveryNote.trim() ||
                    (selectedDistrict
                      ? `Delivery available to ${selectedDistrict}, Kerala.`
                      : 'Delivery available across Kerala.')
                  : 'Farm pickup only for this listing.'}
              </span>
            </div>
            {settings.deliveryTerms.trim() && fish.deliveryAvailable && (
              <p className="text-xs text-[#93B8DC] pl-6 leading-relaxed">
                {settings.deliveryTerms}
              </p>
            )}
          </div>

          {/* District & Optional Callback Number */}
          {fish.deliveryAvailable && (
            <div className="mt-5">
              <KeralaDistrictSelector
                compact
                selectedDistrict={selectedDistrict}
                customerPhone={customerPhone}
                settings={settings}
                onDistrictChange={onDistrictChange}
                onCustomerPhoneChange={onCustomerPhoneChange}
              />
            </div>
          )}

          {/* Primary Actions */}
          <div className="mt-6 flex flex-col gap-2.5">
            {orderUrl ? (
              <a
                href={orderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bio-btn w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[var(--accent-primary)] hover:brightness-110 text-white text-sm font-semibold transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8AD8FF]"
              >
                <MessageCircle className="w-4 h-4" />
                Order Now on WhatsApp
              </a>
            ) : null}

            {showBusinessCall ? (
              <a
                href={`tel:${settings.phoneNumber.replace(/[^0-9+]/g, '')}`}
                className="bio-btn w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-sky-400/12 hover:bg-sky-400/20 border border-sky-300/25 text-[#EBF6FF] text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <Phone className="w-4 h-4 text-[#7FD1FF]" />
                Call {settings.phoneNumber}
              </a>
            ) : null}

            {!orderUrl && !showBusinessCall && (
              <div className="rounded-xl border border-sky-300/18 bg-[#061830]/75 px-4 py-3 text-center text-sm text-[#B7D6F2]">
                Contact details coming soon.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
