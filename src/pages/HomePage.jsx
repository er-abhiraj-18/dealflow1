import React, { useState, useMemo, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Header from '../components/Header.jsx';
import HowItWorksSection from '../components/HowItWorksSection.jsx';
import AudienceSections from '../components/AudienceSections.jsx';
import LiveDemoSection from '../components/LiveDemoSection.jsx';
import ConnectAndInboxSection from '../components/ConnectAndInboxSection.jsx';
import ProofAndTrustSection from '../components/ProofAndTrustSection.jsx';
import BusinessSections from '../components/BusinessSections.jsx';
import { ARYAS_DEMO_TEXT } from '../data/companies.js';
import { parseBriefToProfile, matchCompaniesForNeed } from '../lib/matching.js';
import { useApp } from '../context/AppContext';

export default function HomePage({ onOpenConnectModal, activeProfile, onProfileChange }) {
  const {
    language,
    setLanguage,
    companies,
    connectionRequests,
    enterDemoSession,
    triggerDemoBriefJump,
  } = useApp();

  const [heroSubmittedBrief, setHeroSubmittedBrief] = useState('');
  const location = useLocation();

  // Handle smooth anchor scrolling when navigating to /#section from other routes
  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          const prefersReducedMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)'
          ).matches;
          el.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'start',
          });
        }
      }, 60);
    }
  }, [location.hash, location.key]);

  const samplePackwellMatch = useMemo(() => {
    const parsed = parseBriefToProfile(ARYAS_DEMO_TEXT);
    const res = matchCompaniesForNeed(parsed, companies);
    return (
      res.matches.find((m) => m.company.id === 'packwell-flexibles') ||
      res.matches[0] ||
      null
    );
  }, [companies]);

  const scrollToTryIt = () => {
    const el = document.getElementById('try-it');
    if (!el) return;
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    el.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const handleHeroSubmit = (payload) => {
    const combined = [payload?.needText, payload?.offerText].filter(Boolean).join(' ');
    if (combined.trim()) {
      setHeroSubmittedBrief(combined.trim());
    }
    scrollToTryIt();
  };

  const handleStartDemoClick = async () => {
    await enterDemoSession();
    scrollToTryIt();
  };

  const handleStartBuyerDemo = () => {
    triggerDemoBriefJump(ARYAS_DEMO_TEXT);
    scrollToTryIt();
  };

  const handleStartSellerDemo = () => {
    triggerDemoBriefJump(
      'We are Deccan Precision Engineering in Pune. We offer spare CNC machining and sheet-metal capacity, 10,000 parts/month, ISO 9001 certified.'
    );
    scrollToTryIt();
  };

  const requestedCompanyIds = connectionRequests.map((r) => r.toCompanyId);

  return (
    <>
      <Header
        language={language}
        onLanguageChange={setLanguage}
        onSubmit={handleHeroSubmit}
        onSendRequest={(matchedCompany, liveMatch) => {
          if (matchedCompany) {
            const evaluated = matchCompaniesForNeed(activeProfile, [matchedCompany]);
            const candidate = evaluated.matches[0] || {
              company: matchedCompany,
              score: liveMatch?.score || 80,
              reasons: (liveMatch?.breakdown || []).map((b) => ({
                label: b.label,
                detail: `${b.label} (${b.delta})`,
              })),
            };
            onOpenConnectModal(candidate, 'need', activeProfile);
          } else if (samplePackwellMatch) {
            onOpenConnectModal(samplePackwellMatch, 'need', activeProfile);
          }
        }}
      />

      <main>
        <HowItWorksSection />

        <AudienceSections
          onStartBuyerDemo={handleStartBuyerDemo}
          onStartSellerDemo={handleStartSellerDemo}
        />

        <LiveDemoSection
          incomingBriefText={heroSubmittedBrief}
          onOpenConnectModal={onOpenConnectModal}
          requestedCompanyIds={requestedCompanyIds}
          onProfileChange={onProfileChange}
        />

        <ConnectAndInboxSection
          onQuickOpenSampleModal={() => {
            if (samplePackwellMatch) {
              onOpenConnectModal(samplePackwellMatch, 'need', activeProfile);
            }
          }}
        />

        <ProofAndTrustSection />

        <BusinessSections onStartDemo={handleStartDemoClick} />
      </main>
    </>
  );
}
