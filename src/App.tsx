import React, { useState, useEffect } from 'react';
import type { Place, Category, User } from './types';
import { AppStore, subscribeStorage } from './utils/storage';

// Components
import { RoleSwitcher } from './components/RoleSwitcher';
import { TabBar } from './components/TabBar';
import { ContextualAuthModal } from './components/ContextualAuthModal';
import { PlaceDetailsModal } from './components/PlaceDetailsModal';
import { AddPlaceModal } from './components/AddPlaceModal';
import { SuggestEditModal } from './components/SuggestEditModal';
import { ReportModal } from './components/ReportModal';
import { NotificationDrawer } from './components/NotificationDrawer';
import { BusinessAnalyticsModal } from './components/BusinessAnalyticsModal';
import { AdminDashboard } from './components/AdminDashboard';

// Views
import { HomeView } from './views/HomeView';
import { SearchView } from './views/SearchView';
import { FavoritesView } from './views/FavoritesView';
import { ProfileView } from './views/ProfileView';

export function App() {
  // Reactive Store State
  const [currentUser, setCurrentUser] = useState<User>(AppStore.getCurrentUser());
  const [places, setPlaces] = useState<Place[]>(AppStore.getPlaces());
  const [categories, setCategories] = useState<Category[]>(AppStore.getCategories());
  const [favorites, setFavorites] = useState<string[]>(
    AppStore.getFavorites()
      .filter((f) => f.user_id === currentUser.id)
      .map((f) => f.place_id)
  );

  // Tab & View Navigation
  const [activeTab, setActiveTab] = useState<'home' | 'search' | 'add' | 'favorites' | 'profile'>(
    'home'
  );
  const [searchInitialQuery, setSearchInitialQuery] = useState<string>('');

  // Modals & Overlays
  const [selectedPlaceDetails, setSelectedPlaceDetails] = useState<Place | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [suggestEditPlace, setSuggestEditPlace] = useState<Place | null>(null);
  const [reportPlace, setReportPlace] = useState<Place | null>(null);
  const [isNotifDrawerOpen, setIsNotifDrawerOpen] = useState(false);
  const [analyticsPlace, setAnalyticsPlace] = useState<Place | null>(null);
  const [isAdminDashboardOpen, setIsAdminDashboardOpen] = useState(false);

  // Contextual Auth Trigger
  const [authModal, setAuthModal] = useState<{ isOpen: boolean; actionName: string }>({
    isOpen: false,
    actionName: '',
  });

  // Subscribe to AppStore changes
  useEffect(() => {
    const syncState = () => {
      const u = AppStore.getCurrentUser();
      setCurrentUser(u);
      setPlaces(AppStore.getPlaces());
      setCategories(AppStore.getCategories());
      setFavorites(
        AppStore.getFavorites()
          .filter((f) => f.user_id === u.id)
          .map((f) => f.place_id)
      );
    };

    const unsubscribe = subscribeStorage(syncState);
    syncState();
    return () => unsubscribe();
  }, []);

  // Require Auth Helper
  const handleRequireAuth = (actionName: string) => {
    setAuthModal({ isOpen: true, actionName });
  };

  // Tab Change Handler
  const handleTabChange = (tab: 'home' | 'search' | 'add' | 'favorites' | 'profile') => {
    if (tab === 'add') {
      if (currentUser.role === 'guest') {
        handleRequireAuth('add a new place');
      } else {
        setIsAddModalOpen(true);
      }
      return;
    }
    setActiveTab(tab);
  };

  const handleNavigateSearch = (initialQuery?: string) => {
    if (initialQuery !== undefined) {
      setSearchInitialQuery(initialQuery);
    }
    setActiveTab('search');
  };

  const unreadNotifsCount = AppStore.getNotifications().filter(
    (n) => n.user_id === currentUser.id && !n.is_read
  ).length;

  return (
    <div className="app-viewport">
      {/* Interactive Testing Role Switcher */}
      <RoleSwitcher currentUser={currentUser} />

      {/* Main Content Area based on Active Tab */}
      <main className="flex-1 overflow-y-auto">
        {activeTab === 'home' && (
          <HomeView
            places={places}
            categories={categories}
            currentUser={currentUser}
            favorites={favorites}
            onSelectPlace={(p) => setSelectedPlaceDetails(p)}
            onRequireAuth={handleRequireAuth}
            onNavigateSearch={handleNavigateSearch}
          />
        )}

        {activeTab === 'search' && (
          <SearchView
            places={places}
            categories={categories}
            currentUser={currentUser}
            favorites={favorites}
            initialQuery={searchInitialQuery}
            onSelectPlace={(p) => setSelectedPlaceDetails(p)}
            onRequireAuth={handleRequireAuth}
          />
        )}

        {activeTab === 'favorites' && (
          <FavoritesView
            places={places}
            categories={categories}
            currentUser={currentUser}
            favorites={favorites}
            onSelectPlace={(p) => setSelectedPlaceDetails(p)}
            onRequireAuth={handleRequireAuth}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            currentUser={currentUser}
            places={places}
            onOpenNotifications={() => setIsNotifDrawerOpen(true)}
            onOpenAdminDashboard={() => setIsAdminDashboardOpen(true)}
            onOpenBusinessAnalytics={(place) => setAnalyticsPlace(place)}
            onOpenAddPlace={() => setIsAddModalOpen(true)}
            onSelectPlace={(p) => setSelectedPlaceDetails(p)}
            onRequireAuth={handleRequireAuth}
          />
        )}
      </main>

      {/* Fixed 5-Tab Navigation Bar */}
      <TabBar
        activeTab={activeTab}
        onTabChange={handleTabChange}
        favoriteCount={favorites.length}
        unreadNotifsCount={unreadNotifsCount}
      />

      {/* MODALS */}
      {/* 1. Contextual Auth Modal */}
      <ContextualAuthModal
        isOpen={authModal.isOpen}
        actionName={authModal.actionName}
        onClose={() => setAuthModal({ isOpen: false, actionName: '' })}
      />

      {/* 2. Place Details Modal */}
      <PlaceDetailsModal
        place={selectedPlaceDetails}
        categories={categories}
        currentUser={currentUser}
        onClose={() => setSelectedPlaceDetails(null)}
        onRequireAuth={handleRequireAuth}
        onOpenSuggestEdit={(p) => setSuggestEditPlace(p)}
        onOpenReport={(p) => setReportPlace(p)}
      />

      {/* 3. Add Place Modal (with Duplicate Detection) */}
      <AddPlaceModal
        isOpen={isAddModalOpen}
        categories={categories}
        currentUser={currentUser}
        onClose={() => setIsAddModalOpen(false)}
        onPlaceSelect={(p) => setSelectedPlaceDetails(p)}
      />

      {/* 4. Suggest Edit Modal (Rate Limited) */}
      <SuggestEditModal
        place={suggestEditPlace}
        currentUser={currentUser}
        onClose={() => setSuggestEditPlace(null)}
      />

      {/* 5. Report Modal (Rate Limited) */}
      <ReportModal
        place={reportPlace}
        currentUser={currentUser}
        onClose={() => setReportPlace(null)}
      />

      {/* 6. Notifications Drawer */}
      <NotificationDrawer
        isOpen={isNotifDrawerOpen}
        currentUser={currentUser}
        onClose={() => setIsNotifDrawerOpen(false)}
        onSelectPlace={(placeId) => {
          const found = places.find((p) => p.id === placeId);
          if (found) setSelectedPlaceDetails(found);
        }}
      />

      {/* 7. Business Analytics Modal */}
      <BusinessAnalyticsModal
        place={analyticsPlace}
        currentUser={currentUser}
        onClose={() => setAnalyticsPlace(null)}
      />

      {/* 8. Admin Moderation Dashboard */}
      {isAdminDashboardOpen && (
        <AdminDashboard
          currentUser={currentUser}
          onClose={() => setIsAdminDashboardOpen(false)}
          onSelectPlace={(p) => setSelectedPlaceDetails(p)}
        />
      )}
    </div>
  );
}

export default App;
