import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  businessName: string;
  onOpenAdmin: () => void;
  isAdminView: boolean;
}

const NAV_LINKS = [
  { href: '#collection', label: 'Collection' },
  { href: '#delivery', label: 'Delivery' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#contact', label: 'Contact' },
];

export function Navbar({ businessName, onOpenAdmin, isAdminView }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-sky-300/12 bg-[#030b1a]/75 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Logo + Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            if (isAdminView) {
              e.preventDefault();
              onOpenAdmin();
            }
          }}
          className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-[0.14em] text-[#F0F7FF] azure-glow-subtle whitespace-nowrap shrink-0 hover:text-[#7FD1FF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2EA8FF] rounded-lg"
        >
          <img
            src="/assets/aistudio/57427b51-dc50-4830-ab5e-d7a494ac370e_280a7e29.png"
            alt={`${businessName} logo`}
            className="w-9 h-9 rounded-full object-cover ring-1 ring-sky-300/35 shadow-[0_0_16px_-2px_var(--accent-glow)] shrink-0"
          />
          <span>{businessName}</span>
        </a>

        {/* Zone 2: 4 Clean Single-Line Nav Links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#A9CBEB]">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => {
                if (isAdminView) onOpenAdmin();
              }}
              className="whitespace-nowrap shrink-0 py-1 hover:text-[#F0F7FF] border-b border-transparent hover:border-[#2EA8FF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2EA8FF] rounded-sm"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAdmin}
            className="px-4 py-2 rounded-lg text-xs font-semibold tracking-wide bg-[#147CE5]/90 hover:bg-[#2EA8FF] text-white border border-sky-300/25 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7FD1FF]"
          >
            {isAdminView ? 'View Store' : 'Admin'}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden p-2 rounded-lg text-[#C7E2FA] hover:bg-sky-400/10 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down nav */}
      {mobileOpen && (
        <nav className="md:hidden border-t border-sky-300/12 bg-[#041026]/95 backdrop-blur-xl px-5 py-4 flex flex-col gap-1">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => {
                setMobileOpen(false);
                if (isAdminView) onOpenAdmin();
              }}
              className="py-2.5 px-3 rounded-lg text-sm font-medium text-[#C8E3FC] hover:bg-sky-400/10 hover:text-white transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
