import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Factory, Handshake, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Reveal } from './Reveal.jsx';

export default function AudienceSections({ onStartBuyerDemo, onStartSellerDemo }) {
  const { language } = useApp();
  const hi = language === 'hi';

  return (
    <div className="border-t border-hairline bg-canvas py-16 lg:py-24">
      <Reveal className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* #for-buyers */}
        <section
          id="for-buyers"
          aria-labelledby="for-buyers-heading"
          className="scroll-mt-24 rounded-[14px] bg-surface border border-hairline shadow-soft hover:shadow-card-hover transition-[box-shadow,transform] duration-200 motion-safe:hover:-translate-y-1 p-6 sm:p-7 flex flex-col justify-between"
        >
          <div>
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-[12px] bg-surface border border-hairline shadow-soft text-brand">
              <ShoppingBag className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <p className="eyebrow mt-4 text-green-ink">
              {hi ? 'खरीददारों के लिए' : 'For Buyers'}
            </p>
            <h2
              id="for-buyers-heading"
              className="font-heading mt-1.5 text-[24px] sm:text-[28px] font-semibold leading-[1.3] text-heading"
            >
              {hi
                ? 'सिर्फ़ वही सप्लायर देखें जो शर्तें पूरी करें'
                : 'Source from suppliers who fit your exact rules'}
            </h2>
            <ul className="mt-4 space-y-2.5 text-base leading-[1.6] text-body">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-status-pass shrink-0 mt-0.5" strokeWidth={1.75} />
                <span>Mandatory MOQ, region, and FSSAI / ISO checks before ranking</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-status-pass shrink-0 mt-0.5" strokeWidth={1.75} />
                <span>See exactly why excluded factories were removed</span>
              </li>
            </ul>
          </div>

          <button
            type="button"
            onClick={onStartBuyerDemo}
            className="font-heading mt-6 inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-[10px] bg-brand text-surface text-[15px] sm:text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed transition-all duration-150 motion-safe:hover:-translate-y-0.5 cursor-pointer"
          >
            {hi ? 'खरीददार मैच आज़माएँ' : 'Try buyer matching'}
            <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </section>

        {/* #for-sellers */}
        <section
          id="for-sellers"
          aria-labelledby="for-sellers-heading"
          className="scroll-mt-24 rounded-[14px] bg-surface border border-hairline shadow-soft hover:shadow-card-hover transition-[box-shadow,transform] duration-200 motion-safe:hover:-translate-y-1 p-6 sm:p-7 flex flex-col justify-between"
        >
          <div>
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-[12px] bg-surface border border-hairline shadow-soft text-brand">
              <Factory className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <p className="eyebrow mt-4 text-green-ink">
              {hi ? 'विक्रेताओं के लिए' : 'For Sellers'}
            </p>
            <h2
              id="for-sellers-heading"
              className="font-heading mt-1.5 text-[24px] sm:text-[28px] font-semibold leading-[1.3] text-heading"
            >
              {hi
                ? 'सही खरीददारों से सीधे जुड़ें, बिना स्पैम लीड के'
                : 'Fill spare factory capacity with qualified orders'}
            </h2>
            <ul className="mt-4 space-y-2.5 text-base leading-[1.6] text-body">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-status-pass shrink-0 mt-0.5" strokeWidth={1.75} />
                <span>List your products, MOQ, and delivery regions in 3 minutes</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-status-pass shrink-0 mt-0.5" strokeWidth={1.75} />
                <span>Your phone &amp; email stay hidden until you accept a request</span>
              </li>
            </ul>
          </div>

          <div className="mt-6 flex flex-wrap gap-2.5">
            <Link
              to="/add-shop"
              className="font-heading flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-[10px] bg-brand text-surface text-[15px] sm:text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed transition-all duration-150 motion-safe:hover:-translate-y-0.5"
            >
              {hi ? 'अपनी दुकान जोड़ें' : 'Add your shop'}
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={onStartSellerDemo}
              className="font-heading inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-[10px] border border-brand bg-surface text-green-ink text-[15px] sm:text-base font-semibold hover:bg-brand-tint transition-all duration-150 motion-safe:hover:-translate-y-0.5 cursor-pointer"
            >
              Test spare capacity
            </button>
          </div>
        </section>

        {/* #partners */}
        <section
          id="partners"
          aria-labelledby="partners-heading"
          className="scroll-mt-24 rounded-[14px] bg-surface border border-hairline shadow-soft hover:shadow-card-hover transition-[box-shadow,transform] duration-200 motion-safe:hover:-translate-y-1 p-6 sm:p-7 flex flex-col justify-between"
        >
          <div>
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-[12px] bg-surface border border-hairline shadow-soft text-brand">
              <Handshake className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <p className="eyebrow mt-4 text-green-ink">
              {hi ? 'पार्टनर्स और लॉजिस्टिक्स' : 'Partners & Two-Sided Trade'}
            </p>
            <h2
              id="partners-heading"
              className="font-heading mt-1.5 text-[24px] sm:text-[28px] font-semibold leading-[1.3] text-heading"
            >
              {hi
                ? 'खरीद, बिक्री और को-पैकिंग एक ही प्रोफ़ाइल पर'
                : 'Collaborate on both sides of the supply chain'}
            </h2>
            <ul className="mt-4 space-y-2.5 text-base leading-[1.6] text-body">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-status-pass shrink-0 mt-0.5" strokeWidth={1.75} />
                <span>Co-packers, cold-chain carriers, and distributors ranked higher when reciprocal</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-status-pass shrink-0 mt-0.5" strokeWidth={1.75} />
                <span>Explore all verified and shopkeeper-added businesses live</span>
              </li>
            </ul>
          </div>

          <Link
            to="/directory"
            className="font-heading mt-6 inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-[10px] border border-brand bg-surface text-green-ink text-[15px] sm:text-base font-semibold hover:bg-brand-tint transition-all duration-150 motion-safe:hover:-translate-y-0.5"
          >
            {hi ? 'पार्टनर डायरेक्टरी देखें' : 'Browse partner directory'}
            <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </section>
      </Reveal>
    </div>
  );
}
