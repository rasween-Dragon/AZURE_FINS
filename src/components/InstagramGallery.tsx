import { ArrowUpRight, Instagram } from 'lucide-react';
import type { BusinessSettings, InstagramPost } from '../types';
import { SafeImage } from './SafeImage';

interface InstagramGalleryProps {
  settings: BusinessSettings;
  posts: InstagramPost[];
}

export function InstagramGallery({ settings, posts }: InstagramGalleryProps) {
  return (
    <section
      id="gallery"
      className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-20"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
        <div>
          <p className="text-xs font-semibold tracking-[0.12em] text-[#7FD1FF]">
            {settings.instagramHandle}
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#F0F7FF] tracking-tight text-balance">
            From Our Aquariums
          </h2>
          <p className="mt-2 text-sm sm:text-[15px] text-[#9FC3E6] max-w-lg leading-relaxed">
            Follow our latest tank-raised Betta, Discus, Guppy, Flowerhorn, and Arowana arrivals, care updates, and aquarium moments from Kerala on Instagram.
          </p>
        </div>

        <a
          href={settings.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="bio-btn inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:brightness-110 text-white text-sm font-semibold transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8AD8FF]"
        >
          <Instagram className="w-4 h-4" />
          Follow {settings.instagramHandle}
        </a>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {posts.map((post) => (
          <a
            key={post.id}
            href={post.postUrl || settings.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group glass-card bio-card relative aspect-square rounded-2xl overflow-hidden block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2EA8FF]"
          >
            <SafeImage
              src={post.imageUrl}
              alt={`${post.caption} – ${post.tag || settings.businessName}`}
              fallbackTitle={post.tag || settings.instagramHandle}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div
              className="absolute inset-0 flex flex-col justify-end p-5 transition-opacity duration-200"
              style={{
                background:
                  'linear-gradient(180deg, rgba(3, 12, 28, 0.06) 30%, rgba(2, 9, 22, 0.88) 100%)',
              }}
            >
              <div className="flex items-center justify-between gap-2 text-xs text-[#8DD3FF]">
                <span className="truncate">{post.tag || settings.instagramHandle}</span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-80 group-hover:opacity-100" />
              </div>
              <p className="mt-1.5 text-xs text-[#E5F2FF] leading-relaxed line-clamp-2">
                {post.caption}
              </p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
