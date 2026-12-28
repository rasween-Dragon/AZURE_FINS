import { useEffect, useState } from 'react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Fish,
  Instagram,
  KeyRound,
  LayoutTemplate,
  Link as LinkIcon,
  Lock,
  LogOut,
  Phone,
} from 'lucide-react';
import { auth, db, googleProvider } from '../firebase';
import {
  ADMIN_EMAIL,
  type BusinessSettings,
  type FishProduct,
  type InstagramPost,
  type SocialLink,
} from '../types';
import { AdminSettingsTab } from './admin/AdminSettingsTab';
import { AdminFishTab } from './admin/AdminFishTab';
import { AdminInstagramTab } from './admin/AdminInstagramTab';
import { AdminSocialLinksTab } from './admin/AdminSocialLinksTab';

type AdminTab = 'contact-delivery' | 'fish' | 'brand' | 'instagram' | 'social-links';

interface AdminDashboardProps {
  user: User | null;
  authReady: boolean;
  settings: BusinessSettings;
  firestoreFish: FishProduct[];
  hasRemoteCatalog: boolean;
  firestorePosts: InstagramPost[];
  hasRemoteGallery: boolean;
  socialLinks: SocialLink[];
  onLockScreen: (resetPin?: boolean) => void;
  onExit: () => void;
}

export function AdminDashboard({
  user,
  authReady,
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
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    let active = true;
    async function checkAdmin() {
      if (!user) {
        if (active) setIsAdmin(false);
        return;
      }
      if (user.email === ADMIN_EMAIL && user.emailVerified) {
        if (active) setIsAdmin(true);
        return;
      }
      if (!user.emailVerified) {
        if (active) setIsAdmin(false);
        return;
      }
      setCheckingRole(true);
      try {
        const snap = await getDoc(doc(db, 'admins', user.uid));
        if (active) setIsAdmin(snap.exists());
      } catch {
        if (active) setIsAdmin(false);
      } finally {
        if (active) setCheckingRole(false);
      }
    }
    void checkAdmin();
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 5000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const handleSignIn = async () => {
    setSigningIn(true);
    setNotice(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Sign-in was cancelled or blocked.',
      });
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setNotice(null);
  };

  if (!authReady || checkingRole) {
    return (
      <section className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 py-24 text-center">
        <p className="text-sm text-[#9FC3E6]">Checking administrator access...</p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="relative z-10 max-w-lg mx-auto px-5 sm:px-8 py-20">
        <div className="glass-panel rounded-3xl p-8 sm:p-10 text-center space-y-6">
          <div className="w-12 h-12 rounded-2xl bg-[#1684F0]/20 border border-sky-300/25 flex items-center justify-center mx-auto text-[#7FD1FF]">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F0F7FF]">
              Verify Admin Account
            </h1>
            <p className="mt-2.5 text-sm text-[#9FC3E6] leading-relaxed">
              Passcode accepted. Sign in with your authorized Google account to edit store settings, fish listings, delivery info, and social links.
            </p>
          </div>

          {notice && (
            <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
              {notice.text}
            </div>
          )}

          <div className="flex flex-col gap-3">
            <button
              type="button"
              disabled={signingIn}
              onClick={handleSignIn}
              className="bio-btn w-full py-3 rounded-xl bg-[#1684F0] hover:bg-[#2EA8FF] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
            >
              {signingIn ? 'Signing in...' : 'Sign in with Google'}
            </button>
            <button
              type="button"
              onClick={() => onLockScreen(false)}
              className="py-2 text-xs font-medium text-[#FFCF70] hover:text-[#FFA500] transition-colors"
            >
              Return to Passcode Lock
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-[#9FC3E6] hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Storefront
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="relative z-10 max-w-lg mx-auto px-5 sm:px-8 py-20">
        <div className="glass-panel rounded-3xl p-8 sm:p-10 text-center space-y-5">
          <AlertCircle className="w-9 h-9 text-[#F5CC7B] mx-auto" />
          <h1 className="font-display text-2xl font-semibold text-[#F0F7FF]">
            Access Restricted
          </h1>
          <p className="text-sm text-[#A9CBEB] leading-relaxed">
            Signed in as <span className="text-white font-medium">{user.email}</span>. This account is not authorized to edit {settings.businessName}.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-400/12 hover:bg-sky-400/20 border border-sky-300/20 text-white text-xs font-semibold"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
            <button
              type="button"
              onClick={onExit}
              className="px-5 py-2.5 rounded-xl bg-[#1684F0] hover:bg-[#2EA8FF] text-white text-xs font-semibold"
            >
              Back to Storefront
            </button>
          </div>
        </div>
      </section>
    );
  }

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
            Signed in as <span className="text-[#E0F0FF]">{user.email}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onLockScreen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#FFA500]/35 bg-[#FFA500]/10 hover:bg-[#FFA500]/20 text-xs font-semibold text-[#FFCF70] whitespace-nowrap"
          >
            <KeyRound className="w-3.5 h-3.5" />
            Change Passcode
          </button>
          <button
            type="button"
            onClick={() => onLockScreen(false)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-sky-300/20 text-xs font-semibold text-[#C8E3FC] hover:text-white hover:bg-sky-400/10 whitespace-nowrap"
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
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-400/10 hover:bg-sky-400/20 border border-sky-300/20 text-xs font-semibold text-[#E8F4FF] whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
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
          user={user}
          onSaved={(text) => setNotice({ type: 'success', text })}
          onError={(text) => setNotice({ type: 'error', text })}
        />
      )}
      {activeTab === 'brand' && (
        <AdminSettingsTab
          mode="brand"
          settings={settings}
          user={user}
          onSaved={(text) => setNotice({ type: 'success', text })}
          onError={(text) => setNotice({ type: 'error', text })}
        />
      )}
      {activeTab === 'fish' && (
        <AdminFishTab
          firestoreFish={firestoreFish}
          hasRemoteCatalog={hasRemoteCatalog}
          user={user}
          onSaved={(text) => setNotice({ type: 'success', text })}
          onError={(text) => setNotice({ type: 'error', text })}
        />
      )}
      {activeTab === 'social-links' && (
        <AdminSocialLinksTab
          links={socialLinks}
          user={user}
          onSaved={(text) => setNotice({ type: 'success', text })}
          onError={(text) => setNotice({ type: 'error', text })}
        />
      )}
      {activeTab === 'instagram' && (
        <AdminInstagramTab
          firestorePosts={firestorePosts}
          hasRemoteGallery={hasRemoteGallery}
          defaultInstagramUrl={settings.instagramUrl}
          user={user}
          onSaved={(text) => setNotice({ type: 'success', text })}
          onError={(text) => setNotice({ type: 'error', text })}
        />
      )}
    </section>
  );
}
