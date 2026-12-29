import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Fish,
  Instagram,
  LayoutTemplate,
  Link as LinkIcon,
  Lock,
  Phone,
} from 'lucide-react';
import type {
  BusinessSettings,
  FishProduct,
  InstagramPost,
  SocialLink,
} from '../types';
import { AdminSettingsTab } from './admin/AdminSettingsTab';
import { AdminFishTab } from './admin/AdminFishTab';
import { AdminInstagramTab } from './admin/AdminInstagramTab';
import { AdminSocialLinksTab } from './admin/AdminSocialLinksTab';

type AdminTab = 'contact-delivery' | 'fish' | 'brand' | 'instagram' | 'social-links';

interface AdminDashboardProps {
  adminPasscode: string;
  settings: BusinessSettings;
  firestoreFish: FishProduct[];
  hasRemoteCatalog: boolean;
  firestorePosts: InstagramPost[];
  hasRemoteGallery: boolean;
  socialLinks: SocialLink[];
  onLockScreen: () => void;
  onExit: () => void;
}

export function AdminDashboard({
  adminPasscode,
  settings,
  firestoreFish,
  hasRemoteCatalog,
  firestorePosts,
  hasRemoteGallery,
  socialLinks,
  onLockScreen,
  onExit,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('contact-delivery');
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 5000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const tabs: Array<{ id: AdminTab; label: string; icon: typeof Phone }> = [
    { id: 'contact-delivery', label: 'Contact & Delivery', icon: Phone },
    { id: 'fish', label: 'Fish Catalog', icon: Fish },
    { id: 'social-links', label: 'Social Links', icon: LinkIcon },
    { id: 'brand', label: 'Homepage & Brand', icon: LayoutTemplate },
    { id: 'instagram', label: 'Instagram Gallery', icon: Instagram },
  ];

  return (
    <section className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-sky-300/15">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#F0F7FF] tracking-tight">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#9FC3E6]">
            All changes update the live website immediately.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onLockScreen}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#FFA500]/35 bg-[#FFA500]/10 hover:bg-[#FFA500]/20 text-xs font-semibold text-[#FFCF70] whitespace-nowrap"
          >
            <Lock className="w-3.5 h-3.5" />
            Lock
          </button>
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-sky-300/20 text-xs font-semibold text-[#C8E3FC] hover:text-white hover:bg-sky-400/10 whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Storefront
          </button>
        </div>
      </div>

      {/* Status Notice */}
      {notice && (
        <div
          role="status"
          className={`rounded-xl px-4 py-3 text-sm flex items-center gap-2.5 border ${
            notice.type === 'success'
              ? 'bg-emerald-500/12 border-emerald-400/30 text-emerald-200'
              : 'bg-rose-500/12 border-rose-400/30 text-rose-200'
          }`}
        >
          {notice.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[#1684F0] text-white border border-sky-300/30'
                  : 'bg-[#071a33]/65 text-[#A9CBEB] border border-sky-300/14 hover:text-white hover:border-sky-300/30'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Active Tab Panel */}
      {activeTab === 'contact-delivery' && (
        <AdminSettingsTab
          mode="contact-delivery"
          settings={settings}
          adminPasscode={adminPasscode}
          onSaved={(text) => setNotice({ type: 'success', text })}
          onError={(text) => setNotice({ type: 'error', text })}
        />
      )}
      {activeTab === 'brand' && (
        <AdminSettingsTab
          mode="brand"
          settings={settings}
          adminPasscode={adminPasscode}
          onSaved={(text) => setNotice({ type: 'success', text })}
          onError={(text) => setNotice({ type: 'error', text })}
        />
      )}
      {activeTab === 'fish' && (
        <AdminFishTab
          firestoreFish={firestoreFish}
          hasRemoteCatalog={hasRemoteCatalog}
          adminPasscode={adminPasscode}
          onSaved={(text) => setNotice({ type: 'success', text })}
          onError={(text) => setNotice({ type: 'error', text })}
        />
      )}
      {activeTab === 'social-links' && (
        <AdminSocialLinksTab
          links={socialLinks}
          adminPasscode={adminPasscode}
          onSaved={(text) => setNotice({ type: 'success', text })}
          onError={(text) => setNotice({ type: 'error', text })}
        />
      )}
      {activeTab === 'instagram' && (
        <AdminInstagramTab
          firestorePosts={firestorePosts}
          hasRemoteGallery={hasRemoteGallery}
          defaultInstagramUrl={settings.instagramUrl}
          adminPasscode={adminPasscode}
          onSaved={(text) => setNotice({ type: 'success', text })}
          onError={(text) => setNotice({ type: 'error', text })}
        />
      )}
    </section>
  );
}
