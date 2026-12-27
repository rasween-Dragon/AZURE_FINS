import { MapPin, Phone } from 'lucide-react';
import {
  hasConfiguredPhone,
  KERALA_DISTRICTS,
  type BusinessSettings,
  type KeralaDistrict,
} from '../types';

interface KeralaDistrictSelectorProps {
  selectedDistrict: KeralaDistrict | '';
  customerPhone: string;
  settings: BusinessSettings;
  onDistrictChange: (district: KeralaDistrict | '') => void;
  onCustomerPhoneChange: (phone: string) => void;
  compact?: boolean;
}

export function KeralaDistrictSelector({
  selectedDistrict,
  customerPhone,
  settings,
  onDistrictChange,
  onCustomerPhoneChange,
  compact = false,
}: KeralaDistrictSelectorProps) {
  const showBusinessCall = hasConfiguredPhone(settings.phoneNumber);

  return (
    <div
      className={`glass-panel rounded-2xl border border-sky-300/18 ${
        compact ? 'p-4 space-y-3' : 'p-5 sm:p-6'
      }`}
    >
      <div
        className={
          compact
            ? 'flex flex-col gap-3'
            : 'grid grid-cols-1 lg:grid-cols-12 gap-4 items-end'
        }
      >
        {/* District Picker */}
        <div className={compact ? '' : 'lg:col-span-5'}>
          <label
            htmlFor={compact ? 'modal-kerala-district' : 'kerala-district'}
            className="flex items-center gap-1.5 text-xs font-semibold text-[#A9CBEB] mb-1.5"
          >
            <MapPin className="w-3.5 h-3.5 text-[#5BB8FF]" />
            <span>Delivery District (Kerala)</span>
          </label>
          <select
            id={compact ? 'modal-kerala-district' : 'kerala-district'}
            value={selectedDistrict}
            onChange={(e) => onDistrictChange(e.target.value as KeralaDistrict | '')}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#041226]/85 border border-sky-300/20 text-sm text-[#F0F7FF] focus:outline-none focus:border-[#2EA8FF] focus:ring-1 focus:ring-[#2EA8FF] transition-colors"
          >
            <option value="">Select your district...</option>
            {KERALA_DISTRICTS.map((district) => (
              <option key={district} value={district}>
                {district}
              </option>
            ))}
          </select>
        </div>

        {/* Optional Customer Phone Number to Call */}
        <div className={compact ? '' : 'lg:col-span-4'}>
          <label
            htmlFor={compact ? 'modal-customer-phone' : 'customer-phone'}
            className="flex items-center gap-1.5 text-xs font-semibold text-[#A9CBEB] mb-1.5"
          >
            <Phone className="w-3.5 h-3.5 text-[#5BB8FF]" />
            <span>Your Phone to Call Back (optional)</span>
          </label>
          <input
            id={compact ? 'modal-customer-phone' : 'customer-phone'}
            type="tel"
            maxLength={20}
            value={customerPhone}
            onChange={(e) => onCustomerPhoneChange(e.target.value.replace(/[^0-9+\-\s()]/g, ''))}
            placeholder="Included in WhatsApp message"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#041226]/85 border border-sky-300/20 text-sm text-[#F0F7FF] placeholder:text-[#6F99C2] focus:outline-none focus:border-[#2EA8FF] focus:ring-1 focus:ring-[#2EA8FF] transition-colors font-mono tabular-nums"
          />
        </div>

        {/* Direct Call Action (only if business phone is configured by admin) */}
        {!compact && (
          <div className="lg:col-span-3 flex lg:justify-end">
            {showBusinessCall ? (
              <a
                href={`tel:${settings.phoneNumber.replace(/[^0-9+]/g, '')}`}
                className="bio-btn w-full lg:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-sky-400/14 hover:bg-sky-400/22 border border-sky-300/28 text-[#EBF6FF] text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <Phone className="w-3.5 h-3.5 text-[#7FD1FF]" />
                <span>Call {settings.phoneNumber}</span>
              </a>
            ) : (
              <p className="text-xs text-[#91B8DD] lg:text-right leading-relaxed">
                {selectedDistrict
                  ? `Selected for enquiry: ${selectedDistrict}, Kerala`
                  : 'District and callback number are added to your WhatsApp enquiry.'}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
