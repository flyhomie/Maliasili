import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { MapView } from './components/MapView';
import { DiscoveryView } from './components/DiscoveryView';
import { DirectoryView } from './components/DirectoryView';
import { TradeView } from './components/TradeView';
import { LegalView } from './components/LegalView';
import { AnalyticsView } from './components/AnalyticsView';
import { AiAssistant } from './components/AiAssistant';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { DealerModal } from './components/DealerModal';
import { LocationModal } from './components/LocationModal';
import { DetailModal } from './components/DetailModal';
import { LegalNavigatorModal } from './components/LegalNavigatorModal';
import { DiscoverPinWidget } from './components/DiscoverPinWidget';
import { MobileBottomBar } from './components/MobileBottomBar';
import { User, LocationItem, CountryCode } from './types';
import { getCurrentUser, setCurrentUser, getLocations, addLocation } from './utils/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('map');
  const [currentUser, setCurrentUserState] = useState<User | null>(null);
  const [locations, setLocations] = useState<LocationItem[]>([]);
  
  // Theme & Header Hide state
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [isHeaderHidden, setIsHeaderHidden] = useState<boolean>(false);

  // Modals state
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);
  const [isDealerOpen, setIsDealerOpen] = useState<boolean>(false);
  const [isAddLocationOpen, setIsAddLocationOpen] = useState<boolean>(false);
  const [isLegalNavigatorOpen, setIsLegalNavigatorOpen] = useState<boolean>(false);
  const [legalNavigatorCountry, setLegalNavigatorCountry] = useState<CountryCode>('Kenya');
  const [addLat, setAddLat] = useState<number | undefined>(undefined);
  const [addLng, setAddLng] = useState<number | undefined>(undefined);
  const [selectedLocation, setSelectedLocation] = useState<LocationItem | null>(null);

  // Initial load
  useEffect(() => {
    const user = getCurrentUser();
    setCurrentUserState(user);

    const locs = getLocations();
    setLocations(locs);
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const toggleHideHeader = () => {
    setIsHeaderHidden((prev) => !prev);
  };

  const handleSignOut = () => {
    if (confirm('Are you sure you want to sign out?')) {
      setCurrentUser(null);
      setCurrentUserState(null);
    }
  };

  const handleOpenAddLocation = (lat?: number, lng?: number) => {
    let activeUser = currentUser || getCurrentUser();
    if (activeUser && !currentUser) {
      setCurrentUserState(activeUser);
    }
    if (!activeUser) {
      setIsAuthOpen(true);
      return;
    }
    setAddLat(lat);
    setAddLng(lng);
    setIsAddLocationOpen(true);
  };

  const handleAddLocationSuccess = (newLoc: LocationItem) => {
    const updated = addLocation(newLoc);
    setLocations(updated);
  };

  const shopsCount = locations.filter((l) => l.type === 'shop').length;
  const quarriesCount = locations.filter((l) => l.type === 'quarry').length;

  const isDark = theme === 'dark';

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-300 selection:bg-amber-500 selection:text-slate-950 pb-16 md:pb-0 ${
      isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
    }`}>
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenDealer={() => setIsDealerOpen(true)}
        onOpenAddLocation={() => handleOpenAddLocation()}
        onOpenLegalNavigator={() => setIsLegalNavigatorOpen(true)}
        onSignOut={handleSignOut}
        onSelectUser={(u) => setCurrentUserState(u)}
        depositsCount={locations.length}
        theme={theme}
        onToggleTheme={toggleTheme}
        isHeaderHidden={isHeaderHidden}
        onToggleHideHeader={toggleHideHeader}
      />

      {/* Main Content Area */}
      <main className="flex-1 relative">
        {/* Render Hero Banner for Map view unless header is hidden */}
        {activeTab === 'map' && (
          <>
            {!isHeaderHidden && (
              <Hero
                onExploreMap={() => {
                  const el = document.getElementById('map-container-wrapper');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                onOpenAuth={() => setIsAuthOpen(true)}
                onOpenAi={() => setActiveTab('ai')}
                onOpenAddLocation={() => handleOpenAddLocation()}
                onOpenDiscovery={() => setActiveTab('discovery')}
                onOpenTrade={() => setActiveTab('trade')}
                currentUser={currentUser}
                totalLocations={locations.length}
                shopsCount={shopsCount}
                quarriesCount={quarriesCount}
              />
            )}

            <div id="map-container-wrapper">
              <MapView
                locations={locations}
                onSelectLocation={(loc) => setSelectedLocation(loc)}
                onOpenAddLocation={(lat, lng) => handleOpenAddLocation(lat, lng)}
                isHeaderHidden={isHeaderHidden}
                onToggleHideHeader={toggleHideHeader}
                theme={theme}
              />
            </div>
          </>
        )}

        {activeTab === 'discovery' && (
          <DiscoveryView
            currentUser={currentUser}
            onOpenAuth={() => setIsAuthOpen(true)}
            onLocationAdded={handleAddLocationSuccess}
            onSelectLocation={(loc) => setSelectedLocation(loc)}
            theme={theme}
          />
        )}

        {activeTab === 'directory' && (
          <DirectoryView
            locations={locations}
            onSelectLocation={(loc) => setSelectedLocation(loc)}
            theme={theme}
          />
        )}

        {activeTab === 'trade' && <TradeView />}

        {activeTab === 'legal' && (
          <LegalView 
            theme={theme} 
            onOpenLegalNavigator={(country) => {
              if (country) setLegalNavigatorCountry(country);
              setIsLegalNavigatorOpen(true);
            }} 
            onOpenDealerModal={() => setIsDealerOpen(true)}
          />
        )}

        {activeTab === 'analytics' && <AnalyticsView />}

        {activeTab === 'ai' && <AiAssistant />}
      </main>

      {/* Footer */}
      {!isHeaderHidden && <Footer />}

      {/* Floating Discover and Pin Widget */}
      <DiscoverPinWidget
        onOpenAddLocation={() => handleOpenAddLocation()}
        onOpenDiscovery={() => setActiveTab('discovery')}
        onOpenMap={() => setActiveTab('map')}
        onOpenAi={() => setActiveTab('ai')}
        activeTab={activeTab}
      />

      {/* Modals */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={(u) => setCurrentUserState(u)}
      />

      <DealerModal
        isOpen={isDealerOpen}
        onClose={() => setIsDealerOpen(false)}
        currentUser={currentUser}
        onSuccess={(u) => setCurrentUserState(u)}
      />

      <LocationModal
        isOpen={isAddLocationOpen}
        onClose={() => setIsAddLocationOpen(false)}
        initialLat={addLat}
        initialLng={addLng}
        currentUser={currentUser}
        onSuccess={handleAddLocationSuccess}
      />

      <DetailModal
        location={selectedLocation}
        onClose={() => setSelectedLocation(null)}
      />

      <LegalNavigatorModal
        isOpen={isLegalNavigatorOpen}
        onClose={() => setIsLegalNavigatorOpen(false)}
        initialCountry={legalNavigatorCountry}
      />

      {/* Fixed Mobile Bottom Navigation Bar */}
      <MobileBottomBar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenDealer={() => setIsDealerOpen(true)}
        onOpenAddLocation={() => handleOpenAddLocation()}
        onSignOut={handleSignOut}
        theme={theme}
        onToggleTheme={toggleTheme}
        isHeaderHidden={isHeaderHidden}
        onToggleHideHeader={toggleHideHeader}
      />
    </div>
  );
};
