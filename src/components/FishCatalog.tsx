import { useMemo, useState } from 'react';
import { MessageCircle, Search, Truck } from 'lucide-react';
import {
  buildFishWhatsAppUrl,
  formatInr,
  hasConfiguredWhatsApp,
  type BusinessSettings,
  type FishCategory,
  type FishProduct,
  type KeralaDistrict,
} from '../types';
import { KeralaDistrictSelector } from './KeralaDistrictSelector';
import { SafeImage } from './SafeImage';

interface FishCatalogProps {
  fishList: FishProduct[];
  settings: BusinessSettings;
  isLoading: boolean;
  selectedDistrict: KeralaDistrict | '';
  customerPhone: string;
  onDistrictChange: (district: KeralaDistrict | '') => void;
  onCustomerPhoneChange: (phone: string) => void;
  onSelectFish: (fish: FishProduct) => void;
}

export function FishCatalog({
  fishList,
  settings,
  isLoading,
  selectedDistrict,
  customerPhone,
  onDistrictChange,
  onCustomerPhoneChange,
  onSelectFish,
}: FishCatalogProps) {
  const [activeCategory, setActiveCategory] = useState<'All' | FishCategory>('All');
  const [searchTerm, setSearchTerm] = useState('');

  const categories = useMemo(() => {
    const present = Array.from(new Set(fishList.map((f) => f.category)));
    return ['All', ...present] as Array<'All' | FishCategory>;
  }, [fishList]);

  const filteredFish = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return fishList.filter((fish) => {
      const matchCat = activeCategory === 'All' || fish.category === activeCategory;
      const matchQuery =
        !q ||
        fish.name.toLowerCase().includes(q) ||
        fish.scientificName.toLowerCase().includes(q) ||
        fish.category.toLowerCase().includes(q) ||
        fish.description.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [fishList, activeCategory, searchTerm]);

  const hasWhatsApp = hasConfiguredWhatsApp(settings.whatsappNumber);
  const enquiry = { district: selectedDistrict, customerPhone };

  return (
    <section
      id="collection"
      className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-20"
    >
      <span id="products" className="sr-only scroll-mt-20" aria-hidden="true" />
      {/* Section Heading */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F0F7FF] tracking-tight text-balance">
            Aquarium Fish Collection
          </h2>
          <p className="mt-2.5 text-sm sm:text-[15px] text-[#9FC3E6] max-w-xl leading-relaxed">
            Healthy tank-raised Betta, Discus, Guppy, Flowerhorn, and Arowana prepared for home aquariums and collectors across Kerala.
          </p>
        </div>

        {/* Search Control */}
        <label className="relative block w-full md:w-72 shrink-0">
          <span className="sr-only">Search aquarium fish</span>
          <Search className="w-4 h-4 text-[#7CB0E0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search species or variety..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#071a33]/70 border border-sky-300/18 text-sm text-[#F0F7FF] placeholder:text-[#78A3CC] focus:outline-none focus:border-[#2EA8FF] focus:ring-1 focus:ring-[#2EA8FF] transition-colors"
          />
        </label>
      </div>

      {/* Interactive Kerala District Selector & Optional Callback Number */}
      <div className="mb-8">
        <KeralaDistrictSelector
          selectedDistrict={selectedDistrict}
          customerPhone={customerPhone}
          settings={settings}
          onDistrictChange={onDistrictChange}
          onCustomerPhoneChange={onCustomerPhoneChange}
        />
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-8">
        {categories.map((cat) => {
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`bio-btn px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2EA8FF] ${
                active
                  ? 'bg-[var(--accent-primary)] text-white border border-sky-300/30'
                  : 'bg-[#071a33]/55 text-[#A9CBEB] border border-sky-300/12 hover:text-white hover:border-sky-300/30'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {[1, 2, 3].map((n) => (
            <div key={n} className="glass-card rounded-2xl overflow-hidden animate-pulse">
              <div className="aspect-[4/3] bg-[#0a2344]" />
              <div className="p-6 space-y-3">
                <div className="h-3 w-1/3 bg-[#12335e] rounded" />
                <div className="h-5 w-2/3 bg-[#12335e] rounded" />
                <div className="h-10 w-full bg-[#0d2748] rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredFish.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center">
          <h3 className="font-display text-xl font-semibold text-[#F0F7FF]">
            No matching fish found
          </h3>
          <p className="mt-2 text-sm text-[#9FC3E6]">
            Try choosing another category or clearing your search filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('All');
              setSearchTerm('');
            }}
            className="bio-btn mt-5 px-5 py-2 rounded-lg bg-[var(--accent-primary)] hover:brightness-110 text-white text-xs font-semibold transition-all"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredFish.map((fish) => {
            const orderUrl = buildFishWhatsAppUrl(settings, fish, enquiry);
            const availabilityColor =
              fish.availability === 'In Stock'
                ? 'text-[#7BE0BA]'
                : fish.availability === 'Limited Stock'
                ? 'text-[#F5CC7B]'
                : fish.availability === 'Pre-Order'
                ? 'text-[#84CAFF]'
                : 'text-[#F1A3A8]';

            return (
              <article
                key={fish.id}
                className="glass-card bio-card rounded-2xl overflow-hidden flex flex-col"
              >
                {/* Product Photograph with subtle caustic glint */}
                <button
                  type="button"
                  onClick={() => onSelectFish(fish)}
                  className="block relative aspect-[4/3] overflow-hidden bg-[#041022] text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2EA8FF]"
                >
                  <SafeImage
                    src={fish.imageUrl}
                    alt={`${fish.name}${fish.scientificName ? ` (${fish.scientificName})` : ''} – ${fish.category} aquarium fish`}
                    fallbackTitle={fish.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="caustic-wave-soft opacity-0 group-hover:opacity-25 transition-opacity duration-500" aria-hidden="true" />
                  <div
                    className="absolute inset-x-0 bottom-0 h-16 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(180deg, transparent 0%, rgba(5, 19, 39, 0.72) 100%)',
                    }}
                  />
                </button>

                {/* Uniform Card Body */}
                <div className="p-6 flex flex-col flex-1">
                  {/* Quiet Unboxed Metadata */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#91B8DD]">
                    <span>{fish.category}</span>
                    {fish.sizeLabel && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{fish.sizeLabel}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className={`font-medium ${availabilityColor}`}>
                      {fish.availability}
                    </span>
                  </div>

                  {/* Fish Name */}
                  <h3 className="mt-2 font-display text-xl font-semibold text-[#F0F7FF] leading-snug">
                    <button
                      type="button"
                      onClick={() => onSelectFish(fish)}
                      className="text-left hover:text-[#7FD1FF] transition-colors focus-visible:outline-none focus-visible:underline"
                    >
                      {fish.name}
                    </button>
                  </h3>

                  {fish.scientificName && (
                    <p className="mt-0.5 text-xs italic text-[#84AED6]">
                      {fish.scientificName}
                    </p>
                  )}

                  {/* Description */}
                  <p className="mt-2 text-sm text-[#A9CBEB] leading-relaxed line-clamp-2 flex-1">
                    {fish.description}
                  </p>

                  {/* Delivery Availability Line */}
                  <div className="mt-4 pt-4 border-t border-sky-300/12 flex items-start gap-2 text-xs text-[#B6D6F2]">
                    <Truck className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#5BB8FF]" />
                    <span>
                      {fish.deliveryAvailable
                        ? fish.deliveryNote.trim() ||
                          (selectedDistrict
                            ? `Delivery available to ${selectedDistrict}, Kerala`
                            : 'Kerala-wide delivery available')
                        : 'Farm pickup only'}
                    </span>
                  </div>

                  {/* Price & Action */}
                  <div className="mt-5 flex items-end justify-between gap-3">
                    <div>
                      <div className="font-mono tabular-nums text-xl font-semibold text-[#F4FAFF]">
                        {formatInr(fish.priceInr)}
                      </div>
                      <div className="text-xs text-[#8BB3D9]">{fish.priceUnit}</div>
                    </div>

                    {orderUrl ? (
                      <a
                        href={orderUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bio-btn inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:brightness-110 text-white text-xs font-semibold transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8AD8FF]"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        Order Now
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSelectFish(fish)}
                        className="bio-btn px-4 py-2.5 rounded-xl bg-sky-400/10 hover:bg-sky-400/20 border border-sky-300/20 text-[#CFE8FF] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8AD8FF]"
                      >
                        View Details
                      </button>
                    )}
                  </div>

                  {!hasWhatsApp && (
                    <p className="mt-3 text-xs text-[#8CB2D6]">
                      Contact details coming soon.
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
