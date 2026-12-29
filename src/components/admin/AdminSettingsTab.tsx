import { useState, useEffect, type FormEvent } from 'react';
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { ExternalLink, Save } from 'lucide-react';
import { stageAdminPassReceipt } from '../../adminAuth';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import {
  BLUEPRINT_LIMITS,
  hasConfiguredWhatsApp,
  PHONE_REGEX,
  SAFE_INSTAGRAM_URL_REGEX,
  sanitizeWhatsAppDigits,
  WHATSAPP_REGEX,
  type BusinessSettings,
} from '../../types';

interface AdminSettingsTabProps {
  mode: 'contact-delivery' | 'brand';
  settings: BusinessSettings;
  adminPasscode: string;
  onSaved: (msg: string) => void;
  onError: (msg: string) => void;
}

export function AdminSettingsTab({
  mode,
  settings,
  adminPasscode,
  onSaved,
  onError,
}: AdminSettingsTabProps) {
  const [form, setForm] = useState<BusinessSettings>(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const update = <K extends keyof BusinessSettings>(key: K, value: BusinessSettings[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned: BusinessSettings = {
      businessName: form.businessName.trim().slice(0, BLUEPRINT_LIMITS.businessName),
      tagline: form.tagline.trim().slice(0, BLUEPRINT_LIMITS.tagline),
      heroSubtitle: form.heroSubtitle.trim().slice(0, BLUEPRINT_LIMITS.heroSubtitle),
      deliveryBannerTitle: form.deliveryBannerTitle.trim().slice(0, BLUEPRINT_LIMITS.deliveryBannerTitle),
      deliveryBannerSubtitle: form.deliveryBannerSubtitle.trim().slice(0, BLUEPRINT_LIMITS.deliveryBannerSubtitle),
      deliveryDescription: form.deliveryDescription.trim().slice(0, BLUEPRINT_LIMITS.deliveryDescription),
      deliveryTerms: form.deliveryTerms.trim().slice(0, BLUEPRINT_LIMITS.deliveryTerms),
      phoneNumber: form.phoneNumber.trim().slice(0, BLUEPRINT_LIMITS.phoneNumber),
      whatsappNumber: form.whatsappNumber.trim().slice(0, BLUEPRINT_LIMITS.whatsappNumber),
      email: form.email.trim().slice(0, BLUEPRINT_LIMITS.email),
      location: form.location.trim().slice(0, BLUEPRINT_LIMITS.location),
      instagramHandle: form.instagramHandle.trim().slice(0, BLUEPRINT_LIMITS.instagramHandle),
      instagramUrl: form.instagramUrl.trim().slice(0, BLUEPRINT_LIMITS.instagramUrl),
      aboutText: form.aboutText.trim().slice(0, BLUEPRINT_LIMITS.aboutText),
    };

    if (!cleaned.businessName || !cleaned.tagline || !cleaned.heroSubtitle) {
      onError('Business name, tagline, and hero subtitle are required.');
      return;
    }
    if (!cleaned.deliveryBannerTitle || !cleaned.deliveryBannerSubtitle) {
      onError('Delivery banner title and subtitle are required.');
      return;
    }
    if (!cleaned.location) {
      onError('Location is required.');
      return;
    }
    if (!PHONE_REGEX.test(cleaned.phoneNumber)) {
      onError('Phone number can only include digits, spaces, +, -, and parentheses.');
      return;
    }
    if (!WHATSAPP_REGEX.test(cleaned.whatsappNumber)) {
      onError('WhatsApp number can only include digits, spaces, +, and hyphens.');
      return;
    }
    if (!SAFE_INSTAGRAM_URL_REGEX.test(cleaned.instagramUrl)) {
      onError('Instagram URL must start with https://www.instagram.com/ or https://instagram.com/.');
      return;
    }

    setSaving(true);
    try {
      const batch = writeBatch(db);
      const txId = stageAdminPassReceipt(batch, adminPasscode);
      batch.set(doc(db, 'settings', 'business'), {
        businessName: cleaned.businessName,
        tagline: cleaned.tagline,
        heroSubtitle: cleaned.heroSubtitle,
        deliveryBannerTitle: cleaned.deliveryBannerTitle,
        deliveryBannerSubtitle: cleaned.deliveryBannerSubtitle,
        deliveryDescription: cleaned.deliveryDescription,
        deliveryTerms: cleaned.deliveryTerms,
        phoneNumber: cleaned.phoneNumber,
        whatsappNumber: cleaned.whatsappNumber,
        email: cleaned.email,
        location: cleaned.location,
        instagramHandle: cleaned.instagramHandle,
        instagramUrl: cleaned.instagramUrl,
        aboutText: cleaned.aboutText,
        updatedAt: serverTimestamp(),
        updatedBy: 'admin-panel',
        lastTxId: txId,
      });
      await batch.commit();
      onSaved(
        mode === 'contact-delivery'
          ? 'Contact and delivery settings saved live.'
          : 'Homepage and brand settings saved live.'
      );
    } catch (err) {
      onError('Could not save settings. Lock and re-enter the passcode to try again.');
      handleFirestoreError(err, OperationType.WRITE, 'settings/business');
    } finally {
      setSaving(false);
    }
  };

  const whatsappActive = hasConfiguredWhatsApp(form.whatsappNumber);
  const waPreviewHref = whatsappActive
    ? `https://wa.me/${sanitizeWhatsAppDigits(form.whatsappNumber)}`
    : null;

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl bg-[#041226]/90 border border-sky-300/18 text-sm text-[#F0F7FF] placeholder:text-[#6D98C2] focus:outline-none focus:border-[#2EA8FF] focus:ring-1 focus:ring-[#2EA8FF] transition-colors';
  const labelClass = 'block text-xs font-semibold text-[#A9CBEB] mb-1.5';

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {mode === 'contact-delivery' ? (
        <>
          {/* Phone & WhatsApp Management */}
          <div className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6">
            <div>
              <h3 className="font-display text-xl font-semibold text-[#F0F7FF]">
                Phone &amp; WhatsApp Contact
              </h3>
              <p className="mt-1 text-sm text-[#9FC3E6]">
                Changes apply immediately to every Order Now button, contact link, and enquiry action on the website.
              </p>
            </div>

            <div className="rounded-xl border border-sky-300/15 bg-[#05162d]/80 px-4 py-3 text-sm flex flex-wrap items-center justify-between gap-3">
              <span className={whatsappActive ? 'text-[#7BE0BA]' : 'text-[#F5CC7B]'}>
                {whatsappActive
                  ? 'WhatsApp Order & Enquiry buttons are active on the storefront.'
                  : 'No WhatsApp number set. Actions are hidden and visitors see "Contact details coming soon."'}
              </span>
              {waPreviewHref && (
                <a
                  href={waPreviewHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7FD1FF] hover:text-white whitespace-nowrap"
                >
                  Test link
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label htmlFor="admin-phone" className={labelClass}>
                  Business Phone Number
                </label>
                <div className="flex gap-2">
                  <input
                    id="admin-phone"
                    type="tel"
                    maxLength={BLUEPRINT_LIMITS.phoneNumber}
                    value={form.phoneNumber}
                    onChange={(e) => update('phoneNumber', e.target.value)}
                    placeholder="Add phone number when ready"
                    className={inputClass}
                  />
                  {form.phoneNumber && (
                    <button
                      type="button"
                      onClick={() => update('phoneNumber', '')}
                      className="px-3 py-2 rounded-xl border border-sky-300/18 text-xs text-[#9FC3E6] hover:text-white hover:bg-sky-400/10 whitespace-nowrap"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="admin-whatsapp" className={labelClass}>
                  WhatsApp Number (include country code, e.g. 91)
                </label>
                <div className="flex gap-2">
                  <input
                    id="admin-whatsapp"
                    type="tel"
                    maxLength={BLUEPRINT_LIMITS.whatsappNumber}
                    value={form.whatsappNumber}
                    onChange={(e) => update('whatsappNumber', e.target.value)}
                    placeholder="Leave empty to hide WhatsApp actions"
                    className={inputClass}
                  />
                  {form.whatsappNumber && (
                    <button
                      type="button"
                      onClick={() => update('whatsappNumber', '')}
                      className="px-3 py-2 rounded-xl border border-sky-300/18 text-xs text-[#9FC3E6] hover:text-white hover:bg-sky-400/10 whitespace-nowrap"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="admin-email" className={labelClass}>
                  Public Email (optional)
                </label>
                <input
                  id="admin-email"
                  type="email"
                  maxLength={BLUEPRINT_LIMITS.email}
                  value={form.email}
                  onChange={(e) => update('email', e.target.value)}
                  placeholder="Optional email address"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="admin-location" className={labelClass}>
                  Location
                </label>
                <input
                  id="admin-location"
                  type="text"
                  required
                  maxLength={BLUEPRINT_LIMITS.location}
                  value={form.location}
                  onChange={(e) => update('location', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Delivery Management */}
          <div className="glass-panel rounded-2xl p-6 sm:p-8 space-y-5">
            <div>
              <h3 className="font-display text-xl font-semibold text-[#F0F7FF]">
                Kerala-Wide Delivery Banner &amp; Details
              </h3>
              <p className="mt-1 text-sm text-[#9FC3E6]">
                Delivery timelines and shipping conditions are never assumed — they appear only if you add them below.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label htmlFor="admin-del-title" className={labelClass}>
                  Banner Headline
                </label>
                <input
                  id="admin-del-title"
                  type="text"
                  required
                  maxLength={BLUEPRINT_LIMITS.deliveryBannerTitle}
                  value={form.deliveryBannerTitle}
                  onChange={(e) => update('deliveryBannerTitle', e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="admin-del-sub" className={labelClass}>
                  Banner Subtitle
                </label>
                <input
                  id="admin-del-sub"
                  type="text"
                  required
                  maxLength={BLUEPRINT_LIMITS.deliveryBannerSubtitle}
                  value={form.deliveryBannerSubtitle}
                  onChange={(e) => update('deliveryBannerSubtitle', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-del-desc" className={labelClass}>
                General Delivery Overview
              </label>
              <textarea
                id="admin-del-desc"
                rows={3}
                maxLength={BLUEPRINT_LIMITS.deliveryDescription}
                value={form.deliveryDescription}
                onChange={(e) => update('deliveryDescription', e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="admin-del-terms" className={labelClass}>
                Optional Delivery Timings or Shipping Conditions
              </label>
              <textarea
                id="admin-del-terms"
                rows={3}
                maxLength={BLUEPRINT_LIMITS.deliveryTerms}
                value={form.deliveryTerms}
                onChange={(e) => update('deliveryTerms', e.target.value)}
                placeholder="Leave blank if you prefer to confirm delivery details per enquiry."
                className={inputClass}
              />
            </div>
          </div>
        </>
      ) : (
        <div className="glass-panel rounded-2xl p-6 sm:p-8 space-y-5">
          <div>
            <h3 className="font-display text-xl font-semibold text-[#F0F7FF]">
              Homepage Banner &amp; Instagram
            </h3>
            <p className="mt-1 text-sm text-[#9FC3E6]">
              Customize your storefront hero text, farm description, and Instagram account details.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="admin-brand-name" className={labelClass}>
                Business Name
              </label>
              <input
                id="admin-brand-name"
                type="text"
                required
                maxLength={BLUEPRINT_LIMITS.businessName}
                value={form.businessName}
                onChange={(e) => update('businessName', e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="admin-tagline" className={labelClass}>
                Hero Tagline
              </label>
              <input
                id="admin-tagline"
                type="text"
                required
                maxLength={BLUEPRINT_LIMITS.tagline}
                value={form.tagline}
                onChange={(e) => update('tagline', e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="admin-hero-sub" className={labelClass}>
                Hero Subtitle
              </label>
              <input
                id="admin-hero-sub"
                type="text"
                required
                maxLength={BLUEPRINT_LIMITS.heroSubtitle}
                value={form.heroSubtitle}
                onChange={(e) => update('heroSubtitle', e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="admin-ig-handle" className={labelClass}>
                Instagram Username
              </label>
              <input
                id="admin-ig-handle"
                type="text"
                required
                maxLength={BLUEPRINT_LIMITS.instagramHandle}
                value={form.instagramHandle}
                onChange={(e) => update('instagramHandle', e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="admin-ig-url" className={labelClass}>
              Instagram Profile URL
            </label>
            <input
              id="admin-ig-url"
              type="url"
              required
              maxLength={BLUEPRINT_LIMITS.instagramUrl}
              value={form.instagramUrl}
              onChange={(e) => update('instagramUrl', e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="admin-about" className={labelClass}>
              Farm Description
            </label>
            <textarea
              id="admin-about"
              rows={4}
              maxLength={BLUEPRINT_LIMITS.aboutText}
              value={form.aboutText}
              onChange={(e) => update('aboutText', e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#1684F0] hover:bg-[#2EA8FF] disabled:opacity-60 text-white text-sm font-semibold transition-colors whitespace-nowrap"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}
