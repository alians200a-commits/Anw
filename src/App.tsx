import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { FEATURES } from './config/features';
import { MotionConfig } from 'motion/react';
import { BottomNav, type AppTab } from './components/BottomNav';
import { AboutSheet } from './components/AboutSheet';
import { FavoritesScreen } from './components/FavoritesScreen';
import { GuideScreen, type GuideSection } from './components/GuideScreen';
import { HomeScreen } from './components/HomeScreen';
import { KingdomHeader } from './components/KingdomHeader';
import { SideNavColumn, SideNavDrawer, type NavLocation, type NavTarget } from './components/SideNav';
import type { DrugClass } from './data/drugs';
import { reportRuntimeIssue } from './utils/runtimeDiagnostics';

// The games and the education world are large and only some readers open
// them, so they load on first use instead of with the first page.
const GamesHub = lazy(() => import('./components/GamesHub').then((module) => ({ default: module.GamesHub })));
const EducationScreen = lazy(() => import('./components/EducationScreen').then((module) => ({ default: module.EducationScreen })));

function ScreenLoading() {
  return (
    <div role="status" className="grid min-h-[40vh] place-items-center text-[12px] font-black text-[#526675]">
      جاري التحميل…
    </div>
  );
}

const FAVORITES_KEY = 'kingdom-anesthesia:favorites';

function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    const values = raw ? JSON.parse(raw) : [];
    const safeValues = Array.isArray(values)
      ? values.filter((value): value is string => typeof value === 'string' && value.length <= 200)
      : [];
    return new Set<string>(safeValues);
  } catch (error) {
    reportRuntimeIssue('favorites-storage', error);
    return new Set<string>();
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [guideSection, setGuideSection] = useState<GuideSection>('drugs');
  const [guideDrugClass, setGuideDrugClass] = useState<'all' | DrugClass>('all');
  const [guideQuery, setGuideQuery] = useState('');
  const [favorites, setFavorites] = useState<Set<string>>(() => loadFavorites());
  const [aboutOpen, setAboutOpen] = useState(false);
  const [educationOpen, setEducationOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(Array.from(favorites)));
    } catch (error) {
      reportRuntimeIssue('favorites-storage', error);
    }
  }, [favorites]);

  // The drawer is for narrow screens only; close it if the window widens to
  // the layout that shows the side panel permanently.
  useEffect(() => {
    if (!menuOpen) return;
    const wide = window.matchMedia('(min-width: 1024px)');
    const closeIfWide = () => {
      if (wide.matches) setMenuOpen(false);
    };
    closeIfWide();
    wide.addEventListener('change', closeIfWide);
    return () => wide.removeEventListener('change', closeIfWide);
  }, [menuOpen]);

  const handleTabChange = (tab: AppTab) => {
    // The simulation is switched off for now (it shows «قريباً»).
    if (tab === 'games' && !FEATURES.simulation) return;
    setEducationOpen(false);
    if (tab === 'guide' && activeTab !== 'guide') {
      setGuideQuery('');
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleGuideSectionChange = (section: GuideSection) => {
    setGuideSection(section);
    setGuideQuery('');
    if (section === 'drugs') setGuideDrugClass('all');
  };

  // Stable reference: HomeScreen rebuilds its ~400-item search index whenever
  // this function changes, which used to happen on every render.
  const openGuide = useCallback((
    section: GuideSection,
    drugClass: 'all' | DrugClass = 'all',
    initialQuery = ''
  ) => {
    setGuideSection(section);
    setGuideQuery(initialQuery);
    if (section === 'drugs') setGuideDrugClass(drugClass);
    setActiveTab('guide');
    setEducationOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const toggleFavorite = (id: string) => {
    setFavorites((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const navigate = (target: NavTarget) => {
    setMenuOpen(false);
    if (target.kind === 'guide') {
      openGuide(target.section);
      return;
    }
    if (target.kind === 'education') {
      setEducationOpen(true);
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    handleTabChange(target.kind);
  };

  const navLocation: NavLocation = educationOpen
    ? 'education'
    : activeTab === 'guide'
      ? `guide:${guideSection}`
      : activeTab;

  const sideNavProps = {
    location: navLocation,
    favoritesCount: favorites.size,
    onNavigate: navigate,
    onOpenAbout: () => {
      setMenuOpen(false);
      setAboutOpen(true);
    }
  };

  let screen;
  if (educationOpen) {
    screen = <EducationScreen onBack={() => { setEducationOpen(false); window.scrollTo({ top: 0, behavior: 'auto' }); }} />;
  } else if (activeTab === 'guide') {
    screen = (
      <GuideScreen
        section={guideSection}
        onSectionChange={handleGuideSectionChange}
        favorites={favorites}
        onToggleFavorite={toggleFavorite}
        initialDrugClass={guideDrugClass}
        initialQuery={guideQuery}
      />
    );
  } else if (activeTab === 'games' && FEATURES.simulation) {
    screen = <GamesHub />;
  } else if (activeTab === 'favorites') {
    screen = (
      <FavoritesScreen
        favorites={favorites}
        onToggleFavorite={toggleFavorite}
        onExplore={() => openGuide('drugs')}
      />
    );
  } else {
    screen = (
      <HomeScreen
        openGuide={openGuide}
        onOpenGames={() => handleTabChange('games')}
        onOpenEducation={() => { setEducationOpen(true); window.scrollTo({ top: 0, behavior: 'auto' }); }}
      />
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        dir="rtl"
        className="min-h-screen bg-white text-[#183149] selection:bg-[#CCA039]/30 selection:text-[#0A2037]"
      >
      <KingdomHeader onOpenMenu={() => setMenuOpen(true)} />

      <div className="mx-auto flex w-full max-w-6xl lg:gap-6 lg:px-6">
        <SideNavColumn {...sideNavProps} />

        <main className="relative mx-auto w-full min-w-0 max-w-3xl flex-1 px-4 pb-24 pt-4 sm:px-6 sm:pt-5 lg:px-0 lg:pb-12">
          <div
            key={activeTab}
            className={activeTab === 'guide' ? 'readable-guide-content' : undefined}
          >
            <Suspense fallback={<ScreenLoading />}>{screen}</Suspense>
          </div>
        </main>
      </div>

        <BottomNav active={activeTab} onChange={handleTabChange} />
        {menuOpen ? <SideNavDrawer {...sideNavProps} onClose={() => setMenuOpen(false)} /> : null}
        {aboutOpen ? <AboutSheet onClose={() => setAboutOpen(false)} /> : null}
      </div>
    </MotionConfig>
  );
}
