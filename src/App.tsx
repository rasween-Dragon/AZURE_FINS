import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { collection, doc, limit, onSnapshot, query, where } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import {
  DEFAULT_BUSINESS_SETTINGS,
  DEFAULT_FISH_CATALOG,
  DEFAULT_INSTAGRAM_GALLERY,
} from './data/defaultCatalog';
import type {
  BusinessSettings,
  FishProduct,
  InstagramPost,
  KeralaDistrict,
  SocialLink,
} from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { UnderwaterScene } from './components/UnderwaterScene';
import {
  UnderwaterEffectsCanvas,
  type TankMood,
} from './components/UnderwaterEffectsCanvas';
import { Navbar } from './components/Navbar';
import { HeroBanner } from './components/HeroBanner';
import { FishCatalog } from './components/FishCatalog';
import { FishDetailModal } from './components/FishDetailModal';
import { DeliverySection } from './components/DeliverySection';
import { InstagramGallery } from './components/InstagramGallery';
import { ContactFooter } from './components/ContactFooter';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLockScreen } from './components/AdminLockScreen';

const MOOD_STORAGE_KEY = 'azure_fins_tank_mood';
const DISTRICT_STORAGE_KEY = 'azure_fins_kerala_district';

function isAdminPath(pathname: string): boolean {
  const clean = pathname.replace(/\/+$/, '').toLowerCase();
  return clean === '/admin';
}

function loadInitialMood(): TankMood {
  try {
    const saved = window.localStorage.getItem(MOOD_STORAGE_KEY);
    if (saved === 'sunlit' || saved === 'azure' || saved === 'moonlight') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'azure';
}

function loadInitialDistrict(): KeralaDistrict | '' {
  try {
    const saved = window.localStorage.getItem(DISTRICT_STORAGE_KEY);
    return (saved as KeralaDistrict) || '';
  } catch {
    return '';
  }
}

function StorefrontApp() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() =>
    isAdminPath(window.location.pathname)
  );
  const [pinUnlocked, setPinUnlocked] = useState(false);
  const [forcePinSetup, setForcePinSetup] = useState(false);

  const [selectedFish, setSelectedFish] = useState<FishProduct | null>(null);
  const [tankMood, setTankMood] = useState<TankMood>(loadInitialMood);
  const [selectedDistrict, setSelectedDistrict] = useState<KeralaDistrict | ''>(loadInitialDistrict);
  const [customerPhone, setCustomerPhone] = useState('');

  const [settings, setSettings] = useState<BusinessSettings>(DEFAULT_BUSINESS_SETTINGS);
  const [firestoreFish, setFirestoreFish] = useState<FishProduct[]>([]);
  const [fishLoaded, setFishLoaded] = useState(false);
  const [firestorePosts, setFirestorePosts] = useState<InstagramPost[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);

  // Listen for browser back/forward navigation between / and /admin
  useEffect(() => {
    const handlePopState = () => {
      const nextIsAdmin = isAdminPath(window.location.pathname);
      setIsAdminRoute(nextIsAdmin);
      if (!nextIsAdmin) {
        setPinUnlocked(false);
        setForcePinSetup(false);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const existing = document.head.querySelector('link[rel="canonical"]');
    if (isAdminRoute) {
      existing?.remove();
    } else if (!existing) {
      const link = document.createElement('link');
      link.rel = 'canonical';
      link.href = 'https://azure-fins.vercel.app/';
      document.head.appendChild(link);
    }
  }, [isAdminRoute]);

  const exitAdmin = useCallback(() => {
    window.history.pushState({}, '', '/');
    setIsAdminRoute(false);
    setPinUnlocked(false);
    setForcePinSetup(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-tank-mood', tankMood);
    try {
      window.localStorage.setItem(MOOD_STORAGE_KEY, tankMood);
    } catch {
      // Ignore storage access errors
    }
  }, [tankMood]);

  useEffect(() => {
    try {
      if (selectedDistrict) {
        window.localStorage.setItem(DISTRICT_STORAGE_KEY, selectedDistrict);
      } else {
        window.localStorage.removeItem(DISTRICT_STORAGE_KEY);
      }
    } catch {
      // Ignore storage access errors
    }
  }, [selectedDistrict]);

  useEffect(() => {
    return onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
  }, []);

  useEffect(() => {
    const unsubSettings = onSnapshot(
      doc(db, 'settings', 'business'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as Partial<BusinessSettings>;
          setSettings({
            ...DEFAULT_BUSINESS_SETTINGS,
            ...data,
          });
        } else {
          setSettings(DEFAULT_BUSINESS_SETTINGS);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'settings/business');
      }
    );

    const fishQuery = query(
      collection(db, 'fish'),
      where('sortOrder', '>=', 0),
      limit(50)
    );
    const unsubFish = onSnapshot(
      fishQuery,
      (snapshot) => {
        const items = snapshot.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<FishProduct, 'id'>) }))
          .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        setFirestoreFish(items);
        setFishLoaded(true);
      },
      (error) => {
        setFishLoaded(true);
        handleFirestoreError(error, OperationType.LIST, 'fish');
      }
    );

    const igQuery = query(
      collection(db, 'instagram'),
      where('sortOrder', '>=', 0),
      limit(20)
    );
    const unsubIg = onSnapshot(
      igQuery,
      (snapshot) => {
        const items = snapshot.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<InstagramPost, 'id'>) }))
          .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        setFirestorePosts(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'instagram');
      }
    );

    const socialQuery = query(
      collection(db, 'socialLinks'),
      where('sortOrder', '>=', 0),
      limit(20)
    );
    const unsubSocial = onSnapshot(
      socialQuery,
      (snapshot) => {
        const items = snapshot.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<SocialLink, 'id'>) }))
          .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        setSocialLinks(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'socialLinks');
      }
    );

    return () => {
      unsubSettings();
      unsubFish();
      unsubIg();
      unsubSocial();
    };
  }, []);

  // Direct /admin route: render full-screen skull + amber passcode lock screen first
  if (isAdminRoute && !pinUnlocked) {
    return (
      <AdminLockScreen
        forceSetupMode={forcePinSetup}
        onUnlock={() => {
          setForcePinSetup(false);
          setPinUnlocked(true);
        }}
        onForgotBypassWithGoogle={() => {
          setForcePinSetup(false);
          setPinUnlocked(true);
        }}
        onExit={exitAdmin}
      />
    );
  }

  // Unlocked /admin dashboard view (still verified by Google Auth + Firestore rules)
  if (isAdminRoute && pinUnlocked) {
    return (
      <div className="relative min-h-screen overflow-x-clip">
        <UnderwaterScene />
        <main className="relative z-10">
          <AdminDashboard
            user={user}
            authReady={authReady}
            settings={settings}
            firestoreFish={firestoreFish}
            hasRemoteCatalog={firestoreFish.length > 0}
            firestorePosts={firestorePosts}
            hasRemoteGallery={firestorePosts.length > 0}
            socialLinks={socialLinks}
            onLockScreen={(resetPin = false) => {
              setForcePinSetup(resetPin);
              setPinUnlocked(false);
            }}
            onExit={exitAdmin}
          />
        </main>
      </div>
    );
  }

  const activeFishList =
    firestoreFish.length > 0 ? firestoreFish : DEFAULT_FISH_CATALOG;
  const activeGallery =
    firestorePosts.length > 0 ? firestorePosts : DEFAULT_INSTAGRAM_GALLERY;
  const enquiry = { district: selectedDistrict, customerPhone };

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <UnderwaterScene />
      <UnderwaterEffectsCanvas mood={tankMood} />

      <Navbar
        businessName={settings.businessName}
        instagramUrl={settings.instagramUrl}
      />

      <main className="relative z-10">
        <HeroBanner
          settings={settings}
          mood={tankMood}
          onMoodChange={setTankMood}
          enquiry={enquiry}
        />
        <FishCatalog
          fishList={activeFishList}
          settings={settings}
          isLoading={!fishLoaded}
          selectedDistrict={selectedDistrict}
          customerPhone={customerPhone}
          onDistrictChange={setSelectedDistrict}
          onCustomerPhoneChange={setCustomerPhone}
          onSelectFish={setSelectedFish}
        />
        <DeliverySection settings={settings} enquiry={enquiry} />
        <InstagramGallery settings={settings} posts={activeGallery} />
        <ContactFooter
          settings={settings}
          socialLinks={socialLinks}
          enquiry={enquiry}
        />
      </main>

      <FishDetailModal
        fish={selectedFish}
        settings={settings}
        selectedDistrict={selectedDistrict}
        customerPhone={customerPhone}
        onDistrictChange={setSelectedDistrict}
        onCustomerPhoneChange={setCustomerPhone}
        onClose={() => setSelectedFish(null)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StorefrontApp />
    </ErrorBoundary>
  );
}
