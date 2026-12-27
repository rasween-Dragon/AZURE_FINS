import { useEffect, useState } from 'react';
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

const MOOD_STORAGE_KEY = 'azure_fins_tank_mood';
const DISTRICT_STORAGE_KEY = 'azure_fins_kerala_district';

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
  const [isAdminView, setIsAdminView] = useState(false);
  const [selectedFish, setSelectedFish] = useState<FishProduct | null>(null);

  const [tankMood, setTankMood] = useState<TankMood>(loadInitialMood);
  const [selectedDistrict, setSelectedDistrict] = useState<KeralaDistrict | ''>(loadInitialDistrict);
  const [customerPhone, setCustomerPhone] = useState('');

  const [settings, setSettings] = useState<BusinessSettings>(DEFAULT_BUSINESS_SETTINGS);
  const [firestoreFish, setFirestoreFish] = useState<FishProduct[]>([]);
  const [fishLoaded, setFishLoaded] = useState(false);
  const [firestorePosts, setFirestorePosts] = useState<InstagramPost[]>([]);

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

    return () => {
      unsubSettings();
      unsubFish();
      unsubIg();
    };
  }, []);

  const hasRemoteCatalog = firestoreFish.length > 0;
  const hasRemoteGallery = firestorePosts.length > 0;
  const activeFishList = hasRemoteCatalog ? firestoreFish : DEFAULT_FISH_CATALOG;
  const activeGallery = hasRemoteGallery ? firestorePosts : DEFAULT_INSTAGRAM_GALLERY;
  const enquiry = { district: selectedDistrict, customerPhone };

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <UnderwaterScene />
      <UnderwaterEffectsCanvas mood={tankMood} />

      <Navbar
        businessName={settings.businessName}
        isAdminView={isAdminView}
        onOpenAdmin={() => {
          setIsAdminView((prev) => !prev);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <main className="relative z-10">
        {isAdminView ? (
          <AdminDashboard
            user={user}
            authReady={authReady}
            settings={settings}
            firestoreFish={firestoreFish}
            hasRemoteCatalog={hasRemoteCatalog}
            firestorePosts={firestorePosts}
            hasRemoteGallery={hasRemoteGallery}
            onExit={() => {
              setIsAdminView(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : (
          <>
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
              enquiry={enquiry}
              onOpenAdmin={() => {
                setIsAdminView(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </>
        )}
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
