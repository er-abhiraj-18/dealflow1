import React, { useState, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import AuthModal from './components/AuthModal.jsx';
import ReportShopModal from './components/ReportShopModal.jsx';
import ToastBanner from './components/ToastBanner.jsx';
import { ConnectionRequestModal } from './components/ConnectAndInboxSection.jsx';
import HomePage from './pages/HomePage.jsx';
import DirectoryPage from './pages/DirectoryPage.jsx';
import ShopDetailPage from './pages/ShopDetailPage.jsx';
import AddShopPage from './pages/AddShopPage.jsx';
import MyShopPage from './pages/MyShopPage.jsx';
import {
  AboutPage,
  ContactPage,
  PrivacyPage,
  TermsPage,
  CareersPage,
  HelpPage,
  NotFoundPage,
} from './pages/InfoPages.jsx';
import { ARYAS_DEMO_TEXT } from './data/companies.js';
import { parseBriefToProfile } from './lib/matching.js';

function ScrollToTopOnRouteChange() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [pathname, hash]);
  return null;
}

export default function App() {
  const [activeProfile, setActiveProfile] = useState(() =>
    parseBriefToProfile(ARYAS_DEMO_TEXT)
  );

  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    match: any;
    direction: 'need' | 'offer';
    senderProfile: any;
  }>({
    isOpen: false,
    match: null,
    direction: 'need',
    senderProfile: null,
  });

  const handleOpenConnectModal = (
    match: any,
    direction: 'need' | 'offer' = 'need',
    senderProfile = activeProfile
  ) => {
    setModalState({
      isOpen: true,
      match,
      direction,
      senderProfile,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-heading text-base">
      <ScrollToTopOnRouteChange />
      <Navbar />

      <div className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                onOpenConnectModal={handleOpenConnectModal}
                activeProfile={activeProfile}
                onProfileChange={setActiveProfile}
              />
            }
          />
          <Route path="/directory" element={<DirectoryPage />} />
          <Route
            path="/shop/:companyId"
            element={<ShopDetailPage onOpenConnectModal={handleOpenConnectModal} />}
          />
          <Route path="/add-shop" element={<AddShopPage />} />
          <Route path="/my-shop" element={<MyShopPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/careers" element={<CareersPage />} />
          <Route path="/help" element={<HelpPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>

      <Footer />

      {/* Global Modals & Notifications */}
      <AuthModal />
      <ReportShopModal />
      <ToastBanner />

      <ConnectionRequestModal
        isOpen={modalState.isOpen}
        match={modalState.match}
        direction={modalState.direction}
        senderProfile={modalState.senderProfile}
        onClose={() => setModalState((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}
