import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Check,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Store,
  ShieldAlert,
  ShieldCheck,
  Lock,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Wand2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  INDUSTRIES,
  REGIONS,
  CERTIFICATIONS,
  BUDGET_RANGES,
} from '../data/companies.js';
import { parseBriefToProfile } from '../lib/matching.js';
import { computeProfileCompleteness, saveUserShop } from '../lib/firestoreService';

const INDIAN_STATES = [
  'Madhya Pradesh',
  'Maharashtra',
  'Gujarat',
  'Karnataka',
  'Tamil Nadu',
  'Telangana',
  'Delhi NCR',
  'Rajasthan',
  'Uttar Pradesh',
  'Punjab',
  'Haryana',
  'West Bengal',
  'Kerala',
  'Odisha',
  'Chhattisgarh',
  'Pan-India',
];

const LABELS = {
  en: {
    pageTitleCreate: 'Add your shop to DealFlow',
    pageTitleEdit: 'Edit your shop profile',
    pageSub:
      'Takes 3 minutes. Real buyers and suppliers across India will find your business in live matching.',
    plainHelperTitle: 'Describe your shop in plain words (optional shortcut)',
    plainHelperSub:
      'Write 2–3 sentences about what you make, what you buy, and your city—we will fill the form fields for you.',
    plainHelperBtn: 'Pre-fill form from note',
    plainHelperPlaceholder:
      'Example: We are Kisan Spice Mill in Indore, Madhya Pradesh. We sell whole & blended spices, min order 500 kg, capacity 20,000 kg/month, FSSAI certified. We need food-grade printed pouches, 15,000/month.',
    steps: ['Shop basics', 'What you offer', 'What you need', 'Contact & review'],
    step1Title: 'Step 1 of 4 · Shop basics',
    step2Title: 'Step 2 of 4 · What your shop offers',
    step3Title: 'Step 3 of 4 · What your shop needs to buy',
    step4Title: 'Step 4 of 4 · Private contact & preview',
    shopName: 'Shop / Company name *',
    ownerName: 'Owner / Contact person name *',
    city: 'City *',
    state: 'State *',
    industry: 'Industry *',
    size: 'Business size *',
    yearsActive: 'Years in business',
    description: 'Short description (what makes your shop reliable)',
    rolesLabel: 'How do you want to use DealFlow? *',
    offerItem: 'Main item or service you sell / manufacture',
    minOrderQty: 'Minimum order quantity (MOQ)',
    maxCapacity: 'Max monthly capacity',
    offerBudget: 'Typical monthly order billing',
    certifications: 'Certifications you hold',
    regionsServed: 'Regions you deliver to',
    needItem: 'Item or raw material you need to buy',
    needQty: 'Quantity needed per month',
    needRegion: 'Required delivery region',
    needCerts: 'Required supplier certifications',
    needBudget: 'Monthly buying budget',
    contactPhone: 'Phone / WhatsApp number (kept private)',
    contactEmail: 'Business email (kept private)',
    regNumber: 'GSTIN or Udyam registration number (optional)',
    privacyNotice:
      'Your phone number and email are NEVER shown publicly. They are only shared with another business after a connection request is accepted.',
    next: 'Continue',
    back: 'Back',
    submitCreate: 'Publish my shop',
    submitEdit: 'Save changes',
    saving: 'Saving shop...',
    previewHeading: 'Live preview of your public shop card',
    unverifiedTag: 'Unverified',
    successTitle: 'Your shop is now live on DealFlow!',
    successSub:
      'Every visitor and buyer on DealFlow can now discover your shop in the Directory and live matching.',
    viewShopBtn: 'View my shop',
    findMatchesBtn: 'Find matches now',
  },
  hi: {
    pageTitleCreate: 'DealFlow पर अपनी दुकान जोड़ें',
    pageTitleEdit: 'अपनी दुकान की जानकारी बदलें',
    pageSub:
      'केवल 3 मिनट लगेंगे। भारत भर के खरीददार और सप्लायर लाइव मैचिंग में आपकी दुकान देख सकेंगे।',
    plainHelperTitle: 'आसान शब्दों में अपनी दुकान के बारे में लिखें (वैकल्पिक शॉर्टकट)',
    plainHelperSub:
      'अपना शहर, आप क्या बनाते हैं और क्या खरीदते हैं—यह लिखें और हम फ़ॉर्म भर देंगे।',
    plainHelperBtn: 'नोट से फ़ॉर्म भरें',
    plainHelperPlaceholder:
      'उदाहरण: हम इंदौर में किसान स्पाइस मिल हैं। हम FSSAI प्रमाणित मसाले सप्लाई करते हैं और हमें 15,000 फूड-ग्रेड पाउच/माह चाहिए।',
    steps: ['दुकान की जानकारी', 'आप क्या देते हैं', 'आपको क्या चाहिए', 'संपर्क और जांच'],
    step1Title: 'चरण 1 / 4 · दुकान की मुख्य जानकारी',
    step2Title: 'चरण 2 / 4 · आप क्या बेचते या बनाते हैं',
    step3Title: 'चरण 3 / 4 · आपको क्या खरीदना है',
    step4Title: 'चरण 4 / 4 · निजी संपर्क और झलक',
    shopName: 'दुकान / कंपनी का नाम *',
    ownerName: 'मालिक का नाम *',
    city: 'शहर *',
    state: 'राज्य *',
    industry: 'उद्योग *',
    size: 'व्यवसाय का आकार *',
    yearsActive: 'कितने साल पुराना व्यवसाय',
    description: 'छोटा विवरण (आपकी दुकान की खासियत)',
    rolesLabel: 'आप DealFlow का उपयोग कैसे करेंगे? *',
    offerItem: 'आप क्या बनाते या बेचते हैं',
    minOrderQty: 'न्यूनतम ऑर्डर मात्रा (MOQ)',
    maxCapacity: 'अधिकतम मासिक क्षमता',
    offerBudget: 'सामान्य मासिक ऑर्डर वैल्यू',
    certifications: 'आपके प्रमाणपत्र',
    regionsServed: 'आप कहाँ डिलीवरी करते हैं',
    needItem: 'आपको कौन-सा सामान या कच्चा माल चाहिए',
    needQty: 'प्रति माह कितनी मात्रा चाहिए',
    needRegion: 'डिलीवरी का स्थान',
    needCerts: 'सप्लायर के लिए ज़रूरी प्रमाणपत्र',
    needBudget: 'मासिक खरीद बजट',
    contactPhone: 'फ़ोन / व्हाट्सऐप नंबर (निजी रखा जाएगा)',
    contactEmail: 'ईमेल पता (निजी रखा जाएगा)',
    regNumber: 'GSTIN या उद्यम नंबर (वैकल्पिक)',
    privacyNotice:
      'आपका फ़ोन नंबर और ईमेल सार्वजनिक रूप से नहीं दिखाया जाता। यह केवल कनेक्शन स्वीकार होने पर ही साझा होता है।',
    next: 'आगे बढ़ें',
    back: 'पीछे',
    submitCreate: 'मेरी दुकान पब्लिश करें',
    submitEdit: 'बदलाव सहेजें',
    saving: 'सहेजा जा रहा है...',
    previewHeading: 'आपके सार्वजनिक दुकान कार्ड की झलक',
    unverifiedTag: 'असत्यापित (Unverified)',
    successTitle: 'आपकी दुकान अब DealFlow पर लाइव है!',
    successSub: 'अब कोई भी खरीददार और विज़िटर डायरेक्टरी व लाइव मैचिंग में आपकी दुकान देख सकता है।',
    viewShopBtn: 'मेरी दुकान देखें',
    findMatchesBtn: 'अभी मैच खोजें',
  },
};

export default function AddShopPage() {
  const {
    language,
    user,
    ownedShop,
    myPrivateContact,
    companies,
    refreshOwnedShop,
    openAuthModal,
    showToast,
    triggerDemoBriefJump,
  } = useApp();

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isEditMode = searchParams.get('edit') === '1' && Boolean(ownedShop);
  const t = LABELS[language] || LABELS.en;

  const [step, setStep] = useState(1);
  const [plainNote, setPlainNote] = useState('');
  const [showPlainHelper, setShowPlainHelper] = useState(!isEditMode);
  const [prefilledNotice, setPrefilledNotice] = useState('');

  const [form, setForm] = useState({
    name: '',
    ownerName: '',
    city: '',
    state: 'Madhya Pradesh',
    industry: INDUSTRIES[0],
    size: 'small',
    yearsActive: '3',
    description: '',
    roles: ['seller', 'buyer'],
    offerItem: '',
    minOrderQty: '1000',
    maxMonthlyCapacity: '25000',
    offerBudgetBand: BUDGET_RANGES[1],
    certifications: ['GST'],
    regionsServed: ['Madhya Pradesh'],
    needItem: '',
    needQty: '',
    needRegion: 'Madhya Pradesh',
    needCertifications: [],
    needBudgetRange: BUDGET_RANGES[1],
    contactPhone: '',
    contactEmail: '',
    registrationNumber: '',
  });

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedCompany, setSavedCompany] = useState(null);

  // Hydrate when editing existing ownedShop
  useEffect(() => {
    if (ownedShop && searchParams.get('edit') === '1') {
      const firstCap = ownedShop.capabilities?.[0];
      const firstNeed = ownedShop.needs?.[0];
      setForm({
        name: ownedShop.name || '',
        ownerName: myPrivateContact?.ownerName || ownedShop.ownerName || user?.displayName || '',
        city: ownedShop.city || '',
        state: ownedShop.state || 'Madhya Pradesh',
        industry: ownedShop.industry || INDUSTRIES[0],
        size: ownedShop.size || 'small',
        yearsActive: String(ownedShop.yearsActive ?? 1),
        description: ownedShop.description || '',
        roles: ownedShop.roles?.length ? ownedShop.roles : ['seller'],
        offerItem: firstCap?.item || '',
        minOrderQty: String(firstCap?.minOrderQty ?? ownedShop.minOrderQty ?? 0),
        maxMonthlyCapacity: String(firstCap?.maxMonthlyCapacity ?? 10000),
        offerBudgetBand: firstCap?.unitBudgetBand || BUDGET_RANGES[1],
        certifications: ownedShop.certifications || [],
        regionsServed: ownedShop.regionsServed || [ownedShop.state || 'Madhya Pradesh'],
        needItem: firstNeed?.item || '',
        needQty: firstNeed?.qtyPerMonth ? String(firstNeed.qtyPerMonth) : '',
        needRegion: firstNeed?.regionRequired || ownedShop.state || 'Madhya Pradesh',
        needCertifications: firstNeed?.certificationsRequired || [],
        needBudgetRange: firstNeed?.budgetRange || BUDGET_RANGES[1],
        contactPhone: myPrivateContact?.contactPhone || '',
        contactEmail: myPrivateContact?.contactEmail || user?.email || '',
        registrationNumber: ownedShop.registrationNumber || '',
      });
    } else if (user && !form.ownerName && !form.contactEmail) {
      setForm((prev) => ({
        ...prev,
        ownerName: prev.ownerName || user.displayName || '',
        contactEmail: prev.contactEmail || user.email || '',
      }));
    }
  }, [ownedShop, myPrivateContact, user, searchParams]);

  const completeness = useMemo(
    () =>
      computeProfileCompleteness({
        name: form.name,
        ownerName: form.ownerName,
        city: form.city,
        state: form.state,
        industry: form.industry,
        size: form.size,
        description: form.description,
        offerItem: form.offerItem,
        minOrderQty: Number(form.minOrderQty) || 0,
        maxMonthlyCapacity: Number(form.maxMonthlyCapacity) || 0,
        regionsServed: form.regionsServed,
        certifications: form.certifications,
        needItem: form.needItem,
        needQty: Number(form.needQty) || 0,
        needRegion: form.needRegion,
        contactPhone: form.contactPhone,
        contactEmail: form.contactEmail,
        registrationNumber: form.registrationNumber,
      }),
    [form]
  );

  const toggleArrayValue = (key, value) => {
    setForm((prev) => {
      const current = prev[key] || [];
      const exists = current.includes(value);
      return {
        ...prev,
        [key]: exists ? current.filter((v) => v !== value) : [...current, value],
      };
    });
  };

  const handlePrefillFromNote = () => {
    if (!plainNote.trim()) return;
    const parsed = parseBriefToProfile(plainNote);
    const detectedPhone = plainNote.match(/(\+?91[\s-]?)?[6-9]\d{9}/)?.[0] || '';
    const detectedEmail = plainNote.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/)?.[0] || '';

    setForm((prev) => ({
      ...prev,
      name: parsed.companyName && parsed.companyName !== 'Your Company' ? parsed.companyName : prev.name,
      city: parsed.city || prev.city,
      state: parsed.region || prev.state,
      description: plainNote.trim().slice(0, 400),
      offerItem: parsed.offerItem || prev.offerItem,
      needItem: parsed.needItem || prev.needItem,
      needQty: parsed.quantity ? String(parsed.quantity) : prev.needQty,
      needRegion: parsed.region || prev.needRegion,
      certifications: parsed.certifications?.length ? parsed.certifications : prev.certifications,
      regionsServed: parsed.region ? Array.from(new Set([parsed.region, ...prev.regionsServed])) : prev.regionsServed,
      needBudgetRange: parsed.budgetRange || prev.needBudgetRange,
      contactPhone: detectedPhone || prev.contactPhone,
      contactEmail: detectedEmail || prev.contactEmail,
    }));
    setPrefilledNotice('Filled matching details from your note. Review each step and edit freely.');
    setErrors({});
  };

  const validateStep = (targetStep) => {
    const nextErr = {};
    if (targetStep === 1) {
      if (!form.name.trim() || form.name.trim().length < 2) {
        nextErr.name = 'Please enter your shop name (at least 2 characters).';
      }
      if (!form.ownerName.trim() || form.ownerName.trim().length < 2) {
        nextErr.ownerName = 'Please enter the owner or contact person name.';
      }
      if (!form.city.trim() || form.city.trim().length < 2) {
        nextErr.city = 'Please enter your city.';
      }
      if (!form.state.trim()) {
        nextErr.state = 'Please select your state.';
      }
      const yrs = Number(form.yearsActive);
      if (Number.isNaN(yrs) || yrs < 0 || yrs > 200) {
        nextErr.yearsActive = 'Years active must be between 0 and 200.';
      }
      // Duplicate check in same city
      const normName = form.name.trim().toLowerCase();
      const normCity = form.city.trim().toLowerCase();
      if (normName && normCity) {
        const dup = companies.find(
          (c) =>
            c.id !== ownedShop?.id &&
            c.name.trim().toLowerCase() === normName &&
            c.city.trim().toLowerCase() === normCity
        );
        if (dup) {
          nextErr.name = `A shop named "${dup.name}" in ${dup.city} is already listed on DealFlow.`;
        }
      }
    }

    if (targetStep === 2) {
      if (!form.roles || form.roles.length === 0) {
        nextErr.roles = 'Select at least one role (Seller, Buyer, or Collaborator).';
      }
      const sellsSomething = form.roles.includes('seller') || form.roles.includes('collaborator');
      if (sellsSomething && form.offerItem.trim().length < 3) {
        nextErr.offerItem = 'Describe what your shop makes or offers (at least 3 characters).';
      }
      const moq = Number(form.minOrderQty);
      const maxCap = Number(form.maxMonthlyCapacity);
      if (Number.isNaN(moq) || moq < 0 || moq > 100000000) {
        nextErr.minOrderQty = 'Minimum order quantity must be 0 or higher.';
      }
      if (Number.isNaN(maxCap) || maxCap < 0 || maxCap > 100000000) {
        nextErr.maxMonthlyCapacity = 'Monthly capacity must be 0 or higher.';
      }
      if (moq > 0 && maxCap > 0 && maxCap < moq) {
        nextErr.maxMonthlyCapacity = 'Monthly capacity cannot be smaller than your minimum order quantity.';
      }
      if (form.regionsServed.length === 0) {
        nextErr.regionsServed = 'Select at least one delivery region.';
      }
    }

    if (targetStep === 3) {
      if (form.roles.includes('buyer') && !form.needItem.trim() && !form.offerItem.trim()) {
        nextErr.needItem = 'Please enter what you need to buy (or what you offer on Step 2).';
      }
      if (form.needQty && (Number.isNaN(Number(form.needQty)) || Number(form.needQty) < 0)) {
        nextErr.needQty = 'Quantity must be a valid positive number.';
      }
    }

    if (targetStep === 4) {
      const phone = form.contactPhone.trim();
      const email = form.contactEmail.trim();
      if (!phone && !email) {
        nextErr.contactPhone = 'Enter at least one private phone number or email address.';
      }
      if (phone && !/^(\+?91[\s-]?)?[6-9]\d{9}$/.test(phone.replace(/[\s-]/g, ''))) {
        nextErr.contactPhone = 'Enter a valid 10-digit Indian mobile number (e.g. 9876543210).';
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        nextErr.contactEmail = 'Please enter a valid email address.';
      }
    }

    setErrors(nextErr);
    return Object.keys(nextErr).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(4, s + 1));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    setErrors({});
    setStep((s) => Math.max(1, s - 1));
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!validateStep(1) || !validateStep(2) || !validateStep(3) || !validateStep(4)) {
      setSubmitError('Please fix the highlighted fields before publishing.');
      return;
    }

    if (!user) {
      openAuthModal('Sign in or create a free account so you own and manage your shop listing.');
      return;
    }

    // Client-side rate limit guard (prevents rapid repeat submissions)
    try {
      const lastSubmit = Number(window.localStorage.getItem('dealflow_last_shop_save') || '0');
      const diffSec = Math.round((Date.now() - lastSubmit) / 1000);
      if (lastSubmit > 0 && diffSec < 12) {
        setSubmitError(`Please wait ${12 - diffSec} seconds before saving again.`);
        return;
      }
    } catch {
      // Ignore storage failures
    }

    setSaving(true);
    try {
      const capabilities = form.offerItem.trim()
        ? [
            {
              item: form.offerItem.trim().slice(0, 120),
              minOrderQty: Math.max(0, Number(form.minOrderQty) || 0),
              maxMonthlyCapacity: Math.max(
                Number(form.minOrderQty) || 0,
                Number(form.maxMonthlyCapacity) || 10000
              ),
              certifications: form.certifications,
              regionsServed: form.regionsServed.length ? form.regionsServed : [form.state],
              unitBudgetBand: form.offerBudgetBand || BUDGET_RANGES[1],
              leadTimeWeeks: 2,
            },
          ]
        : [];

      const needs = form.needItem.trim()
        ? [
            {
              item: form.needItem.trim().slice(0, 120),
              qtyPerMonth: Math.max(100, Number(form.needQty) || 5000),
              regionRequired: form.needRegion || form.state,
              certificationsRequired: form.needCertifications,
              budgetRange: form.needBudgetRange || BUDGET_RANGES[1],
            },
          ]
        : [];

      const saved = await saveUserShop(
        user.uid,
        {
          name: form.name,
          ownerName: form.ownerName,
          city: form.city,
          state: form.state,
          industry: form.industry,
          size: form.size,
          yearsActive: Number(form.yearsActive) || 1,
          description:
            form.description.trim() ||
            `${form.industry} business based in ${form.city}, ${form.state}.`,
          roles: form.roles,
          capabilities,
          needs,
          minOrderQty: Number(form.minOrderQty) || 0,
          regionsServed: form.regionsServed,
          certifications: form.certifications,
          registrationNumber: form.registrationNumber,
          contactPhone: form.contactPhone,
          contactEmail: form.contactEmail,
          profileCompleteness: completeness.score,
        },
        Boolean(ownedShop),
        ownedShop
      );

      try {
        window.localStorage.setItem('dealflow_last_shop_save', String(Date.now()));
      } catch {
        // Ignore
      }

      await refreshOwnedShop();
      setSavedCompany(saved);
      showToast(`${saved.name} saved and live for all DealFlow visitors!`, 'success');
    } catch (err) {
      setSubmitError(err?.message || 'Could not save your shop right now. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (savedCompany) {
    const briefForOwnShop = `We are ${savedCompany.name} in ${savedCompany.city}, ${savedCompany.state}. ${
      form.needItem ? `We need ${form.needItem}, ${form.needQty || 5000} units per month, delivery in ${form.needRegion || savedCompany.state}. ` : ''
    }${form.offerItem ? `We offer ${form.offerItem}.` : ''}`;

    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
        <div className="rounded-[14px] bg-surface border border-hairline shadow-float p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-[12px] bg-status-pass-tint border border-brand/25 text-status-pass mx-auto">
            <CheckCircle2 strokeWidth={1.75} className="w-8 h-8" aria-hidden="true" />
          </div>
          <h1 className="font-heading mt-5 text-[34px] sm:text-[42px] font-bold leading-[1.15] tracking-[-0.02em] text-heading">
            {t.successTitle}
          </h1>
          <p className="mt-2 text-base sm:text-lg text-body max-w-xl mx-auto leading-[1.6]">
            {t.successSub}
          </p>

          <div className="mt-6 rounded-[10px] bg-subtle border border-hairline p-4 text-left max-w-md mx-auto">
            <div className="flex items-center justify-between gap-2">
              <p className="font-heading text-lg font-semibold text-heading">{savedCompany.name}</p>
              <span
                className={`badge inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[12px] sm:text-[13px] font-semibold ${
                  savedCompany.verified
                    ? 'bg-brand text-surface'
                    : 'bg-status-partial-tint border border-status-partial/25 text-status-partial-ink'
                }`}
              >
                {savedCompany.verified ? (
                  <CheckCircle2 strokeWidth={1.75} className="w-4 h-4 text-surface" aria-hidden="true" />
                ) : (
                  <AlertCircle strokeWidth={1.75} className="w-4 h-4 text-status-partial-ink" aria-hidden="true" />
                )}
                {savedCompany.verified ? 'Verified' : t.unverifiedTag}
              </span>
            </div>
            <p className="text-base text-muted">
              {savedCompany.city}, {savedCompany.state} · {savedCompany.industry}
            </p>
            <p className="mt-2 text-base font-semibold text-green-ink tabular-nums">
              <span className="font-heading">Profile completeness:</span> {savedCompany.profileCompleteness}%
            </p>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to={`/shop/${savedCompany.id}`}
              className="font-heading inline-flex items-center gap-2 min-h-[48px] px-6 py-3 rounded-[10px] bg-brand text-surface text-[15px] sm:text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
            >
              <Store strokeWidth={1.75} className="w-5 h-5" aria-hidden="true" />
              {t.viewShopBtn}
            </Link>
            <button
              type="button"
              onClick={() => {
                triggerDemoBriefJump(briefForOwnShop);
                navigate('/#try-it');
              }}
              className="font-heading inline-flex items-center gap-2 min-h-[48px] px-6 py-3 rounded-[10px] border border-brand bg-surface text-green-ink text-[15px] sm:text-base font-semibold hover:bg-brand-tint active:bg-brand-tint cursor-pointer transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
            >
              {t.findMatchesBtn}
              <ArrowRight strokeWidth={1.75} className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="mb-8">
        <p className="eyebrow text-green-ink">
          {isEditMode ? 'Manage listing' : 'Free business listing'}
        </p>
        <h1 className="font-heading mt-2 text-[34px] sm:text-[44px] lg:text-[48px] leading-[1.15] font-bold tracking-[-0.02em] text-heading">
          {isEditMode ? t.pageTitleEdit : t.pageTitleCreate}
        </h1>
        <p className="mt-2 text-base sm:text-lg text-body leading-[1.6]">{t.pageSub}</p>
      </div>

      {/* Sign-in reminder banner (non-blocking until publish, never loses draft) */}
      {!user && (
        <div className="mb-6 rounded-[14px] bg-status-partial-tint border border-status-partial/25 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldAlert strokeWidth={1.75} className="w-6 h-6 text-status-partial-ink shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-heading text-base font-semibold text-status-partial-ink">
                Sign in with Google or email to own and publish your shop
              </p>
              <p className="text-base text-body">
                You can fill out all 4 steps now—your answers stay safe while you sign in.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => openAuthModal('Sign in to publish and manage your shop listing.')}
            className="font-heading min-h-[48px] px-5 py-2 rounded-[10px] bg-brand text-surface text-[15px] font-semibold hover:bg-brand-hover active:bg-brand-pressed whitespace-nowrap shrink-0 cursor-pointer transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
          >
            Sign in now
          </button>
        </div>
      )}

      {/* Collapsible "Describe in plain words" pre-fill helper */}
      <div className="mb-8 rounded-[14px] bg-surface border border-hairline shadow-soft p-5 sm:p-6">
        <button
          type="button"
          onClick={() => setShowPlainHelper((v) => !v)}
          className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
        >
          <span className="font-heading inline-flex items-center gap-2 text-lg font-semibold text-green-ink">
            <Wand2 strokeWidth={1.75} className="w-5 h-5 text-brand shrink-0" aria-hidden="true" />
            {t.plainHelperTitle}
          </span>
          <span className="font-heading text-[15px] font-semibold text-muted">
            {showPlainHelper ? 'Hide' : 'Open'}
          </span>
        </button>

        {showPlainHelper && (
          <div className="mt-3 space-y-3">
            <p className="text-base text-body">{t.plainHelperSub}</p>
            <textarea
              rows={3}
              value={plainNote}
              onChange={(e) => setPlainNote(e.target.value)}
              placeholder={t.plainHelperPlaceholder}
              className="w-full rounded-[10px] border border-input bg-surface px-4 py-3 text-base text-heading focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              {prefilledNotice ? (
                <p className="inline-flex items-center gap-1.5 text-base font-medium text-status-pass-ink">
                  <CheckCircle2 strokeWidth={1.75} className="w-4 h-4 text-status-pass shrink-0" aria-hidden="true" />
                  <span>{prefilledNotice}</span>
                </p>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={handlePrefillFromNote}
                disabled={!plainNote.trim()}
                className="inline-flex items-center gap-2 min-h-[48px] px-4 py-2 rounded-[10px] bg-brand text-surface text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed disabled:opacity-50 cursor-pointer transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
              >
                <Sparkles strokeWidth={1.75} className="w-4 h-4" aria-hidden="true" />
                {t.plainHelperBtn}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 4-Step Progress Bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between gap-2 mb-3 text-base font-semibold text-muted">
          <span className="font-heading">
            Step {step} of 4 · {t.steps[step - 1]}
          </span>
          <span className="font-heading text-green-ink">
            Profile completeness:{' '}
            <span className="font-body font-semibold tabular-nums">{completeness.score}%</span>
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {t.steps.map((label, idx) => {
            const num = idx + 1;
            const active = step === num;
            const done = step > num;
            return (
              <button
                key={label}
                type="button"
                onClick={() => {
                  if (num < step || validateStep(step)) setStep(num);
                }}
                className={`text-left rounded-[10px] p-3 border transition-colors cursor-pointer ${
                  active
                    ? 'bg-brand-tint/60 border-brand text-heading shadow-soft'
                    : done
                      ? 'bg-status-pass-tint border-brand/30 text-status-pass-ink'
                      : 'bg-surface border-hairline text-muted hover:bg-subtle'
                }`}
              >
                <div className="font-heading flex items-center gap-1.5 text-[15px] font-semibold">
                  {done ? <Check strokeWidth={1.75} className="w-4 h-4 text-status-pass shrink-0" /> : <span>{num}.</span>}
                  <span className="truncate">{label}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Step Card */}
      <form
        onSubmit={handlePublish}
        className="rounded-[14px] bg-surface border border-hairline shadow-soft p-6 sm:p-8 space-y-6"
        noValidate
      >
        {submitError && (
          <div
            role="alert"
            className="rounded-[10px] bg-status-fail-tint border border-status-fail/25 p-4 flex items-start gap-2.5 text-base text-status-fail-ink"
          >
            <AlertCircle strokeWidth={1.75} className="w-5 h-5 text-status-fail shrink-0 mt-0.5" aria-hidden="true" />
            <span>{submitError}</span>
          </div>
        )}

        {/* STEP 1: SHOP BASICS */}
        {step === 1 && (
          <div className="space-y-5">
            <h2 className="font-heading text-[22px] sm:text-[24px] font-semibold leading-[1.3] text-heading">
              {t.step1Title}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="shop-name" className="block text-base font-semibold text-heading mb-1.5">
                  {t.shopName}
                </label>
                <input
                  id="shop-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Malwa Packaging Traders"
                  className={`w-full min-h-[48px] rounded-[10px] border bg-surface px-4 py-2.5 text-base text-heading focus:outline-none focus:ring-3 ${
                    errors.name
                      ? 'border-status-fail focus:border-status-fail focus:ring-status-fail/15'
                      : 'border-input focus:border-brand focus:ring-brand/15'
                  }`}
                />
                {errors.name && <p className="mt-1 text-base text-status-fail-ink">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="owner-name" className="block text-base font-semibold text-heading mb-1.5">
                  {t.ownerName}
                </label>
                <input
                  id="owner-name"
                  type="text"
                  value={form.ownerName}
                  onChange={(e) => setForm((f) => ({ ...f, ownerName: e.target.value }))}
                  placeholder="e.g. Suresh Patel"
                  className={`w-full min-h-[48px] rounded-[10px] border bg-surface px-4 py-2.5 text-base text-heading focus:outline-none focus:ring-3 ${
                    errors.ownerName
                      ? 'border-status-fail focus:border-status-fail focus:ring-status-fail/15'
                      : 'border-input focus:border-brand focus:ring-brand/15'
                  }`}
                />
                {errors.ownerName && <p className="mt-1 text-base text-status-fail-ink">{errors.ownerName}</p>}
              </div>

              <div>
                <label htmlFor="shop-city" className="block text-base font-semibold text-heading mb-1.5">
                  {t.city}
                </label>
                <input
                  id="shop-city"
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                  placeholder="e.g. Indore"
                  className={`w-full min-h-[48px] rounded-[10px] border bg-surface px-4 py-2.5 text-base text-heading focus:outline-none focus:ring-3 ${
                    errors.city
                      ? 'border-status-fail focus:border-status-fail focus:ring-status-fail/15'
                      : 'border-input focus:border-brand focus:ring-brand/15'
                  }`}
                />
                {errors.city && <p className="mt-1 text-base text-status-fail-ink">{errors.city}</p>}
              </div>

              <div>
                <label htmlFor="shop-state" className="block text-base font-semibold text-heading mb-1.5">
                  {t.state}
                </label>
                <select
                  id="shop-state"
                  value={form.state}
                  onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))}
                  className={`w-full min-h-[48px] rounded-[10px] border bg-surface px-4 py-2.5 text-base text-heading focus:outline-none focus:ring-3 ${
                    errors.state
                      ? 'border-status-fail focus:border-status-fail focus:ring-status-fail/15'
                      : 'border-input focus:border-brand focus:ring-brand/15'
                  }`}
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
                {errors.state && <p className="mt-1 text-base text-status-fail-ink">{errors.state}</p>}
              </div>

              <div>
                <label htmlFor="shop-industry" className="block text-base font-semibold text-heading mb-1.5">
                  {t.industry}
                </label>
                <select
                  id="shop-industry"
                  value={form.industry}
                  onChange={(e) => setForm((f) => ({ ...f, industry: e.target.value }))}
                  className="w-full min-h-[48px] rounded-[10px] border border-input bg-surface px-4 py-2.5 text-base text-heading focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15"
                >
                  {INDUSTRIES.map((ind) => (
                    <option key={ind} value={ind}>{ind}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="shop-size" className="block text-base font-semibold text-heading mb-1.5">
                  {t.size}
                </label>
                <select
                  id="shop-size"
                  value={form.size}
                  onChange={(e) => setForm((f) => ({ ...f, size: e.target.value }))}
                  className="w-full min-h-[48px] rounded-[10px] border border-input bg-surface px-4 py-2.5 text-base text-heading focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15"
                >
                  <option value="micro">Micro (1–10 staff)</option>
                  <option value="small">Small (11–50 staff)</option>
                  <option value="medium">Medium (51–250 staff)</option>
                </select>
              </div>

              <div>
                <label htmlFor="shop-years" className="block text-base font-semibold text-heading mb-1.5">
                  {t.yearsActive}
                </label>
                <input
                  id="shop-years"
                  type="number"
                  min={0}
                  max={200}
                  value={form.yearsActive}
                  onChange={(e) => setForm((f) => ({ ...f, yearsActive: e.target.value }))}
                  className={`w-full min-h-[48px] rounded-[10px] border bg-surface px-4 py-2.5 text-base text-heading focus:outline-none focus:ring-3 ${
                    errors.yearsActive
                      ? 'border-status-fail focus:border-status-fail focus:ring-status-fail/15'
                      : 'border-input focus:border-brand focus:ring-brand/15'
                  }`}
                />
                {errors.yearsActive && <p className="mt-1 text-base text-status-fail-ink">{errors.yearsActive}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="shop-desc" className="block text-base font-semibold text-heading mb-1.5">
                {t.description}
              </label>
              <textarea
                id="shop-desc"
                rows={3}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Tell partners what machinery, stock, or delivery speed you have."
                className="w-full rounded-[10px] border border-input bg-surface px-4 py-3 text-base text-heading focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15"
              />
            </div>
          </div>
        )}

        {/* STEP 2: WHAT YOU OFFER */}
        {step === 2 && (
          <div className="space-y-5">
            <h2 className="font-heading text-[22px] sm:text-[24px] font-semibold leading-[1.3] text-heading">
              {t.step2Title}
            </h2>

            <div>
              <p className="text-base font-semibold text-heading mb-2">{t.rolesLabel}</p>
              <div className="flex flex-wrap gap-3">
                {[
                  { id: 'seller', label: 'Seller / Manufacturer' },
                  { id: 'buyer', label: 'Buyer' },
                  { id: 'collaborator', label: 'Logistics / Partner' },
                ].map((r) => {
                  const checked = form.roles.includes(r.id);
                  return (
                    <label
                      key={r.id}
                      className={`inline-flex items-center gap-2.5 min-h-[48px] px-4 py-2 rounded-[10px] border text-base font-semibold cursor-pointer transition-colors ${
                        checked
                          ? 'border-brand bg-brand-tint text-green-ink'
                          : 'border-input bg-surface text-body hover:bg-subtle'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleArrayValue('roles', r.id)}
                        className="w-4 h-4 accent-brand"
                      />
                      {r.label}
                    </label>
                  );
                })}
              </div>
              {errors.roles && <p className="mt-1 text-base text-status-fail-ink">{errors.roles}</p>}
            </div>

            <div>
              <label htmlFor="offer-item" className="block text-base font-semibold text-heading mb-1.5">
                {t.offerItem}
              </label>
              <input
                id="offer-item"
                type="text"
                value={form.offerItem}
                onChange={(e) => setForm((f) => ({ ...f, offerItem: e.target.value }))}
                placeholder="e.g. Food-grade printed pouches, 5-ply corrugated boxes, or CNC machining"
                className={`w-full min-h-[48px] rounded-[10px] border bg-surface px-4 py-2.5 text-base text-heading focus:outline-none focus:ring-3 ${
                  errors.offerItem
                    ? 'border-status-fail focus:border-status-fail focus:ring-status-fail/15'
                    : 'border-input focus:border-brand focus:ring-brand/15'
                }`}
              />
              {errors.offerItem && <p className="mt-1 text-base text-status-fail-ink">{errors.offerItem}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="offer-moq" className="block text-base font-semibold text-heading mb-1.5">
                  {t.minOrderQty}
                </label>
                <input
                  id="offer-moq"
                  type="number"
                  min={0}
                  value={form.minOrderQty}
                  onChange={(e) => setForm((f) => ({ ...f, minOrderQty: e.target.value }))}
                  className={`w-full min-h-[48px] rounded-[10px] border bg-surface px-4 py-2.5 text-base text-heading focus:outline-none focus:ring-3 ${
                    errors.minOrderQty
                      ? 'border-status-fail focus:border-status-fail focus:ring-status-fail/15'
                      : 'border-input focus:border-brand focus:ring-brand/15'
                  }`}
                />
                {errors.minOrderQty && <p className="mt-1 text-base text-status-fail-ink">{errors.minOrderQty}</p>}
              </div>

              <div>
                <label htmlFor="offer-cap" className="block text-base font-semibold text-heading mb-1.5">
                  {t.maxCapacity}
                </label>
                <input
                  id="offer-cap"
                  type="number"
                  min={0}
                  value={form.maxMonthlyCapacity}
                  onChange={(e) => setForm((f) => ({ ...f, maxMonthlyCapacity: e.target.value }))}
                  className={`w-full min-h-[48px] rounded-[10px] border bg-surface px-4 py-2.5 text-base text-heading focus:outline-none focus:ring-3 ${
                    errors.maxMonthlyCapacity
                      ? 'border-status-fail focus:border-status-fail focus:ring-status-fail/15'
                      : 'border-input focus:border-brand focus:ring-brand/15'
                  }`}
                />
                {errors.maxMonthlyCapacity && (
                  <p className="mt-1 text-base text-status-fail-ink">{errors.maxMonthlyCapacity}</p>
                )}
              </div>

              <div>
                <label htmlFor="offer-budget" className="block text-base font-semibold text-heading mb-1.5">
                  {t.offerBudget}
                </label>
                <select
                  id="offer-budget"
                  value={form.offerBudgetBand}
                  onChange={(e) => setForm((f) => ({ ...f, offerBudgetBand: e.target.value }))}
                  className="w-full min-h-[48px] rounded-[10px] border border-input bg-surface px-4 py-2.5 text-base text-heading focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15"
                >
                  {BUDGET_RANGES.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <p className="text-base font-semibold text-heading mb-2">{t.certifications}</p>
              <div className="flex flex-wrap gap-2.5">
                {CERTIFICATIONS.map((cert) => {
                  const checked = form.certifications.includes(cert);
                  return (
                    <label
                      key={cert}
                      className={`inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-[10px] border text-base font-medium cursor-pointer transition-colors ${
                        checked
                          ? 'border-brand bg-brand-tint text-green-ink font-semibold'
                          : 'border-input bg-surface text-body hover:bg-subtle'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleArrayValue('certifications', cert)}
                        className="w-4 h-4 accent-brand"
                      />
                      {cert}
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-base font-semibold text-heading mb-2">{t.regionsServed}</p>
              <div className="flex flex-wrap gap-2.5">
                {REGIONS.map((reg) => {
                  const checked = form.regionsServed.includes(reg);
                  return (
                    <label
                      key={reg}
                      className={`inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-[10px] border text-base font-medium cursor-pointer transition-colors ${
                        checked
                          ? 'border-brand bg-brand-tint text-green-ink font-semibold'
                          : 'border-input bg-surface text-body hover:bg-subtle'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleArrayValue('regionsServed', reg)}
                        className="w-4 h-4 accent-brand"
                      />
                      {reg}
                    </label>
                  );
                })}
              </div>
              {errors.regionsServed && (
                <p className="mt-1 text-base text-status-fail-ink">{errors.regionsServed}</p>
              )}
            </div>
          </div>
        )}

        {/* STEP 3: WHAT YOU NEED */}
        {step === 3 && (
          <div className="space-y-5">
            <h2 className="font-heading text-[22px] sm:text-[24px] font-semibold leading-[1.3] text-heading">
              {t.step3Title}
            </h2>
            <p className="text-base text-muted">
              Adding what you buy unlocks two-sided matches—suppliers who also want what you sell get
              ranked higher. Leave blank if you only want to sell right now.
            </p>

            <div>
              <label htmlFor="need-item" className="block text-base font-semibold text-heading mb-1.5">
                {t.needItem}
              </label>
              <input
                id="need-item"
                type="text"
                value={form.needItem}
                onChange={(e) => setForm((f) => ({ ...f, needItem: e.target.value }))}
                placeholder="e.g. Food-grade printed pouches, corrugated cartons, or cold chain transport"
                className={`w-full min-h-[48px] rounded-[10px] border bg-surface px-4 py-2.5 text-base text-heading focus:outline-none focus:ring-3 ${
                  errors.needItem
                    ? 'border-status-fail focus:border-status-fail focus:ring-status-fail/15'
                    : 'border-input focus:border-brand focus:ring-brand/15'
                }`}
              />
              {errors.needItem && <p className="mt-1 text-base text-status-fail-ink">{errors.needItem}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="need-qty" className="block text-base font-semibold text-heading mb-1.5">
                  {t.needQty}
                </label>
                <input
                  id="need-qty"
                  type="number"
                  min={0}
                  value={form.needQty}
                  onChange={(e) => setForm((f) => ({ ...f, needQty: e.target.value }))}
                  placeholder="e.g. 20000"
                  className={`w-full min-h-[48px] rounded-[10px] border bg-surface px-4 py-2.5 text-base text-heading focus:outline-none focus:ring-3 ${
                    errors.needQty
                      ? 'border-status-fail focus:border-status-fail focus:ring-status-fail/15'
                      : 'border-input focus:border-brand focus:ring-brand/15'
                  }`}
                />
                {errors.needQty && <p className="mt-1 text-base text-status-fail-ink">{errors.needQty}</p>}
              </div>

              <div>
                <label htmlFor="need-region" className="block text-base font-semibold text-heading mb-1.5">
                  {t.needRegion}
                </label>
                <select
                  id="need-region"
                  value={form.needRegion}
                  onChange={(e) => setForm((f) => ({ ...f, needRegion: e.target.value }))}
                  className="w-full min-h-[48px] rounded-[10px] border border-input bg-surface px-4 py-2.5 text-base text-heading focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15"
                >
                  {REGIONS.map((reg) => (
                    <option key={reg} value={reg}>{reg}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="need-budget" className="block text-base font-semibold text-heading mb-1.5">
                  {t.needBudget}
                </label>
                <select
                  id="need-budget"
                  value={form.needBudgetRange}
                  onChange={(e) => setForm((f) => ({ ...f, needBudgetRange: e.target.value }))}
                  className="w-full min-h-[48px] rounded-[10px] border border-input bg-surface px-4 py-2.5 text-base text-heading focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15"
                >
                  {BUDGET_RANGES.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <p className="text-base font-semibold text-heading mb-2">{t.needCerts}</p>
              <div className="flex flex-wrap gap-2.5">
                {CERTIFICATIONS.map((cert) => {
                  const checked = form.needCertifications.includes(cert);
                  return (
                    <label
                      key={cert}
                      className={`inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-[10px] border text-base font-medium cursor-pointer transition-colors ${
                        checked
                          ? 'border-brand bg-brand-tint text-green-ink font-semibold'
                          : 'border-input bg-surface text-body hover:bg-subtle'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleArrayValue('needCertifications', cert)}
                        className="w-4 h-4 accent-brand"
                      />
                      {cert}
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: PRIVATE CONTACT & LIVE PREVIEW */}
        {step === 4 && (
          <div className="space-y-6">
            <h2 className="font-heading text-[22px] sm:text-[24px] font-semibold leading-[1.3] text-heading">
              {t.step4Title}
            </h2>

            <div className="rounded-[10px] bg-brand-tint border border-brand/25 p-4 flex items-start gap-3">
              <Lock strokeWidth={1.75} className="w-5 h-5 text-brand shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-base text-heading font-medium">{t.privacyNotice}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-phone" className="block text-base font-semibold text-heading mb-1.5">
                  {t.contactPhone}
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  value={form.contactPhone}
                  onChange={(e) => setForm((f) => ({ ...f, contactPhone: e.target.value }))}
                  placeholder="e.g. 9826012345"
                  className={`w-full min-h-[48px] rounded-[10px] border bg-surface px-4 py-2.5 text-base text-heading focus:outline-none focus:ring-3 ${
                    errors.contactPhone
                      ? 'border-status-fail focus:border-status-fail focus:ring-status-fail/15'
                      : 'border-input focus:border-brand focus:ring-brand/15'
                  }`}
                />
                {errors.contactPhone && <p className="mt-1 text-base text-status-fail-ink">{errors.contactPhone}</p>}
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-base font-semibold text-heading mb-1.5">
                  {t.contactEmail}
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={form.contactEmail}
                  onChange={(e) => setForm((f) => ({ ...f, contactEmail: e.target.value }))}
                  placeholder="sales@yourshop.in"
                  className={`w-full min-h-[48px] rounded-[10px] border bg-surface px-4 py-2.5 text-base text-heading focus:outline-none focus:ring-3 ${
                    errors.contactEmail
                      ? 'border-status-fail focus:border-status-fail focus:ring-status-fail/15'
                      : 'border-input focus:border-brand focus:ring-brand/15'
                  }`}
                />
                {errors.contactEmail && <p className="mt-1 text-base text-status-fail-ink">{errors.contactEmail}</p>}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="reg-number" className="block text-base font-semibold text-heading mb-1.5">
                  {t.regNumber}
                </label>
                <input
                  id="reg-number"
                  type="text"
                  value={form.registrationNumber}
                  onChange={(e) => setForm((f) => ({ ...f, registrationNumber: e.target.value }))}
                  placeholder="Optional — adds +10% profile completeness"
                  className="w-full min-h-[48px] rounded-[10px] border border-input bg-surface px-4 py-2.5 text-base text-heading focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15"
                />
              </div>
            </div>

            {/* Live Preview of Public Card */}
            <div className="pt-4 border-t border-hairline">
              <p className="text-base font-semibold text-muted mb-3">{t.previewHeading}</p>
              <div className="rounded-[10px] bg-subtle border border-hairline p-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-heading text-[18px] sm:text-[20px] font-semibold text-heading">
                      {form.name || 'Your Shop Name'}
                    </h3>
                    <span className="badge inline-flex items-center gap-1 rounded-full bg-status-partial-tint border border-status-partial/25 px-2.5 py-0.5 text-[12px] sm:text-[13px] font-semibold text-status-partial-ink">
                      <AlertCircle strokeWidth={1.75} className="w-4 h-4 text-status-partial-ink" aria-hidden="true" />
                      {t.unverifiedTag}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[15px] font-semibold text-status-pass">
                    <ShieldCheck strokeWidth={1.75} className="w-4 h-4" />
                    <span className="font-heading text-heading">Completeness</span>{' '}
                    <span className="font-body tabular-nums text-heading">{completeness.score}%</span>
                  </span>
                </div>
                <p className="text-base text-muted">
                  {form.city || 'City'}, {form.state} · {form.industry} · {form.yearsActive || 1} yrs
                </p>
                {form.offerItem && (
                  <p className="text-base text-body">
                    <strong className="text-heading">Offers:</strong> {form.offerItem} (MOQ {form.minOrderQty || 0})
                  </p>
                )}
                {form.needItem && (
                  <p className="text-base text-body">
                    <strong className="text-heading">Needs:</strong> {form.needItem} ({form.needQty || 5000}/mo)
                  </p>
                )}
                <p className="text-base text-muted italic">
                  Private phone/email hidden until a connection request is accepted.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Footer */}
        <div className="pt-6 border-t border-hairline flex flex-wrap items-center justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-2 min-h-[48px] px-5 py-2.5 rounded-[10px] border border-brand bg-surface text-green-ink text-base font-semibold hover:bg-brand-tint active:bg-brand-tint cursor-pointer transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
            >
              <ChevronLeft strokeWidth={1.75} className="w-5 h-5" aria-hidden="true" />
              {t.back}
            </button>
          ) : (
            <span />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 min-h-[48px] px-6 py-2.5 rounded-[10px] bg-brand text-surface text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed cursor-pointer transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
            >
              {t.next}
              <ChevronRight strokeWidth={1.75} className="w-5 h-5" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 min-h-[48px] px-6 py-2.5 rounded-[10px] bg-brand text-surface text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed disabled:opacity-50 cursor-pointer transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
            >
              {saving ? (
                <>
                  <Loader2 strokeWidth={1.75} className="w-5 h-5 animate-spin" aria-hidden="true" />
                  {t.saving}
                </>
              ) : (
                <>
                  <Store strokeWidth={1.75} className="w-5 h-5" aria-hidden="true" />
                  {isEditMode ? t.submitEdit : t.submitCreate}
                </>
              )}
            </button>
          )}
        </div>
      </form>
    </main>
  );
}
