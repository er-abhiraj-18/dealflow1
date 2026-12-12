import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  ArrowUp,
  Mail,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { Logo } from './Navbar.jsx';
import { useApp } from '../context/AppContext';
import {
  subscribeNewsletterInFirestore,
  isValidEmailAddress,
} from '../lib/firestoreService';

export default function Footer() {
  const { language, setLanguage } = useApp();
  const location = useLocation();
  const hi = language === 'hi';

  // Mobile accordion open state (always visible on md+ screens)
  const [openCols, setOpenCols] = useState({
    product: false,
    company: false,
    legal: false,
  });

  // Newsletter state
  const [email, setEmail] = useState('');
  const [subBusy, setSubBusy] = useState(false);
  const [subStatus, setSubStatus] = useState(null); // null | { type: 'success' | 'info' | 'error', text: string }

  const toggleCol = (key) => {
    setOpenCols((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const scrollToSection = (e, targetId) => {
    if (location.pathname === '/') {
      const el = document.getElementById(targetId);
      if (el) {
        e.preventDefault();
        const prefersReduced =
          typeof window !== 'undefined' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        el.scrollIntoView({
          behavior: prefersReduced ? 'auto' : 'smooth',
          block: 'start',
        });
        window.history.replaceState(null, '', `/#${targetId}`);
      }
    }
  };

  const handleBackToTop = () => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    setSubStatus(null);

    const trimmed = email.trim();
    if (!isValidEmailAddress(trimmed)) {
      setSubStatus({
        type: 'error',
        text: hi
          ? 'कृपया सही ईमेल पता दर्ज करें।'
          : 'Please enter a valid email address.',
      });
      return;
    }

    setSubBusy(true);
    try {
      const result = await subscribeNewsletterInFirestore(trimmed);
      if (result === 'duplicate') {
        setSubStatus({
          type: 'info',
          text: hi
            ? 'यह ईमेल पहले से न्यूज़लेटर में जुड़ा हुआ है।'
            : 'This email is already subscribed.',
        });
      } else {
        setEmail('');
        setSubStatus({
          type: 'success',
          text: hi
            ? 'सफलतापूर्वक जुड़ गए! हम केवल ज़रूरी उत्पाद अपडेट भेजेंगे।'
            : 'Subscribed! Thank you for joining DealFlow updates.',
        });
      }
    } catch (error) {
      setSubStatus({
        type: 'error',
        text:
          error?.message ||
          (hi
            ? 'अभी सदस्यता नहीं हो सकी। कृपया कुछ देर बाद प्रयास करें।'
            : 'Unable to subscribe right now. Please try again shortly.'),
      });
    } finally {
      setSubBusy(false);
    }
  };

  const columns = [
    {
      key: 'product',
      title: hi ? 'उत्पाद' : 'Product',
      links: [
        { label: hi ? 'यह कैसे काम करता है' : 'How it works', to: '/#how-it-works', anchorId: 'how-it-works' },
        { label: hi ? 'लाइव आज़माएँ' : 'Try it', to: '/#try-it', anchorId: 'try-it' },
        { label: hi ? 'कीमत' : 'Pricing', to: '/#pricing', anchorId: 'pricing' },
        { label: hi ? 'भरोसा और सत्यापन' : 'Trust and verification', to: '/#trust', anchorId: 'trust' },
        { label: hi ? 'खरीददारों के लिए' : 'For Buyers', to: '/#for-buyers', anchorId: 'for-buyers' },
        { label: hi ? 'विक्रेताओं के लिए' : 'For Sellers', to: '/#for-sellers', anchorId: 'for-sellers' },
        { label: hi ? 'पार्टनर्स' : 'Partners', to: '/#partners', anchorId: 'partners' },
      ],
    },
    {
      key: 'company',
      title: hi ? 'कंपनी' : 'Company',
      links: [
        { label: hi ? 'हमारे बारे में' : 'About', to: '/about' },
        { label: hi ? 'संपर्क करें' : 'Contact', to: '/contact' },
        { label: hi ? 'अपनी दुकान जोड़ें' : 'Add your shop', to: '/add-shop' },
        { label: hi ? 'अक्सर पूछे जाने वाले सवाल' : 'FAQ', to: '/#faq', anchorId: 'faq' },
        { label: hi ? 'करियर' : 'Careers', to: '/careers' },
      ],
    },
    {
      key: 'legal',
      title: hi ? 'कानूनी और सहायता' : 'Legal and support',
      links: [
        { label: hi ? 'गोपनीयता नीति' : 'Privacy Policy', to: '/privacy' },
        { label: hi ? 'उपयोग की शर्तें' : 'Terms of Use', to: '/terms' },
        { label: hi ? 'समस्या रिपोर्ट करें' : 'Report a problem', to: '/help' },
        {
          label: hi ? 'सहायता ईमेल: support@dealflow.example' : 'support@dealflow.example',
          href: 'mailto:support@dealflow.example',
          isEmail: true,
        },
      ],
    },
  ];

  return (
    <footer className="border-t border-on-dark/15 bg-charcoal text-on-dark">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        {/* Top 4-column grid on desktop; Brand + stacked accordion columns on mobile */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {/* Column 1: Brand */}
          <div className="space-y-3">
            <Link
              to="/"
              onClick={(e) => {
                if (location.pathname === '/') {
                  e.preventDefault();
                  handleBackToTop();
                }
              }}
              aria-label="DealFlow home"
              className="inline-flex rounded-[10px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <Logo variant="dark" />
            </Link>
            <p className="font-body text-base text-on-dark-muted leading-relaxed">
              {hi
                ? 'व्यापारिक संपर्कों को वास्तविक अवसरों में बदलें।'
                : 'Turn business connections into real opportunities.'}
            </p>
            <p className="font-body text-base font-medium text-on-dark-muted">
              {hi
                ? 'डेमो में दिखाई गई सभी कंपनियाँ काल्पनिक हैं।'
                : 'All companies shown in the demo are fictional.'}
            </p>
          </div>

          {/* Columns 2, 3, 4: Product, Company, Legal & Support (Accordion on mobile) */}
          {columns.map((col) => {
            const isOpen = openCols[col.key];
            const panelId = `footer-col-${col.key}`;

            return (
              <div
                key={col.key}
                className="border-t border-on-dark/15 pt-4 md:border-t-0 md:pt-0"
              >
                {/* Mobile Accordion Trigger */}
                <button
                  type="button"
                  onClick={() => toggleCol(col.key)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="md:hidden w-full flex items-center justify-between gap-3 py-1 text-left font-heading text-base font-semibold text-on-dark cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand rounded-[10px]"
                >
                  <span>{col.title}</span>
                  <ChevronDown
                    strokeWidth={1.75}
                    className={`w-5 h-5 text-on-dark-muted transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {/* Desktop Heading */}
                <h2 className="hidden md:block font-heading text-base font-semibold text-surface mb-3.5">
                  {col.title}
                </h2>

                <ul
                  id={panelId}
                  className={`${
                    isOpen ? 'mt-3 block' : 'hidden'
                  } md:block space-y-2.5 font-body text-base`}
                >
                  {col.links.map((item) => (
                    <li key={item.label}>
                      {item.href ? (
                        <a
                          href={item.href}
                          className="font-body inline-flex items-center gap-1.5 text-on-dark-muted hover:text-surface underline-offset-4 hover:underline rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand break-all transition-colors"
                        >
                          {item.isEmail && (
                            <Mail strokeWidth={1.75} className="w-4 h-4 text-logo-mint shrink-0" aria-hidden="true" />
                          )}
                          <span>{item.label}</span>
                        </a>
                      ) : (
                        <Link
                          to={item.to}
                          onClick={(e) => {
                            if (item.anchorId) {
                              scrollToSection(e, item.anchorId);
                            }
                          }}
                          className="font-body inline-block text-on-dark-muted hover:text-surface underline-offset-4 hover:underline rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand transition-colors"
                        >
                          {item.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Newsletter Box */}
        <div className="mt-10 rounded-[14px] bg-charcoal-deep border border-on-dark/15 p-5 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="max-w-xl">
              <h2 className="font-heading text-[22px] sm:text-[24px] font-semibold leading-[1.3] text-surface">
                {hi ? 'डीलफ़्लो न्यूज़लेटर से जुड़ें' : 'Stay updated on new verified clusters'}
              </h2>
              <p className="font-body mt-1 text-base text-on-dark-muted">
                {hi
                  ? 'नई सप्लायर श्रेणियों और मैचिंग अपडेट की जानकारी सीधे ईमेल पर पाएँ।'
                  : 'Get occasional updates on newly verified manufacturing hubs and buyer guides.'}
              </p>
            </div>

            <form
              onSubmit={handleNewsletterSubmit}
              className="w-full lg:w-auto lg:min-w-[400px]"
              noValidate
            >
              <div className="flex flex-col sm:flex-row gap-2.5">
                <label htmlFor="footer-newsletter-email" className="sr-only">
                  {hi ? 'ईमेल पता' : 'Email address'}
                </label>
                <input
                  id="footer-newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (subStatus) setSubStatus(null);
                  }}
                  placeholder={hi ? 'owner@yourshop.in' : 'owner@yourshop.in'}
                  autoComplete="email"
                  className="font-body flex-1 min-h-[48px] rounded-[10px] border border-input bg-surface px-4 py-2.5 text-base text-heading placeholder:text-muted focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15"
                />
                <button
                  type="submit"
                  disabled={subBusy}
                  className="font-heading inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-2.5 rounded-[10px] bg-brand text-surface text-[15px] sm:text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed transition-all duration-150 motion-safe:hover:-translate-y-0.5 cursor-pointer disabled:opacity-60 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  {subBusy ? (
                    <>
                      <Loader2 strokeWidth={1.75} className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>{hi ? 'सहेज रहे हैं...' : 'Saving...'}</span>
                    </>
                  ) : (
                    <span>{hi ? 'सदस्यता लें' : 'Subscribe'}</span>
                  )}
                </button>
              </div>

              {subStatus && (
                <div
                  role={subStatus.type === 'error' ? 'alert' : 'status'}
                  aria-live="polite"
                  className={`font-body mt-2.5 flex items-start gap-2 rounded-[10px] px-3.5 py-2 text-base border ${
                    subStatus.type === 'error'
                      ? 'bg-status-fail-tint border-status-fail/30 text-status-fail-ink'
                      : subStatus.type === 'info'
                        ? 'bg-highlight-tint border-highlight text-highlight-ink'
                        : 'bg-status-pass-tint border-status-pass/30 text-status-pass-ink'
                  }`}
                >
                  {subStatus.type === 'error' ? (
                    <AlertCircle strokeWidth={1.75} className="w-5 h-5 text-status-fail shrink-0 mt-0.5" aria-hidden="true" />
                  ) : subStatus.type === 'info' ? (
                    <AlertCircle strokeWidth={1.75} className="w-5 h-5 text-highlight-ink shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 strokeWidth={1.75} className="w-5 h-5 text-status-pass shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <span>{subStatus.text}</span>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Bottom bar: Copyright + EN/HI Toggle + Back to top */}
        <div className="mt-8 pt-6 border-t border-on-dark/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="font-body text-base text-on-dark-muted">
            © 2026 DealFlow. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            {/* Language Toggle */}
            <div
              role="group"
              aria-label="Footer language selector"
              className="inline-flex items-center rounded-[10px] border border-on-dark/20 bg-charcoal-deep p-1"
            >
              <button
                type="button"
                onClick={() => setLanguage('en')}
                aria-pressed={language === 'en'}
                className={`font-heading px-3 py-1.5 rounded-[8px] text-[15px] font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand ${
                  language === 'en'
                    ? 'bg-brand text-surface'
                    : 'text-on-dark-muted hover:text-surface'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLanguage('hi')}
                aria-pressed={language === 'hi'}
                className={`font-heading px-3 py-1.5 rounded-[8px] text-[15px] font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand ${
                  language === 'hi'
                    ? 'bg-brand text-surface'
                    : 'text-on-dark-muted hover:text-surface'
                }`}
              >
                हिंदी
              </button>
            </div>

            {/* Back to top */}
            <button
              type="button"
              onClick={handleBackToTop}
              className="font-heading inline-flex items-center gap-1.5 min-h-[48px] px-4 py-2 rounded-[10px] border border-on-dark/25 bg-charcoal-deep text-[15px] font-semibold text-on-dark hover:border-brand hover:text-surface transition-all duration-150 motion-safe:hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <ArrowUp strokeWidth={1.75} className="w-4 h-4 text-logo-mint" aria-hidden="true" />
              <span>{hi ? 'ऊपर जाएँ' : 'Back to top'}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
