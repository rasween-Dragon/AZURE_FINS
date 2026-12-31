import type { BusinessSettings, FishProduct, InstagramPost } from '../types';

export const FARM_PHOTO_LIBRARY = [
  {
    label: 'Sapphire Aquarium Tank',
    url: '/src/assets/images/hero_azure_aquarium_1798371085274.jpg',
  },
  {
    label: 'Royal Sapphire Halfmoon Betta',
    url: '/src/assets/images/fish_blue_betta_1798371087073.jpg',
  },
  {
    label: 'Cobalt Blue Diamond Discus',
    url: '/src/assets/images/fish_blue_discus_1798371086987.jpg',
  },
  {
    label: 'Electric Blue Moscow Guppy',
    url: '/src/assets/images/fish_blue_guppy_1798371088887.jpg',
  },
  {
    label: 'Blue Pearl Flowerhorn Cichlid',
    url: '/src/assets/images/fish_flowerhorn_cichlid_1798371088550.jpg',
  },
  {
    label: 'Blue Base Asian Arowana',
    url: '/src/assets/images/fish_blue_arowana_1798371088844.jpg',
  },
] as const;

export const HERO_IMAGE_URL = '/src/assets/images/hero_azure_aquarium_1798371085274.jpg';

/**
 * Default AZURE FINS settings.
 * Intentionally keeps phoneNumber, whatsappNumber, email, and deliveryTerms EMPTY
 * so no fake contact details or unconfigured shipping promises are ever displayed.
 */
export const DEFAULT_BUSINESS_SETTINGS: BusinessSettings = {
  businessName: 'AZURE FINS',
  tagline: 'PREMIUM AQUARIUM FISH',
  heroSubtitle: 'DELIVERING ACROSS KERALA',
  deliveryBannerTitle: 'KERALA-WIDE DELIVERY AVAILABLE',
  deliveryBannerSubtitle: 'Your Favourite Aquarium Fish, Delivered Across Kerala!',
  deliveryDescription:
    'We are an aquarium fish farm offering online fish sales with delivery throughout all 14 districts of Kerala, India. Browse our healthy tank-raised Betta, Discus, Guppy, Flowerhorn, and Arowana collection and reach out on WhatsApp to confirm stock and delivery options for your district.',
  deliveryTerms: '',
  phoneNumber: '',
  whatsappNumber: '',
  email: '',
  location: 'Kerala, India',
  instagramHandle: '@azure_fins',
  instagramUrl: 'https://www.instagram.com/azure_fins/',
  aboutText:
    'Raised with patience in clean, carefully maintained freshwater tanks, our Betta, Discus, Guppy, Flowerhorn, and Arowana varieties at AZURE FINS are selected for vibrant natural colour, active temperament, and strong fin structure before joining your aquarium.',
};

/**
 * Starter showcase fish catalog (read-only until saved to Firestore by admin).
 * No fabricated reviews, no promised delivery timelines or shipping guarantees.
 */
export const DEFAULT_FISH_CATALOG: FishProduct[] = [
  {
    id: 'royal-sapphire-betta',
    name: 'Royal Sapphire Halfmoon Betta',
    scientificName: 'Betta splendens',
    category: 'Betta',
    priceInr: 450,
    priceUnit: 'per fish',
    description:
      'Show-grade male halfmoon betta featuring deep cobalt scales and wide translucent sapphire fins that flare cleanly in planted tanks.',
    imageUrl: '/src/assets/images/fish_blue_betta_1798371087073.jpg',
    sizeLabel: '2.5 in',
    availability: 'In Stock',
    deliveryAvailable: true,
    deliveryNote: '',
    featured: true,
    sortOrder: 1,
  },
  {
    id: 'cobalt-diamond-discus',
    name: 'Cobalt Blue Diamond Discus',
    scientificName: 'Symphysodon aequifasciatus',
    category: 'Discus',
    priceInr: 1850,
    priceUnit: 'per fish',
    description:
      'Graceful centerpiece discus with luminous metallic blue patterning and calm schooling behaviour ideal for warm, calm community aquariums.',
    imageUrl: '/src/assets/images/fish_blue_discus_1798371086987.jpg',
    sizeLabel: '3.5 - 4 in',
    availability: 'In Stock',
    deliveryAvailable: true,
    deliveryNote: '',
    featured: true,
    sortOrder: 2,
  },
  {
    id: 'electric-blue-moscow-guppy',
    name: 'Electric Blue Moscow Guppy',
    scientificName: 'Poecilia reticulata',
    category: 'Guppy',
    priceInr: 220,
    priceUnit: 'per pair',
    description:
      'Active freshwater breeding pair displaying rich midnight-blue bodies and broad iridescent fan tails under standard aquarium lighting.',
    imageUrl: '/src/assets/images/fish_blue_guppy_1798371088887.jpg',
    sizeLabel: '1.5 in',
    availability: 'In Stock',
    deliveryAvailable: true,
    deliveryNote: '',
    featured: true,
    sortOrder: 3,
  },
  {
    id: 'blue-pearl-kamfa-flowerhorn',
    name: 'Blue Pearl Kamfa Flowerhorn',
    scientificName: 'Hybrid Cichlid',
    category: 'Cichlid',
    priceInr: 3200,
    priceUnit: 'per fish',
    description:
      'Bold interactive cichlid with dense electric-blue pearling layered over deep ruby tones. Hand-raised for confident tank presence.',
    imageUrl: '/src/assets/images/fish_flowerhorn_cichlid_1798371088550.jpg',
    sizeLabel: '4 - 5 in',
    availability: 'Limited Stock',
    deliveryAvailable: true,
    deliveryNote: '',
    featured: true,
    sortOrder: 4,
  },
  {
    id: 'blue-base-asian-arowana',
    name: 'Blue Base Asian Arowana',
    scientificName: 'Scleropages formosus',
    category: 'Arowana',
    priceInr: 18500,
    priceUnit: 'per fish',
    description:
      'Signature showcase predator with polished sapphire-tinted metallic scales and calm surface-gliding posture suited for spacious tanks.',
    imageUrl: '/src/assets/images/fish_blue_arowana_1798371088844.jpg',
    sizeLabel: '8 - 10 in',
    availability: 'Pre-Order',
    deliveryAvailable: true,
    deliveryNote: '',
    featured: true,
    sortOrder: 5,
  },
  {
    id: 'azure-planted-nano-combo',
    name: 'Azure Planted Nano Trio',
    scientificName: 'Betta & Blue Moscow Selection',
    category: 'Other',
    priceInr: 890,
    priceUnit: 'per curated set',
    description:
      'Farm-selected freshwater starter pairing from our clean planted racks. Enquire for current species combination available at the farm.',
    imageUrl: '/src/assets/images/hero_azure_aquarium_1798371085274.jpg',
    sizeLabel: 'Mixed sizes',
    availability: 'Limited Stock',
    deliveryAvailable: true,
    deliveryNote: '',
    featured: false,
    sortOrder: 6,
  },
];

export const DEFAULT_INSTAGRAM_GALLERY: InstagramPost[] = [
  {
    id: 'ig-betta-flare',
    caption: 'Royal Sapphire Halfmoon flaring under morning aquarium light.',
    imageUrl: '/src/assets/images/fish_blue_betta_1798371087073.jpg',
    postUrl: 'https://www.instagram.com/azure_fins/',
    tag: 'Halfmoon Betta',
    sortOrder: 1,
  },
  {
    id: 'ig-discus-glow',
    caption: 'Cobalt Blue Diamond Discus settled into calm planted water.',
    imageUrl: '/src/assets/images/fish_blue_discus_1798371086987.jpg',
    postUrl: 'https://www.instagram.com/azure_fins/',
    tag: 'Discus Collection',
    sortOrder: 2,
  },
  {
    id: 'ig-guppy-duo',
    caption: 'Fresh tank-raised Electric Blue Moscow Guppy pairs ready for enquiry.',
    imageUrl: '/src/assets/images/fish_blue_guppy_1798371088887.jpg',
    postUrl: 'https://www.instagram.com/azure_fins/',
    tag: 'Blue Moscow',
    sortOrder: 3,
  },
  {
    id: 'ig-flowerhorn',
    caption: 'Dense blue pearl markings on our latest Kamfa Flowerhorn.',
    imageUrl: '/src/assets/images/fish_flowerhorn_cichlid_1798371088550.jpg',
    postUrl: 'https://www.instagram.com/azure_fins/',
    tag: 'Kamfa Cichlid',
    sortOrder: 4,
  },
];
