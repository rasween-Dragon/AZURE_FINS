import type { Timestamp } from 'firebase/firestore';

export type FishCategory =
  | 'Betta'
  | 'Discus'
  | 'Guppy'
  | 'Cichlid'
  | 'Arowana'
  | 'Tetra'
  | 'Goldfish'
  | 'Other';

export type FishAvailability =
  | 'In Stock'
  | 'Limited Stock'
  | 'Out of Stock'
  | 'Pre-Order';

export const FISH_CATEGORIES: FishCategory[] = [
  'Betta',
  'Discus',
  'Guppy',
  'Cichlid',
  'Arowana',
  'Tetra',
  'Goldfish',
  'Other',
];

export const FISH_AVAILABILITY_OPTIONS: FishAvailability[] = [
  'In Stock',
  'Limited Stock',
  'Out of Stock',
  'Pre-Order',
];

export interface BusinessSettings {
  businessName: string;
  tagline: string;
  heroSubtitle: string;
  deliveryBannerTitle: string;
  deliveryBannerSubtitle: string;
  deliveryDescription: string;
  deliveryTerms: string;
  phoneNumber: string;
  whatsappNumber: string;
  email: string;
  location: string;
  instagramHandle: string;
  instagramUrl: string;
  aboutText: string;
  updatedAt?: Timestamp | Date | string;
  updatedBy?: string;
  lastTxId?: string;
}

export interface FishProduct {
  id: string;
  name: string;
  scientificName: string;
  category: FishCategory;
  priceInr: number;
  priceUnit: string;
  description: string;
  imageUrl: string;
  sizeLabel: string;
  availability: FishAvailability;
  deliveryAvailable: boolean;
  deliveryNote: string;
  featured: boolean;
  sortOrder: number;
  archived?: boolean;
  createdAt?: Timestamp | Date | string;
  updatedAt?: Timestamp | Date | string;
  updatedBy?: string;
  lastTxId?: string;
}

export interface InstagramPost {
  id: string;
  caption: string;
  imageUrl: string;
  postUrl: string;
  tag: string;
  sortOrder: number;
  archived?: boolean;
  createdAt?: Timestamp | Date | string;
  updatedAt?: Timestamp | Date | string;
  updatedBy?: string;
  lastTxId?: string;
}

export type SocialPlatform =
  | 'YouTube'
  | 'Instagram'
  | 'Facebook'
  | 'WhatsApp'
  | 'Telegram'
  | 'X'
  | 'Website'
  | 'Other';

export const SOCIAL_PLATFORMS: SocialPlatform[] = [
  'YouTube',
  'Instagram',
  'Facebook',
  'WhatsApp',
  'Telegram',
  'X',
  'Website',
  'Other',
];

export interface SocialLink {
  id: string;
  label: string;
  platform: SocialPlatform;
  url: string;
  sortOrder: number;
  archived?: boolean;
  createdAt?: Timestamp | Date | string;
  updatedAt?: Timestamp | Date | string;
  updatedBy?: string;
  lastTxId?: string;
}

/** Strict limits mirrored verbatim from firebase-blueprint.json & firestore.rules */
export const BLUEPRINT_LIMITS = {
  businessName: 80,
  tagline: 100,
  heroSubtitle: 120,
  deliveryBannerTitle: 100,
  deliveryBannerSubtitle: 160,
  deliveryDescription: 800,
  deliveryTerms: 600,
  phoneNumber: 30,
  whatsappNumber: 24,
  email: 120,
  location: 120,
  instagramHandle: 60,
  instagramUrl: 240,
  aboutText: 800,
  fishName: 100,
  scientificName: 120,
  priceUnit: 40,
  fishDescription: 800,
  imageUrl: 500,
  sizeLabel: 60,
  deliveryNote: 240,
  igCaption: 300,
  igPostUrl: 300,
  igTag: 60,
  socialLabel: 50,
  socialUrl: 300,
  priceMax: 1000000,
  sortMax: 1000,
} as const;

export const PHONE_REGEX = /^[0-9+()\-\s]*$/;
export const WHATSAPP_REGEX = /^[0-9+\-\s]*$/;
export const SAFE_IMAGE_URL_REGEX =
  /^(?:\/src\/assets\/images\/[a-zA-Z0-9_\-]+\.(?:jpg|jpeg|png|webp)|https:\/\/[a-zA-Z0-9.\-]+\/.*)$/;
export const SAFE_INSTAGRAM_URL_REGEX =
  /^https:\/\/(?:www\.)?instagram\.com\/[a-zA-Z0-9._\-/]+$/;
export const SAFE_HTTPS_URL_REGEX = /^https:\/\/[a-zA-Z0-9.\-]+.*$/;

/** Strip non-digit characters for wa.me link generation */
export function sanitizeWhatsAppDigits(raw: string): string {
  return raw.replace(/\D/g, '');
}

/** Check whether a usable WhatsApp number has been saved by admin */
export function hasConfiguredWhatsApp(raw: string): boolean {
  const digits = sanitizeWhatsAppDigits(raw);
  return digits.length >= 8 && digits.length <= 15;
}

export function hasConfiguredPhone(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  return digits.length >= 6;
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export const KERALA_DISTRICTS = [
  'Thiruvananthapuram',
  'Kollam',
  'Pathanamthitta',
  'Alappuzha',
  'Kottayam',
  'Idukki',
  'Ernakulam',
  'Thrissur',
  'Palakkad',
  'Malappuram',
  'Kozhikode',
  'Wayanad',
  'Kannur',
  'Kasaragod',
] as const;

export type KeralaDistrict = (typeof KERALA_DISTRICTS)[number];

export interface EnquiryContext {
  district?: KeralaDistrict | '';
  customerPhone?: string;
}

export function buildGeneralWhatsAppUrl(
  settings: BusinessSettings,
  enquiry?: EnquiryContext
): string | null {
  if (!hasConfiguredWhatsApp(settings.whatsappNumber)) return null;
  const digits = sanitizeWhatsAppDigits(settings.whatsappNumber);
  const lines = [
    `Hello ${settings.businessName}, I would like to enquire about available aquarium fish and Kerala-wide delivery details.`,
  ];
  if (enquiry?.district) {
    lines.push(`Delivery Location: ${enquiry.district}, Kerala`);
  }
  if (enquiry?.customerPhone?.trim()) {
    lines.push(`Phone Number to Call: ${enquiry.customerPhone.trim()}`);
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildFishWhatsAppUrl(
  settings: BusinessSettings,
  fish: FishProduct,
  enquiry?: EnquiryContext
): string | null {
  if (!hasConfiguredWhatsApp(settings.whatsappNumber)) return null;
  const digits = sanitizeWhatsAppDigits(settings.whatsappNumber);
  const deliveryLine = fish.deliveryAvailable
    ? fish.deliveryNote.trim()
      ? `Delivery: Available (${fish.deliveryNote.trim()})`
      : 'Delivery: Available across Kerala'
    : 'Delivery: Farm pickup only';
  const lines = [
    `Hello ${settings.businessName}, I would like to order / enquire about:`,
    ``,
    `Fish: ${fish.name}`,
    `Category: ${fish.category}`,
    `Price: ${formatInr(fish.priceInr)} ${fish.priceUnit}`,
    `Availability: ${fish.availability}`,
    deliveryLine,
    fish.sizeLabel ? `Size: ${fish.sizeLabel}` : '',
    `Details: ${fish.description}`,
    enquiry?.district ? `Delivery Location: ${enquiry.district}, Kerala` : '',
    enquiry?.customerPhone?.trim()
      ? `Phone Number to Call: ${enquiry.customerPhone.trim()}`
      : '',
    ``,
    `Please share availability and order details for my location in Kerala.`,
  ].filter((line) => line !== '' || line === '');

  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export const ADMIN_EMAIL = 'neon.shade21@gmail.com';
