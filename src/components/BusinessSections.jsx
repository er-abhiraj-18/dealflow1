import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Check,
  Kanban,
  FolderOpen,
  Star,
  BellRing,
  Building,
  Users,
  FileCheck,
  Share2,
  ChevronDown,
  ArrowRight,
  Store,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Reveal } from './Reveal.jsx';

const FREE_FEATURES = [
  'Company profile (buyer, seller, or both)',
  '5 explained matches per month',
  'Limited connection requests (3/month)',
  'Basic match explanation & hard-rule filtering',
];

const PAID_FEATURES = [
  'Unlimited ranked matches across India',
  'Full score breakdown & PDF/CSV export',
  'Live opportunity feed alerts for new buyers & sellers',
  'Multi-party & two-sided match prioritisation',
  'Priority verified trust badge',
  'Shared deal pipeline & follow-up tracking',
];

const RETENTION_REASONS = [
  {
    icon: Kanban,
    title: 'Clear deal pipeline',
    body: 'Track every enquiry from first introduction to closed order without scattered WhatsApp threads or spreadsheets.',
  },
  {
    icon: FolderOpen,
    title: 'Shared deal room',
    body: 'Keep sample photos, GST certificates, rate sheets, and delivery dates in one shared place for both sides.',
  },
  {
    icon: Star,
    title: 'Reviews after closing',
    body: 'Verified reviews only unlock after a real deal closes, building a portable reputation for timely suppliers and buyers.',
  },
  {
    icon: BellRing,
    title: 'Repeat-match alerts',
    body: 'When seasonal capacity opens up or a buyer needs a repeat run, DealFlow alerts matching partners automatically.',
  },
];

const GROWTH_CHANNELS = [
  {
    icon: Building,
    step: '01.',
    title: 'Trade associations',
    body: 'Partner with packaging, food-processing, and textile associations across Indore, Pune, Surat, and Coimbatore.',
  },
  {
    icon: Users,
    step: '02.',
    title: 'Industrial-area chambers',
    body: 'Run on-ground onboarding drives in MIDC, Pithampur, Peenya, and GIDC clusters where SMEs already gather.',
  },
  {
    icon: FileCheck,
    step: '03.',
    title: 'Seeded claimable profiles',
    body: 'Pre-build public company cards from verified registries so owners can claim their profile in two minutes.',
  },
  {
    icon: Share2,
    step: '04.',
    title: 'Supplier referrals',
    body: 'Every time a buyer invites a trusted vendor—or a factory shares spare capacity—both businesses earn free credits.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'How is DealFlow different from a regular B2B directory?',
    a: 'Directories give you hundreds of phone numbers and charge suppliers for the same cold lead. DealFlow removes companies that fail your must-have rules (region, certification, order size) first, then ranks the few that genuinely fit with clear written reasons.',
  },
  {
    q: 'Can my company be both a buyer and a seller at the same time?',
    a: 'Yes. Many Indian factories buy packaging or raw materials while selling spare machine capacity. DealFlow tracks both sides on one profile and gives a two-sided score bonus when two companies can help each other.',
  },
  {
    q: 'Why do excluded companies disappear from my match list?',
    a: 'If you need FSSAI food-grade pouches in Madhya Pradesh for 20,000 units/month, a supplier who only delivers to Gujarat or demands a 50,000 minimum order wastes your time. We remove them automatically and list them under "Excluded and why" so you can verify our work.',
  },
  {
    q: 'Who pays for DealFlow?',
    a: 'Both buyers and sellers can start free. Paid plans serve active buyers and sellers—primarily sellers who want steady, constraint-checked enquiries and a priority verified badge, plus high-volume buyers managing multiple suppliers.',
  },
  {
    q: 'Are the companies shown in this demo real?',
    a: "No. All 120 companies in this demo—including Aarya's Food Store and PackWell Flexibles—are fictional demo profiles built so you can test the live matching logic, filters, and 20-query check directly in your browser.",
  },
  {
    q: 'Do I have to fill out a long form to get started?',
    a: 'No. Just write or speak a few plain sentences in English or Hindi. DealFlow pulls out the item, quantity, region, certification, and budget for you to review and edit before matching.',
  },
];

export default function BusinessSections({ onStartDemo }) {
  const { user, ownedShop, openAuthModal } = useApp();
  const navigate = useNavigate();
  const [billing, setBilling] = useState('monthly'); // 'monthly' | 'annual'
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  const paidPrice = billing === 'annual' ? '₹1,999' : '₹2,499';

  const handleGrowthPlanClick = () => {
    if (user && ownedShop) {
      navigate('/my-shop');
    } else if (user) {
      navigate('/add-shop');
    } else {
      openAuthModal('Create a free DealFlow account first, then upgrade anytime when you need unlimited leads.');
    }
  };

  return (
    <>
      {/* SECTION 7: #pricing */}
      <section
        id="pricing"
        aria-labelledby="pricing-heading"
        className="scroll-mt-20 border-t border-hairline bg-alt py-16 lg:py-24"
      >
        <Reveal className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="eyebrow text-green-ink">
                Simple pricing
              </p>
              <h2
                id="pricing-heading"
                className="font-heading mt-2 text-[28px] sm:text-[36px] lg:text-[40px] font-semibold tracking-[-0.02em] leading-[1.2] text-heading"
              >
                Start free. Pay only when scaling real business.
              </h2>
              <p className="mt-3 font-body text-base sm:text-lg leading-[1.6] text-body">
                <strong>Who pays:</strong> Both buyers and sellers can start free. Paid plans are
                for active sellers paying for qualified, constraint-checked leads and buyers
                managing multiple sourcing lines.
              </p>
            </div>

            {/* Monthly / Annual billing text tabs with 3px green underline */}
            <div
              role="group"
              aria-label="Billing period"
              className="inline-flex items-center gap-6 border-b border-hairline self-start lg:self-auto"
            >
              <button
                type="button"
                onClick={() => setBilling('monthly')}
                aria-pressed={billing === 'monthly'}
                className={`font-heading pb-2.5 -mb-px border-b-[3px] text-[15px] sm:text-base transition-colors cursor-pointer ${
                  billing === 'monthly'
                    ? 'border-brand text-green-ink font-semibold'
                    : 'border-transparent text-muted hover:text-heading font-medium'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBilling('annual')}
                aria-pressed={billing === 'annual'}
                className={`font-heading pb-2.5 -mb-px border-b-[3px] text-[15px] sm:text-base transition-colors cursor-pointer ${
                  billing === 'annual'
                    ? 'border-brand text-green-ink font-semibold'
                    : 'border-transparent text-muted hover:text-heading font-medium'
                }`}
              >
                Annual (Save 20%)
              </button>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            {/* Free Plan */}
            <div className="rounded-[14px] bg-surface border border-hairline shadow-soft hover:shadow-card-hover transition-[box-shadow,transform] duration-200 motion-safe:hover:-translate-y-1 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-heading text-[18px] sm:text-[20px] font-semibold text-heading">Starter</p>
                  <span className="badge rounded-full bg-brand-tint px-3 py-0.5 text-[13px] font-semibold text-green-ink">
                    Free
                  </span>
                </div>
                <p className="mt-2 flex items-baseline gap-2">
                  <span className="font-heading text-[40px] font-bold tabular-nums text-heading">
                    ₹0
                  </span>
                  <span className="font-body text-base text-muted">forever for small teams</span>
                </p>
                <p className="mt-3 font-body text-base leading-[1.6] text-body">
                  Best for testing DealFlow, claiming your business profile, and trying your first
                  matches.
                </p>

                <ul className="mt-6 space-y-3">
                  {FREE_FEATURES.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-base text-heading">
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-brand-tint text-green-ink shrink-0 mt-1" aria-hidden="true">
                        <Check className="w-3.5 h-3.5" strokeWidth={1.75} />
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 space-y-2.5">
                <Link
                  to="/add-shop"
                  className="font-heading w-full min-h-[48px] px-5 py-3 rounded-[10px] bg-brand text-surface text-[15px] sm:text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed transition-all duration-150 motion-safe:hover:-translate-y-0.5 flex items-center justify-center gap-2"
                >
                  <Store className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  Add your shop free
                </Link>
                <button
                  type="button"
                  onClick={onStartDemo}
                  className="font-heading w-full min-h-[48px] px-5 py-2.5 rounded-[10px] border border-brand bg-surface text-green-ink text-[15px] sm:text-base font-semibold hover:bg-brand-tint transition-all duration-150 motion-safe:hover:-translate-y-0.5 cursor-pointer"
                >
                  Continue as Aarya&apos;s Food Store (demo)
                </button>
              </div>
            </div>

            {/* Paid Plan (Selected card border + check badge + overlapping floating Most popular card) */}
            <div className="relative">
              <div className="relative rounded-[14px] bg-surface border-2 border-brand shadow-float hover:shadow-card-hover transition-[box-shadow,transform] duration-200 motion-safe:hover:-translate-y-1 p-6 sm:p-8 flex flex-col justify-between">
                <span
                  aria-hidden="true"
                  className="animate-df-pop absolute -top-3 -right-3 inline-flex items-center justify-center w-8 h-8 rounded-full bg-brand text-surface shadow-soft ring-4 ring-alt"
                >
                  <Check className="w-4 h-4" strokeWidth={1.75} />
                </span>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-heading text-[18px] sm:text-[20px] font-semibold text-green-ink">Growth (Sellers &amp; Active Buyers)</p>
                    <span className="badge rounded-full bg-brand-tint border border-brand/25 px-3 py-0.5 font-body text-[13px] font-semibold text-green-ink">
                      {billing === 'annual' ? 'Billed yearly' : 'Billed monthly'}
                    </span>
                  </div>
                  <p className="mt-2 flex items-baseline gap-2">
                    <span className="font-heading text-[40px] font-bold tabular-nums text-heading">
                      {paidPrice}
                    </span>
                    <span className="font-body text-base text-muted">/ month + GST</span>
                  </p>
                  <p className="mt-3 font-body text-base leading-[1.6] text-body">
                    Built for factories, suppliers, and growing brands who want consistent,
                    pre-qualified enquiries without paying for dead leads.
                  </p>

                  <ul className="mt-6 space-y-3">
                    {PAID_FEATURES.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-base text-heading">
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-brand-tint text-green-ink shrink-0 mt-1" aria-hidden="true">
                          <Check className="w-3.5 h-3.5" strokeWidth={1.75} />
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={handleGrowthPlanClick}
                  className="font-heading mt-8 w-full min-h-[48px] px-5 py-3 rounded-[10px] bg-brand text-surface text-[15px] sm:text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed transition-all duration-150 motion-safe:hover:-translate-y-0.5 cursor-pointer"
                >
                  {user && ownedShop ? 'Manage Growth plan in My shop' : 'Start Growth trial free'}
                </button>
              </div>

              {/* Floating highlight card overlapping corner of Growth pricing card */}
              <div className="animate-df-float-in relative z-10 -mt-3 sm:-mt-4 sm:ml-auto sm:mr-4 sm:max-w-[300px] rounded-[14px] bg-surface border border-hairline shadow-float p-3.5 text-heading">
                <div className="flex items-center justify-between gap-2 pb-2">
                  <span className="badge inline-flex items-center gap-1.5 rounded-full bg-highlight px-2.5 py-0.5 text-[12px] font-semibold text-highlight-ink">
                    <Star className="w-3.5 h-3.5 fill-current" strokeWidth={1.75} aria-hidden="true" />
                    <span>Most popular</span>
                  </span>
                </div>
                <ul className="divide-y divide-hairline">
                  <li className="flex items-center gap-2.5 py-1.5 text-[15px] font-medium text-heading">
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-brand-tint text-green-ink shrink-0" aria-hidden="true">
                      <Check className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </span>
                    <span>Priority verified trust badge</span>
                  </li>
                  <li className="flex items-center gap-2.5 py-1.5 pb-0 text-[15px] font-medium text-heading">
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-brand-tint text-green-ink shrink-0" aria-hidden="true">
                      <Check className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </span>
                    <span>Unlimited ranked matches</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* SECTION 8: #why-stay */}
      <section
        id="why-stay"
        aria-labelledby="why-stay-heading"
        className="scroll-mt-20 border-t border-hairline bg-surface py-16 lg:py-24"
      >
        <Reveal className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="eyebrow text-green-ink">
              Built for repeat trade
            </p>
            <h2
              id="why-stay-heading"
              className="font-heading mt-2 text-[28px] sm:text-[36px] lg:text-[40px] font-semibold tracking-[-0.02em] leading-[1.2] text-heading"
            >
              Why companies stay after the first introduction
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {RETENTION_REASONS.map(({ icon: Icon, title, body }) => (
              <div
                key={title}
                className="rounded-[14px] bg-surface border border-hairline shadow-soft hover:shadow-card-hover transition-[box-shadow,transform] duration-200 motion-safe:hover:-translate-y-1 p-6"
              >
                <div
                  className="inline-flex items-center justify-center w-12 h-12 rounded-[12px] bg-surface border border-hairline shadow-soft text-brand"
                  aria-hidden="true"
                >
                  <Icon className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <h3 className="font-heading mt-4 text-[18px] sm:text-[20px] font-semibold leading-[1.3] text-heading">
                  {title}
                </h3>
                <p className="mt-2 font-body text-base leading-[1.6] text-body">{body}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* SECTION 9: #grow */}
      <section
        id="grow"
        aria-labelledby="grow-heading"
        className="scroll-mt-20 border-t border-hairline bg-alt py-16 lg:py-24"
      >
        <Reveal className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="eyebrow text-green-ink">
              Practical rollout
            </p>
            <h2
              id="grow-heading"
              className="font-heading mt-2 text-[28px] sm:text-[36px] lg:text-[40px] font-semibold tracking-[-0.02em] leading-[1.2] text-heading"
            >
              How we reach the first 500 companies
            </h2>
            <p className="mt-2 font-body text-base sm:text-lg leading-[1.6] text-body">
              B2B marketplaces fail when they launch too broadly. We start cluster by cluster in
              high-density Indian industrial belts.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {GROWTH_CHANNELS.map(({ icon: Icon, step, title, body }) => (
              <div
                key={title}
                className="rounded-[14px] bg-surface border border-hairline shadow-soft hover:shadow-card-hover transition-[box-shadow,transform] duration-200 motion-safe:hover:-translate-y-1 p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="font-heading text-[15px] font-semibold tabular-nums rounded-full bg-brand-tint px-2.5 py-0.5 text-green-ink">
                    {step}
                  </span>
                  <div className="inline-flex items-center justify-center w-10 h-10 rounded-[12px] bg-surface border border-hairline shadow-soft text-brand" aria-hidden="true">
                    <Icon className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                </div>
                <h3 className="font-heading mt-4 text-[18px] sm:text-[20px] font-semibold leading-[1.3] text-heading">
                  {title}
                </h3>
                <p className="mt-2 font-body text-base leading-[1.6] text-body">{body}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* SECTION 10: FAQ Accordion + Final Call-to-Action Banner */}
      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="scroll-mt-20 border-t border-hairline bg-surface py-16 lg:py-24"
      >
        <Reveal className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="eyebrow text-green-ink">
            Common questions
          </p>
          <h2
            id="faq-heading"
            className="font-heading mt-2 text-[28px] sm:text-[36px] lg:text-[40px] font-semibold tracking-[-0.02em] leading-[1.2] text-heading"
          >
            Straight answers, no fine print.
          </h2>

          <div className="mt-8 space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              const panelId = `faq-panel-${idx}`;
              return (
                <div
                  key={item.q}
                  className="rounded-[14px] bg-surface border border-hairline shadow-soft overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="font-heading w-full px-6 py-4 flex items-center justify-between gap-4 text-left text-base sm:text-lg font-semibold text-heading hover:bg-subtle cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-brand shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div
                      id={panelId}
                      className="font-body px-6 pb-5 pt-1 text-base leading-[1.6] text-body"
                    >
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Reveal>

        {/* Final Call-to-Action Banner (Charcoal dark band) */}
        <Reveal className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 mt-16">
          <div className="rounded-[14px] bg-charcoal text-on-dark shadow-float p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8 border border-on-dark/15">
            <div className="max-w-2xl">
              <h2 className="font-heading text-[28px] sm:text-[36px] lg:text-[40px] font-semibold tracking-[-0.02em] leading-[1.2] text-surface">
                Ready to see who fits your business—and why?
              </h2>
              <p className="mt-3 font-body text-base sm:text-lg text-on-dark-muted leading-[1.6]">
                No sign-up needed to test DealFlow. Jump straight into the Aarya&apos;s Food Store demo or
                paste your own requirement right now.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/add-shop"
                className="font-heading inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-[10px] bg-brand text-surface text-[15px] sm:text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed transition-all duration-150 motion-safe:hover:-translate-y-0.5 shadow-soft"
              >
                <Store className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                Add your shop
              </Link>
              <button
                type="button"
                onClick={onStartDemo}
                className="font-heading inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-[10px] border border-on-dark/25 bg-charcoal-deep text-on-dark text-[15px] sm:text-base font-semibold hover:border-brand hover:text-surface transition-all duration-150 motion-safe:hover:-translate-y-0.5 cursor-pointer"
              >
                Continue as Aarya&apos;s Food Store (demo)
                <ArrowRight className="w-5 h-5 text-logo-mint" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
