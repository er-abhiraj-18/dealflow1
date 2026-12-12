import React, { useState, useEffect, useRef, useId } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Plus, Store, LogOut, Sparkles, UserCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function Logo({ className = '', variant = 'light' }) {
  const clipId = useId();
  const isDark = variant === 'dark';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="36"
        height="32"
        viewBox="0 0 36 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <clipPath id={clipId}>
            <circle cx="12" cy="16" r="10" />
          </clipPath>
        </defs>
        <circle cx="12" cy="16" r="10" fill="var(--primary)" />
        <circle cx="24" cy="16" r="10" fill="var(--logo-mint)" />
        <g clipPath={`url(#${clipId})`}>
          <circle cx="24" cy="16" r="10" fill="var(--highlight)" />
        </g>
      </svg>
      <span
        className={`font-heading text-[22px] font-bold tracking-[-0.02em] ${
          isDark ? 'text-surface' : 'text-heading'
        }`}
      >
        DealFlow
      </span>
    </span>
  );
}

const SECTION_LINKS = {
  en: [
    { label: 'How it works', sectionId: 'how-it-works' },
    { label: 'For Buyers', sectionId: 'for-buyers' },
    { label: 'For Sellers', sectionId: 'for-sellers' },
    { label: 'Partners', sectionId: 'partners' },
    { label: 'Pricing', sectionId: 'pricing' },
  ],
  hi: [
    { label: 'कैसे काम करता है', sectionId: 'how-it-works' },
    { label: 'खरीददार', sectionId: 'for-buyers' },
    { label: 'विक्रेता', sectionId: 'for-sellers' },
    { label: 'पार्टनर्स', sectionId: 'partners' },
    { label: 'कीमत', sectionId: 'pricing' },
  ],
};

export default function Navbar() {
  const {
    language,
    setLanguage,
    user,
    ownedShop,
    demoSession,
    exitDemoSession,
    openAuthModal,
    logout,
  } = useApp();

  const location = useLocation();
  const navigate = useNavigate();
  const hi = language === 'hi';

  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll-spy for home page section links
  useEffect(() => {
    if (location.pathname !== '/') {
      setActiveSection('');
      return undefined;
    }

    const ids = ['how-it-works', 'for-buyers', 'for-sellers', 'partners', 'pricing'];
    const updateActive = () => {
      const scrollPos = window.scrollY + 140;
      let current = '';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    return () => window.removeEventListener('scroll', updateActive);
  }, [location.pathname]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const scrollToSection = (sectionId) => {
    setMobileMenuOpen(false);
    if (location.pathname !== '/') {
      navigate(`/#${sectionId}`);
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;
      target.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  const links = SECTION_LINKS[language] || SECTION_LINKS.en;

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-[background-color,border-color,box-shadow] duration-200 bg-charcoal text-on-dark border-b ${
        isScrolled
          ? 'border-on-dark/20 shadow-float'
          : 'border-on-dark/12'
      }`}
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-[72px] flex items-center justify-between gap-4">
          {/* Brand */}
          <Link
            to="/"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="DealFlow home"
            className="rounded-[10px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
          >
            <Logo variant="dark" />
          </Link>

          {/* Desktop navigation */}
          <nav aria-label="Primary" className="hidden xl:flex items-center gap-1.5">
            {links.map((link) => {
              const isActive = location.pathname === '/' && activeSection === link.sectionId;
              return (
                <button
                  key={link.sectionId}
                  type="button"
                  onClick={() => scrollToSection(link.sectionId)}
                  className={`font-heading text-[15px] font-medium transition-colors whitespace-nowrap shrink-0 px-3 py-1.5 rounded-[10px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                    isActive
                      ? 'bg-brand text-surface font-semibold'
                      : 'text-on-dark-muted hover:text-surface hover:bg-charcoal-deep'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
            <Link
              to="/directory"
              className={`font-heading text-[15px] font-medium transition-colors whitespace-nowrap shrink-0 px-3 py-1.5 rounded-[10px] ${
                location.pathname === '/directory'
                  ? 'bg-brand text-surface font-semibold'
                  : 'text-on-dark-muted hover:text-surface hover:bg-charcoal-deep'
              }`}
            >
              {hi ? 'दुकानें देखें' : 'Directory'}
            </Link>
            {user && (
              <Link
                to="/my-shop"
                className={`font-heading text-[15px] font-medium transition-colors whitespace-nowrap shrink-0 px-3 py-1.5 rounded-[10px] ${
                  location.pathname === '/my-shop'
                    ? 'bg-brand text-surface font-semibold'
                    : 'text-on-dark-muted hover:text-surface hover:bg-charcoal-deep'
                }`}
              >
                {hi ? 'मेरी दुकान' : 'My shop'}
              </Link>
            )}
          </nav>

          {/* Desktop right controls */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            {/* EN / HI toggle */}
            <div
              role="group"
              aria-label="Language"
              className="inline-flex items-center rounded-[10px] border border-on-dark/15 bg-charcoal-deep p-1"
            >
              <button
                type="button"
                onClick={() => setLanguage('en')}
                aria-pressed={language === 'en'}
                className={`font-heading px-2.5 py-1.5 rounded-[8px] text-[15px] font-semibold transition-colors cursor-pointer ${
                  language === 'en'
                    ? 'bg-brand text-surface'
                    : 'text-on-dark-muted hover:text-surface'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('hi')}
                aria-pressed={language === 'hi'}
                className={`font-heading px-2.5 py-1.5 rounded-[8px] text-[15px] font-semibold transition-colors cursor-pointer ${
                  language === 'hi'
                    ? 'bg-brand text-surface'
                    : 'text-on-dark-muted hover:text-surface'
                }`}
              >
                हिंदी
              </button>
            </div>

            {/* Secondary Add your shop CTA */}
            <Link
              to="/add-shop"
              className="font-heading inline-flex items-center gap-2 min-h-[48px] px-4 py-2 rounded-[10px] border border-on-dark/25 bg-charcoal-deep text-on-dark hover:border-brand hover:text-surface hover:bg-brand/15 text-[15px] font-semibold whitespace-nowrap shrink-0 transition-all duration-150 motion-safe:hover:-translate-y-0.5"
            >
              <Plus className="w-4 h-4 text-logo-mint" strokeWidth={1.75} aria-hidden="true" />
              {hi ? 'दुकान जोड़ें' : 'Add your shop'}
            </Link>

            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/my-shop"
                  className="font-heading inline-flex items-center gap-2 min-h-[48px] px-4 py-2 rounded-[10px] bg-brand text-surface text-[15px] font-semibold hover:bg-brand-hover active:bg-brand-pressed whitespace-nowrap shrink-0 transition-all duration-150 motion-safe:hover:-translate-y-0.5"
                >
                  <UserCheck className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  <span className="max-w-[140px] truncate">
                    {ownedShop?.name || user.displayName || 'My shop'}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  title="Sign out"
                  aria-label="Sign out"
                  className="inline-flex items-center justify-center min-w-[48px] min-h-[48px] rounded-[10px] border border-on-dark/20 bg-charcoal-deep text-on-dark-muted hover:text-surface hover:border-brand cursor-pointer transition-colors"
                >
                  <LogOut className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>
            ) : demoSession.active ? (
              <div className="flex items-center gap-2">
                <span className="badge inline-flex items-center gap-1.5 rounded-full bg-brand-tint border border-brand/25 px-3 py-1.5 text-[14px] font-semibold text-green-ink whitespace-nowrap">
                  <Sparkles className="w-4 h-4 text-brand shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  Demo: Aarya&apos;s
                </span>
                <button
                  type="button"
                  onClick={exitDemoSession}
                  className="font-heading min-h-[48px] px-2.5 py-2 text-[15px] font-semibold text-on-dark-muted hover:text-surface hover:underline underline-offset-4 cursor-pointer whitespace-nowrap transition-colors rounded-[10px]"
                >
                  Exit demo
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal()}
                  className="font-heading min-h-[48px] px-4 py-2 rounded-[10px] bg-brand text-surface text-[15px] font-semibold hover:bg-brand-hover active:bg-brand-pressed cursor-pointer whitespace-nowrap transition-all duration-150 motion-safe:hover:-translate-y-0.5"
                >
                  {hi ? 'साइन इन' : 'Sign in'}
                </button>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuthModal()}
                  className="font-heading min-h-[48px] px-3 py-2 text-[15px] font-semibold text-on-dark-muted hover:text-surface hover:underline underline-offset-4 rounded-[10px] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {hi ? 'साइन इन' : 'Sign in'}
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('Create a free DealFlow account or continue in demo mode.')}
                  className="font-heading min-h-[48px] px-4 py-2 text-[15px] font-semibold text-surface bg-brand hover:bg-brand-hover active:bg-brand-pressed rounded-[10px] shadow-soft transition-all duration-150 motion-safe:hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {hi ? 'मुफ़्त शुरू करें' : 'Get started free'}
                </button>
              </>
            )}
          </div>

          {/* Mobile right controls */}
          <div className="flex lg:hidden items-center gap-1.5 sm:gap-2">
            <Link
              to="/add-shop"
              className="font-heading inline-flex items-center gap-1.5 min-h-[48px] px-3 rounded-[10px] border border-on-dark/25 bg-charcoal-deep text-on-dark hover:border-brand text-[14px] sm:text-[15px] font-semibold whitespace-nowrap transition-colors"
            >
              <Plus className="w-4 h-4 text-logo-mint shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{hi ? 'दुकान' : 'Add shop'}</span>
            </Link>
            <button
              type="button"
              onClick={() => setLanguage((prev) => (prev === 'en' ? 'hi' : 'en'))}
              aria-label={language === 'en' ? 'Switch to Hindi' : 'Switch to English'}
              className="font-heading min-h-[48px] px-3 rounded-[10px] border border-on-dark/20 bg-charcoal-deep hover:border-brand text-[14px] sm:text-[15px] font-semibold text-on-dark cursor-pointer whitespace-nowrap transition-colors"
            >
              {language === 'en' ? 'हिंदी' : 'EN'}
            </button>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="dealflow-mobile-menu"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              className="inline-flex items-center justify-center min-w-[48px] min-h-[48px] rounded-[10px] text-surface hover:bg-charcoal-deep cursor-pointer transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" strokeWidth={1.75} />
              ) : (
                <Menu className="w-6 h-6" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile collapsible menu */}
      {mobileMenuOpen && (
        <div
          id="dealflow-mobile-menu"
          className="lg:hidden bg-charcoal border-t border-on-dark/15 rounded-b-[14px] shadow-float"
        >
          <nav aria-label="Mobile navigation" className="max-w-[1200px] mx-auto px-4 sm:px-6 py-4 space-y-1">
            {links.map((link) => {
              const isActive = location.pathname === '/' && activeSection === link.sectionId;
              return (
                <button
                  key={link.sectionId}
                  type="button"
                  onClick={() => scrollToSection(link.sectionId)}
                  className={`w-full text-left flex items-center min-h-[48px] px-3 rounded-[10px] text-base font-medium cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-brand text-surface font-semibold'
                      : 'text-on-dark hover:bg-charcoal-deep'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}

            <Link
              to="/directory"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center min-h-[48px] px-3 rounded-[10px] text-base font-medium transition-colors ${
                location.pathname === '/directory'
                  ? 'bg-brand text-surface font-semibold'
                  : 'text-on-dark hover:bg-charcoal-deep'
              }`}
            >
              {hi ? 'दुकानें देखें (Directory)' : 'Browse Directory'}
            </Link>

            <Link
              to="/add-shop"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 min-h-[48px] px-3 rounded-[10px] text-base font-semibold text-logo-mint hover:bg-charcoal-deep"
            >
              <Store className="w-4 h-4" strokeWidth={1.75} />
              {hi ? 'अपनी दुकान जोड़ें' : 'Add your shop'}
            </Link>

            {user && (
              <Link
                to="/my-shop"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center min-h-[48px] px-3 rounded-[10px] text-base font-semibold transition-colors ${
                  location.pathname === '/my-shop'
                    ? 'bg-brand text-surface'
                    : 'text-logo-mint hover:bg-charcoal-deep'
                }`}
              >
                {hi ? 'मेरी दुकान (My shop)' : 'My shop dashboard'}
              </Link>
            )}

            <div className="pt-4 mt-3 border-t border-on-dark/15 flex flex-col gap-3">
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="w-full min-h-[48px] px-4 py-2.5 text-base font-semibold text-on-dark bg-charcoal-deep border border-on-dark/25 hover:border-brand rounded-[10px] cursor-pointer transition-colors"
                >
                  Sign out ({user.displayName || user.email})
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openAuthModal();
                    }}
                    className="w-full min-h-[48px] px-4 py-2.5 text-base font-semibold text-on-dark bg-charcoal-deep border border-on-dark/25 hover:border-brand rounded-[10px] cursor-pointer transition-colors"
                  >
                    {hi ? 'साइन इन' : 'Sign in'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openAuthModal('Create a free DealFlow account or continue in demo mode.');
                    }}
                    className="w-full min-h-[48px] px-4 py-2.5 text-base font-semibold text-surface bg-brand hover:bg-brand-hover active:bg-brand-pressed rounded-[10px] cursor-pointer transition-colors"
                  >
                    {hi ? 'मुफ़्त शुरू करें' : 'Get started free'}
                  </button>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
