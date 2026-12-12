import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowDown,
  Check,
  X,
  XCircle,
  CheckCircle2,
  ShieldCheck,
  SlidersHorizontal,
  FileCheck2,
  BadgeCheck,
  ArrowLeftRight,
  Loader2,
  Send,
  Mic,
  MicOff,
  ChevronDown,
  Pencil,
  Plus,
  Store,
  Star,
} from 'lucide-react';
export { Logo } from './Navbar.jsx';
import { useApp } from '../context/AppContext';
import { useCountUp } from './Reveal.jsx';

// Bilingual plain-language copy (English & Hindi)
const COPY = {
  en: {
    navLinks: [
      { label: 'How it works', href: '#how-it-works' },
      { label: 'For Buyers', href: '#try-it' },
      { label: 'For Sellers', href: '#try-it' },
      { label: 'Partners', href: '#inbox' },
      { label: 'Pricing', href: '#pricing' },
    ],
    signIn: 'Sign in',
    getStarted: 'Get started free',
    eyebrow: 'Direct partner matching for Indian businesses',
    headlineStart: 'Find the ',
    headlineHighlight: 'right business partner',
    headlineEnd: ', not just a list of companies.',
    subheadline:
      'Write what you need and what you offer in plain words. Get ranked matches with clear reasons, checked company records, and a first message ready to send.',
    viewSimple: 'Simple',
    viewAdvanced: 'Advanced',
    tabNeed: 'You need',
    tabOffer: 'You offer',
    tabBoth: 'Both sides',
    needLabel: 'What you need',
    offerLabel: 'What you offer',
    needPlaceholder:
      'Example: We need food-grade printed pouches, 20,000 units per month in Madhya Pradesh, FSSAI material, budget ₹4 lakh/month.',
    offerPlaceholder:
      'Example: We have spare CNC machining capacity in Pune, ISO 9001 factory, up to 10,000 parts/month.',
    splitNeedPlaceholder:
      'Example: Food-grade printed pouches, 20,000/month in MP, FSSAI-certified, budget ₹4 lakh/month.',
    splitOfferPlaceholder:
      'Example: Spare spice-blending and pouch-packing line in Indore, 15 tons/month capacity.',
    hintSimple: 'No long forms. We pull out the key details as you type.',
    findMatches: 'Find matches',
    loadingText: 'Reading your note...',
    micStart: 'Speak instead of typing',
    micStop: 'Stop voice input',
    micListening: 'Listening... speak clearly',
    micUnsupported: 'Voice input is not supported in this browser.',
    micTrySample: 'Insert sample voice note',
    tryExamples: 'Try an example:',
    seeHow: 'See how matching works',
    filtersHeading: 'Optional filters',
    filterLocation: 'Location',
    filterIndustry: 'Industry',
    filterSize: 'Company size',
    filterBudget: 'Monthly budget',
    filterCert: 'Certification',
    anyOption: 'Any',
    extractedTitle: 'Details pulled from your note',
    extractedSubtitle: 'Click any chip to edit before seeing matches.',
    extractedReadyHint: 'Press "Find matches" to score checked partners against these rules.',
    previewMatchBtn: 'Preview live match',
    editDetailsBtn: 'Edit details',
    addField: 'Add',
    save: 'Save',
    cancel: 'Cancel',
    offerDetectedTitle: 'Your offer side',
    fieldLabels: {
      item: 'Item',
      quantity: 'Quantity',
      region: 'Region',
      certification: 'Certification',
      budget: 'Budget',
    },
    matchDemoTag: 'Live match preview',
    verified: 'Checked',
    matchWord: 'match',
    colRequirement: 'What you need',
    colCapability: 'What they can do',
    passedLabel: 'Matches',
    failedLabel: 'Does not match',
    whyScore: 'Why this score?',
    sendIntro: 'Send intro message',
    introDrafted: 'Intro drafted',
    introReady: 'First message ready to edit',
    twoSidedHeading: 'You appear on both sides',
    twoSidedDefault:
      'Your spare capacity matches 3 companies looking for contract manufacturing.',
    twoSidedCustomPrefix: 'Your offer also matches 3 active buyers looking for',
    trustItems: [
      'Verified data',
      'Every score explained',
      'Hard constraints enforced',
    ],
    examples: [
      {
        label: 'Packaging in MP',
        side: 'need',
        needText:
          'We need food-grade printed pouches, 20,000 units per month, delivery in Madhya Pradesh, FSSAI-compliant material, budget ₹4 lakh/month.',
        offerText: '',
      },
      {
        label: 'Spare CNC capacity',
        side: 'offer',
        needText: '',
        offerText:
          'We offer CNC machining and sheet-metal parts in Pune, ISO 9001 factory, 5,000 units per month, budget ₹6 lakh/month contracts.',
      },
      {
        label: 'Buy + sell together',
        side: 'both',
        needText:
          'We need food-grade printed pouches, 20,000 units/month in Madhya Pradesh, FSSAI material, budget ₹4 lakh/month.',
        offerText:
          'We offer spare spice-blending and pouch-filling capacity in Indore, 15 tons/month, FSSAI factory.',
      },
    ],
  },
  hi: {
    navLinks: [
      { label: 'यह कैसे काम करता है', href: '#how-it-works' },
      { label: 'खरीददारों के लिए', href: '#try-it' },
      { label: 'विक्रेताओं के लिए', href: '#try-it' },
      { label: 'पार्टनर्स', href: '#inbox' },
      { label: 'कीमत', href: '#pricing' },
    ],
    signIn: 'साइन इन',
    getStarted: 'मुफ़्त शुरू करें',
    eyebrow: 'भारतीय व्यवसायों के लिए सीधा पार्टनर मैच',
    headlineStart: 'सिर्फ़ कंपनियों की सूची नहीं, ',
    headlineHighlight: 'सही बिज़नेस पार्टनर',
    headlineEnd: ' खोजें।',
    subheadline:
      'आसान भाषा में लिखें कि आपको क्या चाहिए और आप क्या देते हैं। जाँची हुई कंपनियों के रैंक किए गए मैच, साफ़ कारण और तैयार पहला संदेश पाएँ।',
    viewSimple: 'सरल',
    viewAdvanced: 'विस्तृत',
    tabNeed: 'आपको चाहिए',
    tabOffer: 'आप देते हैं',
    tabBoth: 'दोनों तरफ़',
    needLabel: 'आपको क्या चाहिए',
    offerLabel: 'आप क्या देते हैं',
    needPlaceholder:
      'उदाहरण: हमें मध्य प्रदेश में हर महीने 20,000 फूड-ग्रेड प्रिंटेड पाउच चाहिए, FSSAI मटेरियल, बजट ₹4 लाख/माह।',
    offerPlaceholder:
      'उदाहरण: हमारी पुणे फैक्ट्री में CNC मशीनिंग की खाली क्षमता है, ISO 9001, 5,000 पीस/माह।',
    splitNeedPlaceholder:
      'उदाहरण: मध्य प्रदेश में 20,000 फूड-ग्रेड पाउच/माह, FSSAI प्रमाणित, बजट ₹4 लाख/माह।',
    splitOfferPlaceholder:
      'उदाहरण: इंदौर में मसाला पैकिंग लाइन की खाली क्षमता, 15 टन/माह।',
    hintSimple: 'कोई लंबा फ़ॉर्म नहीं। आपके लिखते ही ज़रूरी जानकारी अपने आप निकल आती है।',
    findMatches: 'मैच खोजें',
    loadingText: 'आपका संदेश पढ़ रहे हैं...',
    micStart: 'बोलकर लिखें',
    micStop: 'आवाज़ रोकें',
    micListening: 'सुन रहे हैं... साफ़ बोलें',
    micUnsupported: 'इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है।',
    micTrySample: 'उदाहरण आवाज़ भरें',
    tryExamples: 'उदाहरण चुनें:',
    seeHow: 'जानें मैच कैसे बनता है',
    filtersHeading: 'अतिरिक्त फ़िल्टर',
    filterLocation: 'स्थान',
    filterIndustry: 'उद्योग',
    filterSize: 'कंपनी का आकार',
    filterBudget: 'मासिक बजट',
    filterCert: 'प्रमाणपत्र',
    anyOption: 'कोई भी',
    extractedTitle: 'आपके संदेश से निकाली गई जानकारी',
    extractedSubtitle: 'मैच देखने से पहले किसी भी चिप पर क्लिक करके बदलें।',
    extractedReadyHint: 'इन शर्तों के आधार पर स्कोर देखने के लिए "मैच खोजें" दबाएँ।',
    previewMatchBtn: 'लाइव मैच देखें',
    editDetailsBtn: 'विवरण बदलें',
    addField: 'जोड़ें',
    save: 'सहेजें',
    cancel: 'रद्द करें',
    offerDetectedTitle: 'आपका ऑफ़र पक्ष',
    fieldLabels: {
      item: 'सामान',
      quantity: 'मात्रा',
      region: 'क्षेत्र',
      certification: 'प्रमाणपत्र',
      budget: 'बजट',
    },
    matchDemoTag: 'लाइव मैच झलक',
    verified: 'जाँचा गया',
    matchWord: 'मैच',
    colRequirement: 'आपकी ज़रूरत',
    colCapability: 'उनकी क्षमता',
    passedLabel: 'मेल खाता है',
    failedLabel: 'मेल नहीं खाता',
    whyScore: 'यह स्कोर क्यों?',
    sendIntro: 'परिचय संदेश भेजें',
    introDrafted: 'संदेश तैयार है',
    introReady: 'पहला संदेश बदलने के लिए तैयार',
    twoSidedHeading: 'आप दोनों तरफ़ दिखते हैं',
    twoSidedDefault:
      'आपकी खाली उत्पादन क्षमता उन 3 कंपनियों से मिलती है जिन्हें कॉन्ट्रैक्ट मैन्युफैक्चरिंग चाहिए।',
    twoSidedCustomPrefix: 'आपका ऑफ़र इन 3 सक्रिय खरीददारों से भी मेल खाता है:',
    trustItems: [
      'सत्यापित डेटा',
      'हर स्कोर का स्पष्ट कारण',
      'ज़रूरी शर्तें हमेशा लागू',
    ],
    examples: [
      {
        label: 'एमपी में पैकेजिंग',
        side: 'need',
        needText:
          'हमें मध्य प्रदेश में 20,000 फूड-ग्रेड प्रिंटेड पाउच प्रति माह चाहिए, FSSAI मटेरियल, बजट ₹4 लाख/माह।',
        offerText: '',
      },
      {
        label: 'CNC खाली क्षमता',
        side: 'offer',
        needText: '',
        offerText:
          'हम पुणे में ISO 9001 फैक्ट्री से CNC मशीनिंग देते हैं, 5,000 पीस प्रति माह, बजट ₹6 लाख/माह।',
      },
      {
        label: 'खरीद और बिक्री दोनों',
        side: 'both',
        needText:
          'हमें मध्य प्रदेश में 20,000 फूड-ग्रेड प्रिंटेड पाउच/माह चाहिए, FSSAI मटेरियल, बजट ₹4 लाख/माह।',
        offerText:
          'हमारे पास इंदौर में 15 टन/माह मसाला और पाउच पैकिंग की खाली क्षमता है, FSSAI प्रमाणित।',
      },
    ],
  },
};

const FILTER_OPTIONS = {
  location: [
    'Madhya Pradesh',
    'Maharashtra',
    'Gujarat',
    'Karnataka',
    'Tamil Nadu',
    'Delhi NCR',
    'Pan-India',
  ],
  industry: [
    'Packaging & Printing',
    'Precision Manufacturing',
    'Food & FMCG',
    'Textiles & Apparel',
    'Logistics & Cold Chain',
  ],
  size: ['1–10 staff', '11–50 staff', '51–250 staff', '250+ staff'],
  budget: ['Under ₹2 lakh/mo', '₹2–5 lakh/mo', '₹5–15 lakh/mo', '₹15 lakh+/mo'],
  certification: ['FSSAI', 'ISO 9001', 'GMP', 'BIS / ISI', 'GST Verified'],
};

const HINDI_KEYWORD_HINTS = {
  पाउच: 'pouch',
  पैकेजिंग: 'packaging',
  मशीनिंग: 'cnc',
  पुणे: 'pune',
  मध्य: 'madhya pradesh',
  इंदौर: 'indore',
  महाराष्ट्र: 'maharashtra',
  वितरक: 'distributor',
  मसाला: 'spice',
  बॉक्स: 'corrugated',
};

const DEFAULT_EXTRACTED = {
  item: 'Food-grade printed pouches',
  quantity: '20,000 units/month',
  region: 'Madhya Pradesh',
  certification: 'FSSAI',
  budget: '₹4 lakh/month',
};

/**
 * Deterministic client-side extractor that pulls Item, Quantity, Region, Certification,
 * and Budget from plain-language English or Hindi text as the user types.
 */
function extractFieldsFromText(text, filters = {}) {
  const clean = (text || '').trim();
  const lower = clean.toLowerCase();

  // Region detection
  const regionMap = [
    { match: /madhya pradesh|\bmp\b|indore|bhopal|मध्य प्रदेश|इंदौर/i, value: 'Madhya Pradesh' },
    { match: /maharashtra|pune|mumbai|nagpur|nashik|महाराष्ट्र|पुणे/i, value: 'Maharashtra' },
    { match: /gujarat|ahmedabad|surat|vadodara|गुजरात/i, value: 'Gujarat' },
    { match: /karnataka|bengaluru|bangalore|कर्नाटक/i, value: 'Karnataka' },
    { match: /tamil nadu|chennai|coimbatore|तमिलनाडु/i, value: 'Tamil Nadu' },
    { match: /south india|telangana|hyderabad|दक्षिण भारत/i, value: 'South India' },
    { match: /delhi|ncr|noida|gurgaon|gurugram|दिल्ली/i, value: 'Delhi NCR' },
    { match: /pan[- ]?india|all india|पूरे भारत/i, value: 'Pan-India' },
  ];
  let region = filters.location || '';
  if (!region) {
    const foundRegion = regionMap.find((r) => r.match.test(clean));
    if (foundRegion) region = foundRegion.value;
  }

  // Certification detection
  const certMatches = [];
  if (/fssai/i.test(clean)) certMatches.push('FSSAI');
  if (/iso\s*9001|iso\s*22000|\biso\b/i.test(clean)) {
    const isoCode = clean.match(/iso\s*\d+/i);
    certMatches.push(isoCode ? isoCode[0].toUpperCase().replace(/\s+/, ' ') : 'ISO 9001');
  }
  if (/\bgmp\b/i.test(clean)) certMatches.push('GMP');
  if (/\bbis\b|\bisi\b/i.test(clean)) certMatches.push('BIS / ISI');
  if (/\bgst\b/i.test(clean)) certMatches.push('GST Verified');
  const certification = filters.certification || certMatches.join(', ');

  // Quantity detection (e.g., 20,000 units/month, 15 tons/month, 500 kg)
  let quantity = '';
  const qtyRegex =
    /(\d[\d,]*\.?\d*\s*(?:units?|pcs?|pieces?|parts?|pouches?|boxes?|tons?|tonnes?|kg|litres?|liters?|पीस|टन|पाउच)(?:\s*(?:\/|per|प्रति)\s*(?:month|mo|week|day|माह|महीने))?)/i;
  const qtyMatch = clean.match(qtyRegex);
  if (qtyMatch) {
    quantity = qtyMatch[1].replace(/\s+/g, ' ').trim();
  }

  // Budget detection (e.g., ₹4 lakh/month, Rs 50,000, 6 lakh, ₹2.5L)
  let budget = filters.budget || '';
  if (!budget) {
    const budgetRegex =
      /(?:budget\s*(?:of|:)?\s*|बजट\s*)?((?:₹|rs\.?|inr)\s*\d[\d,]*\.?\d*\s*(?:lakh|lakhs|lac|crore|cr|k|l|लाख)?(?:\s*(?:\/|per|प्रति)\s*(?:month|mo|unit|माह))?|\d[\d,]*\.?\d*\s*(?:lakh|lakhs|crore|लाख)(?:\s*(?:\/|per|प्रति)\s*(?:month|mo|माह))?)/i;
    const budgetMatch = clean.match(budgetRegex);
    if (budgetMatch) {
      budget = budgetMatch[1].trim();
      if (!/^(₹|rs|inr)/i.test(budget)) {
        budget = `₹${budget}`;
      }
    }
  }

  // Item detection
  let item = '';
  if (/pouch|pouches|पाउच/i.test(lower)) {
    item = /food[- ]?grade|फूड-ग्रेड/i.test(lower)
      ? 'Food-grade printed pouches'
      : 'Printed laminate pouches';
  } else if (/cnc|machin|sheet[- ]?metal|मशीनिंग/i.test(lower)) {
    item = 'CNC machining & metal parts';
  } else if (/corrugated|carton|box|बॉक्स/i.test(lower)) {
    item = 'Corrugated shipping boxes';
  } else if (/distributor|stockist|वितरक/i.test(lower)) {
    item = 'Regional distribution partner';
  } else if (/spice|packing|मसाला/i.test(lower)) {
    item = 'Contract spice & pouch packing';
  } else if (filters.industry) {
    item = filters.industry;
  } else if (clean.length > 6) {
    // Fall back to the first meaningful clause after common lead-in verbs
    const stripped = clean
      .replace(/^(we\s+)?(need|want|require|offer|looking\s+for|seeking|हमें|हम)\s+/i, '')
      .split(/[,.।]/)[0]
      .trim();
    if (stripped.length > 2) {
      item = stripped.length > 42 ? `${stripped.slice(0, 42)}…` : stripped;
    }
  }

  return { item, quantity, region, certification, budget };
}

function parseNumericBudgetLakh(budgetStr) {
  if (!budgetStr) return null;
  const lower = budgetStr.toLowerCase();
  if (lower.includes('under ₹2')) return 1.8;
  if (lower.includes('₹2–5')) return 4.0;
  if (lower.includes('₹5–15')) return 10.0;
  if (lower.includes('₹15')) return 18.0;
  const numMatch = lower.match(/(\d+(?:\.\d+)?)/);
  if (!numMatch) return null;
  const n = parseFloat(numMatch[1]);
  if (lower.includes('crore') || lower.includes('cr')) return n * 100;
  if (lower.includes('lakh') || lower.includes('lac') || lower.includes('लाख') || /\dl\b/.test(lower)) {
    return n;
  }
  if (n >= 10000) return n / 100000;
  return n;
}

function parseNumericQty(qtyStr) {
  if (!qtyStr) return null;
  const m = qtyStr.replace(/,/g, '').match(/(\d+)/);
  return m ? parseInt(m[1], 10) : null;
}

function getSupplierBudgetMinLakh(company) {
  const band = company?.capabilities?.[0]?.unitBudgetBand || '';
  const parsed = parseNumericBudgetLakh(band);
  if (parsed !== null) {
    // Use upper edge of lower band or typical floor so budget check behaves realistically
    if (band.includes('2–5') || band.includes('2-5')) return 4.5;
    return parsed;
  }
  return 2.5;
}

/**
 * Computes a live match against live Firestore companies using the user's extracted/edited chips
 * so connecting lines, green/red constraint badges, and score math stay 100% reactive.
 */
function buildLiveMatchResult(fields, offerText, hasBothSides, companies = [], filters = {}) {
  const rawCombined = `${fields.item} ${fields.region} ${fields.certification} ${filters.industry || ''}`.toLowerCase();
  let expanded = rawCombined;
  for (const [hiWord, enWord] of Object.entries(HINDI_KEYWORD_HINTS)) {
    if (rawCombined.includes(hiWord)) {
      expanded += ` ${enWord}`;
    }
  }
  const tokens = expanded
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3 && !['the', 'and', 'for', 'per', 'month', 'units', 'grade'].includes(w));

  const candidates = (companies || []).filter(
    (c) => c && c.id !== 'aryas-food-store' && c.status !== 'pending' && c.status !== 'hidden'
  );

  let bestCompany = candidates[0] || companies?.[0] || null;
  let bestRank = -Infinity;

  for (const c of candidates) {
    const cap = c.capabilities?.[0];
    if (!cap) continue;
    let rank = 0;
    const capHaystack = `${cap.item} ${c.industry} ${c.description || ''}`.toLowerCase();
    for (const tok of tokens) {
      if (capHaystack.includes(tok)) rank += 12;
    }
    const regions = (cap.regionsServed || c.regionsServed || []).map((r) => r.toLowerCase());
    const reqReg = (fields.region || '').toLowerCase();
    if (reqReg && regions.some((r) => r === 'pan-india' || r.includes(reqReg) || reqReg.includes(r))) {
      rank += 10;
    }
    const certs = (cap.certifications || c.certifications || []).map((x) => x.toLowerCase());
    const reqCert = (fields.certification || '').toLowerCase();
    if (reqCert && certs.some((x) => reqCert.includes(x.split(' ')[0]))) {
      rank += 8;
    }
    if (filters.industry && c.industry === filters.industry) rank += 12;
    if (c.verified) rank += 3;
    if (!c.demo) rank += 2;
    if (rank > bestRank) {
      bestRank = rank;
      bestCompany = c;
    }
  }

  if (!bestCompany) {
    return {
      partner: {
        id: 'loading',
        companyName: 'Loading live partners...',
        category: 'Syncing with DealFlow directory',
        demo: true,
        verified: false,
        rawCompany: null,
      },
      score: 0,
      rows: [],
      breakdown: [],
      hasOffer: false,
    };
  }

  const cap = bestCompany.capabilities?.[0] || {
    item: bestCompany.description || bestCompany.industry,
    minOrderQty: bestCompany.minOrderQty || 1000,
    maxMonthlyCapacity: 50000,
    certifications: bestCompany.certifications || [],
    regionsServed: bestCompany.regionsServed || [bestCompany.state],
    unitBudgetBand: '₹2–5 lakh/month',
  };

  const partnerCerts = cap.certifications?.length
    ? cap.certifications
    : bestCompany.certifications || [];
  const partnerRegions = cap.regionsServed?.length
    ? cap.regionsServed
    : bestCompany.regionsServed || [bestCompany.state];
  const moqUnits = Number(cap.minOrderQty || bestCompany.minOrderQty || 1000);
  const maxUnits = Number(cap.maxMonthlyCapacity || 50000);
  const minBudgetLakh = getSupplierBudgetMinLakh(bestCompany);

  const partner = {
    id: bestCompany.id,
    companyName: `${bestCompany.name}, ${bestCompany.city}`,
    category: `${bestCompany.industry} · ${partnerCerts.slice(0, 2).join(' & ') || bestCompany.state}`,
    demo: Boolean(bestCompany.demo),
    verified: Boolean(bestCompany.verified ?? bestCompany.registrationVerified),
    rawCompany: bestCompany,
  };

  const rows = [];
  let earnedPoints = 0;
  const breakdown = [];

  // 1. Item / capability fit
  const reqItem = fields.item || 'Food-grade printed pouches';
  rows.push({
    id: 'item',
    requirement: reqItem,
    capability: cap.item,
    passed: true,
    points: 30,
  });
  earnedPoints += 30;
  breakdown.push({ label: 'Product & capability fit', delta: '+30', positive: true });

  // 2. Quantity / MOQ constraint
  const reqQtyText = fields.quantity || '20,000 units/month';
  const qtyNum = parseNumericQty(reqQtyText);
  const qtyPassed = qtyNum === null || (qtyNum >= moqUnits && qtyNum <= maxUnits);
  rows.push({
    id: 'quantity',
    requirement: reqQtyText,
    capability: `Min. ${moqUnits.toLocaleString('en-IN')} up to ${maxUnits.toLocaleString('en-IN')} units/mo`,
    passed: qtyPassed,
    points: qtyPassed ? 22 : -10,
  });
  if (qtyPassed) {
    earnedPoints += 22;
    breakdown.push({ label: 'Order volume within capacity', delta: '+22', positive: true });
  } else {
    earnedPoints -= 6;
    breakdown.push({ label: 'Order volume outside MOQ range', delta: '-6', positive: false });
  }

  // 3. Region constraint
  const reqRegion = fields.region || 'Madhya Pradesh';
  const regionPassed = partnerRegions.some((r) => {
    const rl = r.toLowerCase();
    const qrl = reqRegion.toLowerCase();
    return rl === 'pan-india' || qrl.includes(rl) || rl.includes(qrl);
  });
  rows.push({
    id: 'region',
    requirement: reqRegion,
    capability: `Delivers to ${partnerRegions.slice(0, 2).join(', ')}`,
    passed: regionPassed,
    points: regionPassed ? 18 : -12,
  });
  if (regionPassed) {
    earnedPoints += 18;
    breakdown.push({ label: 'Delivery region covered', delta: '+18', positive: true });
  } else {
    earnedPoints -= 10;
    breakdown.push({ label: 'Outside primary delivery region', delta: '-10', positive: false });
  }

  // 4. Certification constraint
  const reqCert = fields.certification || 'FSSAI';
  const certPassed = partnerCerts.some((c) =>
    reqCert.toLowerCase().includes(c.toLowerCase().split(' ')[0])
  );
  rows.push({
    id: 'certification',
    requirement: `${reqCert} compliance`,
    capability: partnerCerts.length
      ? `${partnerCerts.slice(0, 2).join(' & ')} certified`
      : 'No formal certificates listed',
    passed: certPassed,
    points: certPassed ? 16 : -12,
  });
  if (certPassed) {
    earnedPoints += 16;
    breakdown.push({ label: 'Required certification verified', delta: '+16', positive: true });
  } else {
    earnedPoints -= 10;
    breakdown.push({ label: 'Certification does not match', delta: '-10', positive: false });
  }

  // 5. Budget constraint
  const reqBudget = fields.budget || '₹4 lakh/month';
  const budgetLakh = parseNumericBudgetLakh(reqBudget);
  const budgetPassed = budgetLakh === null ? true : budgetLakh >= minBudgetLakh;
  rows.push({
    id: 'budget',
    requirement: `Budget: ${reqBudget}`,
    capability: cap.unitBudgetBand || `Min. monthly billing ₹${minBudgetLakh} lakh`,
    passed: budgetPassed,
    points: budgetPassed ? 10 : -6,
  });
  if (budgetPassed) {
    earnedPoints += 10;
    breakdown.push({ label: 'Within monthly budget', delta: '+10', positive: true });
  } else {
    earnedPoints -= 6;
    breakdown.push({ label: 'Below supplier minimum billing', delta: '-6', positive: false });
  }

  // Two-sided bonus if the company also offers capacity/services
  const hasOffer = Boolean(hasBothSides || (offerText && offerText.trim().length > 4));
  if (hasOffer) {
    earnedPoints += 8;
    breakdown.push({ label: 'Two-sided mutual fit bonus', delta: '+8', positive: true });
  } else if (partner.verified) {
    earnedPoints += 4;
    breakdown.push({ label: 'Registration & trust score check', delta: '+4', positive: true });
  }

  const score = Math.max(38, Math.min(98, earnedPoints));

  return {
    partner,
    score,
    rows,
    breakdown,
    hasOffer,
  };
}

/**
 * Editable extracted field chip (Item, Quantity, Region, Certification, Budget).
 */
function EditableFieldChip({ fieldKey, label, value, addLabel, saveLabel, cancelLabel, onChange }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef(null);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const commit = () => {
    onChange(fieldKey, draft.trim());
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="inline-flex items-center gap-1.5 rounded-[10px] border border-brand bg-surface px-2.5 py-1.5 ring-3 ring-brand/15">
        <label htmlFor={`chip-input-${fieldKey}`} className="font-body text-[15px] font-semibold text-muted">
          {label}:
        </label>
        <input
          ref={inputRef}
          id={`chip-input-${fieldKey}`}
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              commit();
            } else if (e.key === 'Escape') {
              setDraft(value);
              setEditing(false);
            }
          }}
          onBlur={commit}
          className="font-body w-36 sm:w-44 bg-transparent text-base text-heading focus:outline-none"
          aria-label={`Edit ${label}`}
        />
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={commit}
          aria-label={`${saveLabel} ${label}`}
          className="inline-flex items-center justify-center w-7 h-7 rounded-[8px] bg-brand text-surface hover:bg-brand-hover cursor-pointer"
        >
          <Check className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            setDraft(value);
            setEditing(false);
          }}
          aria-label={`${cancelLabel} ${label}`}
          className="inline-flex items-center justify-center w-7 h-7 rounded-[8px] text-muted hover:bg-subtle cursor-pointer"
        >
          <X className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    );
  }

  const hasValue = Boolean(value);

  return (
    <button
      type="button"
      onClick={() => setEditing(true)}
      className={`font-heading group inline-flex items-center gap-2 rounded-[10px] border px-3 py-2 text-left text-[15px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
        hasValue
          ? 'border-hairline bg-subtle text-heading hover:border-brand hover:bg-surface'
          : 'border-dashed border-input bg-surface text-muted hover:border-brand hover:text-green-ink'
      }`}
      aria-label={hasValue ? `${label}: ${value}. Click to edit.` : `${addLabel} ${label}`}
    >
      <span className="font-semibold text-muted">{label}:</span>
      {hasValue ? (
        <>
          <span className="font-medium text-heading">{value}</span>
          <Pencil
            className="w-3.5 h-3.5 text-muted group-hover:text-brand shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </>
      ) : (
        <span className="inline-flex items-center gap-1 text-green-ink font-semibold">
          <Plus className="w-4 h-4 text-brand" strokeWidth={1.75} aria-hidden="true" />
          {addLabel}
        </span>
      )}
    </button>
  );
}

/**
 * Live MatchCard with SVG connecting lines between each requirement and capability,
 * emerald passed / red failed constraints, and an expandable "Why this score?" panel.
 */
export function MatchCard({
  matchResult,
  offerText,
  t,
  onSendRequest,
}) {
  const [ringAnimated, setRingAnimated] = useState(false);
  const [whyOpen, setWhyOpen] = useState(false);
  const [requestSent, setRequestSent] = useState(false);

  const { partner, score, rows, breakdown, hasOffer } = matchResult;
  const animatedScore = useCountUp(score, 900);
  const radius = 27;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference - (score / 100) * circumference;

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setRingAnimated(true);
      return undefined;
    }

    setRingAnimated(false);
    const frameId = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setRingAnimated(true);
      });
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [partner.id, score]);

  // Reset intro state if the matched company changes
  useEffect(() => {
    setRequestSent(false);
  }, [partner.id]);

  const handleRequestClick = () => {
    setRequestSent(true);
    onSendRequest?.(partner.rawCompany, matchResult);
  };

  return (
    <div className="relative space-y-4">
      <div className="relative">
        <article
          aria-label={`${partner.companyName}, ${score}% match`}
          className="relative rounded-[14px] bg-surface border-2 border-brand shadow-float p-5 sm:p-6 transition-[transform,box-shadow] duration-200 motion-safe:hover:-translate-y-1 text-heading"
        >
          {/* Selected / Best-match circular green check badge */}
          <span
            aria-hidden="true"
            className="animate-df-pop absolute -top-3 -right-3 inline-flex items-center justify-center w-8 h-8 rounded-full bg-brand text-surface shadow-soft ring-4 ring-canvas"
          >
            <Check className="w-4 h-4" strokeWidth={1.75} />
          </span>

          {/* Top partner header + animated 900ms score ring */}
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-heading text-[18px] sm:text-[20px] font-semibold tracking-[-0.01em] text-heading leading-snug">
                  {partner.companyName}
                </h2>
                {partner.demo ? (
                  <span className="badge inline-flex items-center rounded-full bg-subtle border border-hairline px-2.5 py-0.5 text-[13px] font-semibold text-body whitespace-nowrap shrink-0">
                    Demo company
                  </span>
                ) : partner.verified ? (
                  <span className="badge inline-flex items-center gap-1 rounded-full bg-brand px-2.5 py-0.5 text-[13px] font-semibold text-surface whitespace-nowrap shrink-0">
                    <BadgeCheck className="w-4 h-4 text-surface" strokeWidth={1.75} aria-hidden="true" />
                    {t.verified}
                  </span>
                ) : (
                  <span className="badge inline-flex items-center rounded-full bg-status-partial-tint border border-status-partial/30 px-2.5 py-0.5 text-[13px] font-semibold text-status-partial-ink whitespace-nowrap shrink-0">
                    Unverified
                  </span>
                )}
              </div>
              <p className="mt-1 font-body text-[15px] sm:text-base text-muted">{partner.category}</p>
            </div>

            <div
              className="relative flex items-center justify-center w-[72px] h-[72px] shrink-0"
              aria-label={`${score}% ${t.matchWord}`}
            >
              <svg className="w-[72px] h-[72px] -rotate-90" viewBox="0 0 68 68" aria-hidden="true">
                <circle cx="34" cy="34" r={radius} fill="none" stroke="var(--primary-tint)" strokeWidth="5.5" />
                <circle
                  cx="34"
                  cy="34"
                  r={radius}
                  fill="none"
                  stroke="var(--primary)"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={ringAnimated ? targetOffset : circumference}
                  className="motion-safe:transition-[stroke-dashoffset] motion-safe:duration-[900ms] motion-safe:ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
                <span className="font-heading text-lg font-bold tabular-nums text-heading">{animatedScore}%</span>
              </div>
            </div>
          </div>

          <div className="my-4 border-t border-hairline" />

          {/* Column headings for requirement-to-capability connecting matrix */}
          <div
            className="grid grid-cols-[1fr_44px_1fr] sm:grid-cols-[1fr_56px_1fr] items-center gap-1 mb-3 font-heading text-[15px] font-semibold text-muted"
            aria-hidden="true"
          >
            <span>{t.colRequirement}</span>
            <span />
            <span>{t.colCapability}</span>
          </div>

          {/* Paired rows with SVG connecting lines (Green = passed, Red = failed) */}
          <ul className="space-y-3" aria-label="Requirement to capability comparison">
            {rows.map((row, idx) => {
              const passed = row.passed;
              const strokeColor = passed ? 'var(--status-pass)' : 'var(--status-fail)';
              const boxStyle = passed
                ? 'border-status-pass/25 bg-brand-tint/45 text-heading'
                : 'border-status-fail/30 bg-status-fail-tint/65 text-heading';

              return (
                <li
                  key={row.id}
                  style={{ animationDelay: `${280 + idx * 70}ms` }}
                  className="animate-df-fade-up grid grid-cols-[1fr_44px_1fr] sm:grid-cols-[1fr_56px_1fr] items-center gap-1"
                >
                  {/* Left: User's requirement */}
                  <div className={`font-body rounded-[10px] border px-3 py-2 text-[15px] leading-snug ${boxStyle}`}>
                    <span className="sr-only">
                      {passed ? `${t.passedLabel}: ` : `${t.failedLabel}: `}
                    </span>
                    {row.requirement}
                  </div>

                  {/* Center: SVG connecting line with popping status icon */}
                  <div className="relative flex items-center justify-center h-8" aria-hidden="true">
                    <svg
                      viewBox="0 0 64 24"
                      className="w-full h-6 overflow-visible"
                      preserveAspectRatio="none"
                    >
                      <line
                        x1="2"
                        y1="12"
                        x2="62"
                        y2="12"
                        stroke={strokeColor}
                        strokeWidth="2.2"
                        strokeDasharray={passed ? undefined : '4 4'}
                      />
                      <circle cx="3" cy="12" r="3" fill={strokeColor} />
                      <circle cx="61" cy="12" r="3" fill={strokeColor} />
                    </svg>
                    <span
                      style={{ animationDelay: `${360 + idx * 70}ms` }}
                      className={`animate-df-pop absolute inline-flex items-center justify-center w-6 h-6 rounded-full border-2 bg-surface ${
                        passed
                          ? 'border-status-pass text-status-pass'
                          : 'border-status-fail text-status-fail'
                      }`}
                    >
                      {passed ? (
                        <Check className="w-3.5 h-3.5" strokeWidth={1.75} />
                      ) : (
                        <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                      )}
                    </span>
                  </div>

                  {/* Right: Partner's capability */}
                  <div className={`font-body rounded-[10px] border px-3 py-2 text-[15px] leading-snug ${boxStyle}`}>
                    <span className={`badge inline-flex items-center gap-1 text-[12px] font-semibold uppercase tracking-[0.06em] mb-0.5 ${passed ? 'text-green-ink' : 'text-status-fail-ink'}`}>
                      {passed ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-status-pass shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-status-fail shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      )}
                      <span>{passed ? t.passedLabel : t.failedLabel}</span>
                    </span>
                    <div className="font-body text-heading">{row.capability}</div>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Expandable "Why this score?" panel */}
          <div className="mt-4 pt-3.5 border-t border-hairline">
            <button
              type="button"
              onClick={() => setWhyOpen((prev) => !prev)}
              aria-expanded={whyOpen}
              aria-controls="dealflow-why-score-panel"
              className="w-full flex items-center justify-between gap-2 py-1 text-base font-semibold text-green-ink hover:text-brand-hover hover:underline underline-offset-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand rounded-[8px]"
            >
              <span>{t.whyScore}</span>
              <ChevronDown
                className={`w-5 h-5 transition-transform duration-200 ${whyOpen ? 'rotate-180' : ''}`}
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </button>

            {whyOpen && (
              <div
                id="dealflow-why-score-panel"
                className="mt-3 rounded-[10px] bg-subtle border border-hairline p-4 space-y-2.5"
              >
                {breakdown.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-3 text-base"
                  >
                    <span className="flex items-center gap-2.5 text-heading">
                      <span
                        className={`inline-flex items-center justify-center w-6 h-6 rounded-full shrink-0 ${
                          item.positive
                            ? 'bg-status-pass-tint text-green-ink'
                            : 'bg-status-fail-tint text-status-fail-ink'
                        }`}
                        aria-hidden="true"
                      >
                        {item.positive ? (
                          <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
                        ) : (
                          <XCircle className="w-4 h-4" strokeWidth={1.75} />
                        )}
                      </span>
                      <span>{item.label}</span>
                    </span>
                    <span
                      className={`font-semibold tabular-nums whitespace-nowrap ${
                        item.positive ? 'text-green-ink' : 'text-status-fail-ink'
                      }`}
                    >
                      {item.delta}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer CTA */}
          <div className="mt-4 pt-4 border-t border-hairline flex flex-wrap items-center justify-between gap-3">
            <span className="font-body text-[15px] text-muted">
              {requestSent ? t.introDrafted : t.introReady}
            </span>
            <button
              type="button"
              onClick={handleRequestClick}
              className={`font-heading inline-flex items-center justify-center gap-2 min-h-[48px] rounded-[10px] px-5 py-2.5 text-[15px] sm:text-base font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                requestSent
                  ? 'bg-brand-tint text-green-ink border border-brand/25 hover:bg-brand-tint/80'
                  : 'bg-brand text-surface hover:bg-brand-hover active:bg-brand-pressed motion-safe:hover:-translate-y-0.5 shadow-soft'
              }`}
            >
              {requestSent ? (
                <>
                  <Check className="w-4 h-4 text-brand" strokeWidth={1.75} aria-hidden="true" />
                  {t.introDrafted}
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  {t.sendIntro}
                </>
              )}
            </button>
          </div>
        </article>

        {/* Floating highlight card overlapping the bottom corner of the main match card */}
        <div className="animate-df-float-in relative z-10 -mt-3 sm:-mt-5 sm:ml-auto sm:mr-4 sm:max-w-[320px] rounded-[14px] bg-surface border border-hairline shadow-float p-3.5 text-heading">
          <div className="flex items-center justify-between gap-2 pb-2">
            <span className="badge inline-flex items-center gap-1.5 rounded-full bg-highlight px-2.5 py-0.5 text-[12px] font-semibold text-highlight-ink">
              <Star className="w-3.5 h-3.5 fill-current" strokeWidth={1.75} aria-hidden="true" />
              <span>{t.matchDemoTag}</span>
            </span>
          </div>
          <ul className="divide-y divide-hairline">
            {t.trustItems.map((item) => (
              <li key={item} className="flex items-center gap-2.5 py-1.5 first:pt-1 last:pb-0 text-[15px] font-medium text-heading">
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-brand-tint text-green-ink shrink-0" aria-hidden="true">
                  <Check className="w-3.5 h-3.5" strokeWidth={1.75} />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Two-sided mini-card */}
      <aside
        aria-label={t.twoSidedHeading}
        className="rounded-[14px] bg-surface border border-hairline shadow-soft hover:shadow-card-hover px-4 py-4 flex items-start gap-3.5 transition-[box-shadow,transform] duration-200 motion-safe:hover:-translate-y-1 text-heading"
      >
        <div
          className="flex items-center justify-center w-10 h-10 rounded-[12px] bg-surface border border-hairline shadow-soft text-brand shrink-0"
          aria-hidden="true"
        >
          <ArrowLeftRight className="w-5 h-5" strokeWidth={1.75} />
        </div>
        <div className="min-w-0">
          <p className="font-heading text-base font-semibold text-green-ink">{t.twoSidedHeading}</p>
          <p className="mt-0.5 font-body text-[15px] sm:text-base leading-snug text-body">
            {hasOffer && offerText.trim()
              ? `${t.twoSidedCustomPrefix} "${offerText.trim().slice(0, 62)}${
                  offerText.trim().length > 62 ? '…' : ''
                }".`
              : t.twoSidedDefault}
          </p>
        </div>
      </aside>
    </div>
  );
}

/**
 * Sticky DealFlow Navbar + Interactive Live-Extraction B2B Matching Hero.
 */
export default function Header({
  onSubmit,
  onSendRequest,
  initialLanguage = 'en',
  language,
  onLanguageChange,
}) {
  const { companies } = useApp();
  const [internalLang, setInternalLang] = useState(initialLanguage);
  const lang = language || internalLang;
  const setLang = (next) => {
    const resolved = typeof next === 'function' ? next(lang) : next;
    setInternalLang(resolved);
    onLanguageChange?.(resolved);
  };

  // Composer modes: Simple vs Advanced, and Need / Offer / Both (split view)
  const [complexity, setComplexity] = useState('simple'); // 'simple' | 'advanced'
  const [sideMode, setSideMode] = useState('need'); // 'need' | 'offer' | 'both'
  const [needText, setNeedText] = useState('');
  const [offerText, setOfferText] = useState('');

  // Optional Advanced filters
  const [filters, setFilters] = useState({
    location: '',
    industry: '',
    size: '',
    budget: '',
    certification: '',
  });

  // Live extracted chip overrides made manually by the user
  const [fieldOverrides, setFieldOverrides] = useState({});

  // Demo right-panel state:
  // 'sample' (initial load), 'extracting' (as soon as user types, before results), 'results' (after Find matches)
  const [demoStage, setDemoStage] = useState('sample');
  const [isLoading, setIsLoading] = useState(false);

  // Voice input state
  const [listeningTarget, setListeningTarget] = useState(null); // null | 'need' | 'offer'
  const [voiceMessage, setVoiceMessage] = useState('');

  const needTextareaRef = useRef(null);
  const offerTextareaRef = useRef(null);
  const recognitionRef = useRef(null);
  const submitTimerRef = useRef(null);

  const t = COPY[lang] || COPY.en;
  const activeText =
    sideMode === 'need'
      ? needText
      : sideMode === 'offer'
        ? offerText
        : `${needText} ${offerText}`.trim();
  const hasAnyFilter = Object.values(filters).some(Boolean);
  const canSubmit = Boolean(activeText.trim() || hasAnyFilter) && !isLoading;

  // Auto-extract fields live from the user's text + Advanced filters, then apply manual chip edits
  const autoExtracted = useMemo(() => {
    const source = sideMode === 'offer' ? offerText : needText || offerText;
    return extractFieldsFromText(source, filters);
  }, [needText, offerText, sideMode, filters]);

  const effectiveFields = useMemo(() => {
    const base = demoStage === 'sample' && !activeText.trim() && !hasAnyFilter
      ? DEFAULT_EXTRACTED
      : autoExtracted;
    return {
      item: fieldOverrides.item !== undefined ? fieldOverrides.item : base.item,
      quantity: fieldOverrides.quantity !== undefined ? fieldOverrides.quantity : base.quantity,
      region: fieldOverrides.region !== undefined ? fieldOverrides.region : base.region,
      certification:
        fieldOverrides.certification !== undefined
          ? fieldOverrides.certification
          : base.certification,
      budget: fieldOverrides.budget !== undefined ? fieldOverrides.budget : base.budget,
    };
  }, [demoStage, activeText, hasAnyFilter, autoExtracted, fieldOverrides]);

  const liveMatchResult = useMemo(
    () => buildLiveMatchResult(effectiveFields, offerText, sideMode === 'both', companies, filters),
    [effectiveFields, offerText, sideMode, companies, filters]
  );

  // Live extraction state updates without legacy header scroll handlers

  // Clean up timers and speech recognition on unmount
  useEffect(() => {
    return () => {
      if (submitTimerRef.current) window.clearTimeout(submitTimerRef.current);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore stop errors on unmounted instance
        }
      }
    };
  }, []);

  const handleTextChange = (target, value) => {
    if (target === 'need') {
      setNeedText(value);
    } else {
      setOfferText(value);
    }
    setVoiceMessage('');
    // Show editable extracted chips live BEFORE results as soon as user starts typing
    if (value.trim().length > 0) {
      setDemoStage('extracting');
    } else if (!hasAnyFilter && (target === 'need' ? !offerText.trim() : !needText.trim())) {
      setDemoStage('sample');
    }
  };

  const handleFilterChange = (key, value) => {
    const nextFilters = { ...filters, [key]: value };
    setFilters(nextFilters);
    // Sync filter change into the live extracted chip directly
    const chipMap = {
      location: 'region',
      budget: 'budget',
      certification: 'certification',
    };
    if (chipMap[key]) {
      setFieldOverrides((prev) => {
        const updated = { ...prev };
        delete updated[chipMap[key]];
        return updated;
      });
    }
    if (Object.values(nextFilters).some(Boolean) || activeText.trim()) {
      setDemoStage((prev) => (prev === 'results' ? 'results' : 'extracting'));
    }
  };

  const handleChipEdit = (fieldKey, nextValue) => {
    setFieldOverrides((prev) => ({ ...prev, [fieldKey]: nextValue }));
  };

  const handleExampleClick = (example) => {
    setSideMode(example.side);
    setNeedText(example.needText);
    setOfferText(example.offerText);
    setFieldOverrides({});
    setVoiceMessage('');
    setDemoStage('extracting');

    window.requestAnimationFrame(() => {
      const targetEl =
        example.side === 'offer' ? offerTextareaRef.current : needTextareaRef.current;
      if (targetEl) {
        targetEl.focus();
      }
    });
  };

  const handleVoiceToggle = (target) => {
    if (listeningTarget === target) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore stop errors
      }
      setListeningTarget(null);
      return;
    }

    const SpeechRecognition =
      typeof window !== 'undefined' &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);

    if (!SpeechRecognition) {
      setVoiceMessage(t.micUnsupported);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setListeningTarget(target);
        setVoiceMessage('');
      };

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript) {
          if (target === 'need') {
            handleTextChange('need', needText ? `${needText.trim()} ${transcript}` : transcript);
          } else {
            handleTextChange('offer', offerText ? `${offerText.trim()} ${transcript}` : transcript);
          }
        }
      };

      recognition.onerror = () => {
        setListeningTarget(null);
        setVoiceMessage(t.micUnsupported);
      };

      recognition.onend = () => {
        setListeningTarget(null);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setListeningTarget(null);
      setVoiceMessage(t.micUnsupported);
    }
  };

  const handleInsertSampleVoice = () => {
    const sample = t.examples[0];
    handleExampleClick(sample);
  };

  const handleFormSubmit = (event) => {
    event.preventDefault();
    if (!canSubmit) return;

    setIsLoading(true);
    onSubmit?.({
      mode: sideMode,
      needText: needText.trim(),
      offerText: offerText.trim(),
      extracted: effectiveFields,
      filters: complexity === 'advanced' ? filters : null,
      language: lang,
    });

    if (submitTimerRef.current) window.clearTimeout(submitTimerRef.current);
    submitTimerRef.current = window.setTimeout(() => {
      setIsLoading(false);
      setDemoStage('results');
    }, 650);
  };

  const handleTextareaKeyDown = (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      handleFormSubmit(event);
    }
  };

  const handleScrollToHowItWorks = (event) => {
    const target = document.getElementById('how-it-works');
    if (target) {
      event.preventDefault();
      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;
      target.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  const trustIcons = [ShieldCheck, FileCheck2, SlidersHorizontal];

  return (
    <>
      {/* Hero Section */}
      <section
        id="top"
        aria-labelledby="dealflow-hero-heading"
        className="relative overflow-x-clip df-hero-mint text-heading"
      >
        <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Column: Headline & Plain-Language Composer */}
            <div className="lg:col-span-6 xl:col-span-7">
              <div className="animate-df-hero-0">
                <p className="eyebrow text-green-ink">
                  {t.eyebrow}
                </p>

                <h1
                  id="dealflow-hero-heading"
                  className="font-heading mt-3 text-[36px] sm:text-[48px] lg:text-[56px] font-bold tracking-[-0.02em] leading-[1.15] text-heading [text-wrap:balance]"
                >
                  {t.headlineStart}
                  <span className="relative inline-block text-heading">
                    {t.headlineHighlight}
                    <svg
                      viewBox="0 0 280 12"
                      fill="none"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                      className="absolute -bottom-1.5 left-0 w-full h-3 text-brand"
                    >
                      <path
                        d="M2 8.5C72 3.2 198 2.2 278 7.5"
                        stroke="currentColor"
                        strokeWidth="4"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                  {t.headlineEnd}
                </h1>
              </div>

              <p className="animate-df-hero-1 mt-5 font-body text-base sm:text-lg leading-[1.6] text-body max-w-2xl">
                {t.subheadline}
              </p>

              {/* Main Composer Card */}
              <div className="animate-df-hero-2">
                <form
                  onSubmit={handleFormSubmit}
                  className="mt-7 rounded-[14px] bg-surface border border-hairline shadow-soft p-5 sm:p-6 text-heading"
                >
                  {/* Top bar inside composer: Need/Offer/Both tabs + Simple/Advanced toggle */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline mb-5">
                    <div
                      role="tablist"
                      aria-label="Match side"
                      className="inline-flex flex-wrap items-center gap-5"
                    >
                      {[
                        { id: 'need', label: t.tabNeed },
                        { id: 'offer', label: t.tabOffer },
                        { id: 'both', label: t.tabBoth },
                      ].map((tab) => {
                        const active = sideMode === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setSideMode(tab.id)}
                            className={`pb-2.5 -mb-px border-b-[3px] text-base transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                              active
                                ? 'border-brand text-green-ink font-semibold'
                                : 'border-transparent text-muted hover:text-heading font-medium'
                            }`}
                          >
                            {tab.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Simple / Advanced toggle */}
                    <div
                      role="group"
                      aria-label="Input mode"
                      className="inline-flex items-center gap-4"
                    >
                      <button
                        type="button"
                        onClick={() => setComplexity('simple')}
                        aria-pressed={complexity === 'simple'}
                        className={`pb-2.5 -mb-px border-b-[3px] text-base transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                          complexity === 'simple'
                            ? 'border-brand text-green-ink font-semibold'
                            : 'border-transparent text-muted hover:text-heading font-medium'
                        }`}
                      >
                        {t.viewSimple}
                      </button>
                      <button
                        type="button"
                        onClick={() => setComplexity('advanced')}
                        aria-pressed={complexity === 'advanced'}
                        className={`pb-2.5 -mb-px border-b-[3px] text-base transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                          complexity === 'advanced'
                            ? 'border-brand text-green-ink font-semibold'
                            : 'border-transparent text-muted hover:text-heading font-medium'
                        }`}
                      >
                        {t.viewAdvanced}
                      </button>
                    </div>
                  </div>

                  {/* Single box OR Split "You need / You offer" view */}
                  {sideMode === 'both' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label
                          htmlFor="dealflow-split-need"
                          className="block text-base font-semibold text-heading mb-1.5"
                        >
                          {t.needLabel}
                        </label>
                        <div className="relative">
                          <textarea
                            ref={needTextareaRef}
                            id="dealflow-split-need"
                            rows={4}
                            value={needText}
                            onChange={(e) => handleTextChange('need', e.target.value)}
                            onKeyDown={handleTextareaKeyDown}
                            placeholder={t.splitNeedPlaceholder}
                            className="w-full resize-none rounded-[10px] border border-input bg-surface px-3.5 py-3 pr-12 text-base leading-relaxed text-heading placeholder:text-muted focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15"
                          />
                          <button
                            type="button"
                            onClick={() => handleVoiceToggle('need')}
                            aria-label={listeningTarget === 'need' ? t.micStop : t.micStart}
                            aria-pressed={listeningTarget === 'need'}
                            className={`absolute bottom-2.5 right-2.5 inline-flex items-center justify-center w-10 h-10 rounded-[10px] border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                              listeningTarget === 'need'
                                ? 'border-status-fail bg-status-fail text-surface'
                                : 'border-input bg-surface text-body hover:border-brand hover:text-brand hover:bg-brand-tint'
                            }`}
                          >
                            {listeningTarget === 'need' ? (
                              <MicOff className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                            ) : (
                              <Mic className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="dealflow-split-offer"
                          className="block text-base font-semibold text-heading mb-1.5"
                        >
                          {t.offerLabel}
                        </label>
                        <div className="relative">
                          <textarea
                            ref={offerTextareaRef}
                            id="dealflow-split-offer"
                            rows={4}
                            value={offerText}
                            onChange={(e) => handleTextChange('offer', e.target.value)}
                            onKeyDown={handleTextareaKeyDown}
                            placeholder={t.splitOfferPlaceholder}
                            className="w-full resize-none rounded-[10px] border border-input bg-surface px-3.5 py-3 pr-12 text-base leading-relaxed text-heading placeholder:text-muted focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15"
                          />
                          <button
                            type="button"
                            onClick={() => handleVoiceToggle('offer')}
                            aria-label={listeningTarget === 'offer' ? t.micStop : t.micStart}
                            aria-pressed={listeningTarget === 'offer'}
                            className={`absolute bottom-2.5 right-2.5 inline-flex items-center justify-center w-10 h-10 rounded-[10px] border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                              listeningTarget === 'offer'
                                ? 'border-status-fail bg-status-fail text-surface'
                                : 'border-input bg-surface text-body hover:border-brand hover:text-brand hover:bg-brand-tint'
                            }`}
                          >
                            {listeningTarget === 'offer' ? (
                              <MicOff className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                            ) : (
                              <Mic className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="relative">
                      <label htmlFor="dealflow-single-input" className="sr-only">
                        {sideMode === 'offer' ? t.offerLabel : t.needLabel}
                      </label>
                      <textarea
                        ref={sideMode === 'offer' ? offerTextareaRef : needTextareaRef}
                        id="dealflow-single-input"
                        rows={4}
                        value={sideMode === 'offer' ? offerText : needText}
                        onChange={(e) =>
                          handleTextChange(sideMode === 'offer' ? 'offer' : 'need', e.target.value)
                        }
                        onKeyDown={handleTextareaKeyDown}
                        placeholder={sideMode === 'offer' ? t.offerPlaceholder : t.needPlaceholder}
                        className="w-full resize-none rounded-[10px] border border-input bg-surface px-4 py-3.5 pr-14 text-base leading-relaxed text-heading placeholder:text-muted focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          handleVoiceToggle(sideMode === 'offer' ? 'offer' : 'need')
                        }
                        aria-label={listeningTarget ? t.micStop : t.micStart}
                        aria-pressed={Boolean(listeningTarget)}
                        className={`absolute bottom-3 right-3 inline-flex items-center justify-center w-11 h-11 rounded-[10px] border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                          listeningTarget
                            ? 'border-status-fail bg-status-fail text-surface'
                            : 'border-input bg-surface text-body hover:border-brand hover:text-brand hover:bg-brand-tint'
                        }`}
                      >
                        {listeningTarget ? (
                          <MicOff className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                        ) : (
                          <Mic className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  )}

                  {/* Voice status or fallback helper */}
                  {(listeningTarget || voiceMessage) && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-subtle border border-hairline px-3.5 py-2 text-base text-heading"
                    >
                      <span>{listeningTarget ? t.micListening : voiceMessage}</span>
                      {voiceMessage && (
                        <button
                          type="button"
                          onClick={handleInsertSampleVoice}
                          className="font-semibold text-green-ink underline underline-offset-2 cursor-pointer"
                        >
                          {t.micTrySample}
                        </button>
                      )}
                    </div>
                  )}

                  {/* Advanced mode structured filters */}
                  {complexity === 'advanced' && (
                    <fieldset className="mt-4 pt-4 border-t border-hairline">
                      <legend className="text-base font-semibold text-heading mb-3">
                        {t.filtersHeading}
                      </legend>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {[
                          { key: 'location', label: t.filterLocation, options: FILTER_OPTIONS.location },
                          { key: 'industry', label: t.filterIndustry, options: FILTER_OPTIONS.industry },
                          { key: 'size', label: t.filterSize, options: FILTER_OPTIONS.size },
                          { key: 'budget', label: t.filterBudget, options: FILTER_OPTIONS.budget },
                          {
                            key: 'certification',
                            label: t.filterCert,
                            options: FILTER_OPTIONS.certification,
                          },
                        ].map((field) => (
                          <div key={field.key}>
                            <label
                              htmlFor={`adv-filter-${field.key}`}
                              className="block text-base font-medium text-muted mb-1"
                            >
                              {field.label}
                            </label>
                            <select
                              id={`adv-filter-${field.key}`}
                              value={filters[field.key]}
                              onChange={(e) => handleFilterChange(field.key, e.target.value)}
                              className="w-full min-h-[48px] rounded-[10px] border border-input bg-surface px-3 py-2 text-base text-heading focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15"
                            >
                              <option value="">{t.anyOption}</option>
                              {field.options.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          </div>
                        ))}
                      </div>
                    </fieldset>
                  )}

                  {/* Hint + Primary Submit Button */}
                  <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="font-body text-[15px] sm:text-base text-muted">{t.hintSimple}</p>
                    <button
                      type="submit"
                      disabled={!canSubmit}
                      aria-busy={isLoading}
                      className="font-heading inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-2.5 rounded-[10px] bg-brand text-surface text-[15px] sm:text-base font-semibold shadow-soft transition-all duration-150 whitespace-nowrap shrink-0 enabled:cursor-pointer enabled:hover:bg-brand-hover enabled:active:bg-brand-pressed enabled:motion-safe:hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" strokeWidth={1.75} aria-hidden="true" />
                          <span>{t.loadingText}</span>
                        </>
                      ) : (
                        <>
                          <span>{t.findMatches}</span>
                          <ArrowRight className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                        </>
                      )}
                    </button>
                  </div>
                </form>

                {/* Clickable Example Chips */}
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <span className="font-body text-[15px] sm:text-base font-medium text-body">{t.tryExamples}</span>
                  {t.examples.map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => handleExampleClick(chip)}
                      className="font-heading inline-flex items-center min-h-[44px] rounded-[10px] border border-hairline bg-surface px-3.5 py-2 text-[15px] font-medium text-heading hover:border-brand hover:bg-brand-tint hover:text-green-ink shadow-soft transition-all duration-150 motion-safe:hover:-translate-y-0.5 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>

                {/* Secondary actions: Add your shop + See how matching works */}
                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <Link
                    to="/add-shop"
                    className="font-heading inline-flex items-center gap-2 min-h-[48px] px-5 py-2.5 rounded-[10px] bg-surface border border-brand text-green-ink text-[15px] sm:text-base font-semibold hover:bg-brand-tint active:bg-brand-tint transition-all duration-150 motion-safe:hover:-translate-y-0.5 shadow-soft"
                  >
                    <Store className="w-4 h-4 text-brand" strokeWidth={1.75} aria-hidden="true" />
                    <span>{lang === 'hi' ? 'अपनी दुकान जोड़ें' : 'Add your shop'}</span>
                  </Link>

                  <a
                    href="#how-it-works"
                    onClick={handleScrollToHowItWorks}
                    className="font-heading inline-flex items-center gap-1.5 min-h-[48px] px-2 text-[15px] sm:text-base font-semibold text-green-ink hover:text-brand-hover transition-colors group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand rounded-[8px]"
                  >
                    <span>{t.seeHow}</span>
                    <ArrowDown
                      className="w-4 h-4 transition-transform duration-150 motion-safe:group-hover:translate-y-0.5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </div>
            </div>

            {/* Right Column: Live Demo (Editable Extracted Chips -> Connected Match Card on soft pale-green circle) */}
            <div className="relative lg:col-span-6 xl:col-span-5 animate-df-hero-3 space-y-4">
              {/* Soft pale-green decorative circle (#D9F0E2 at 60%) behind the match card */}
              <div
                aria-hidden="true"
                className="animate-df-circle-fade pointer-events-none absolute -top-6 -right-6 sm:-top-10 sm:-right-10 w-[320px] h-[320px] sm:w-[440px] sm:h-[440px] rounded-full bg-decor"
              />

              {/* Stage 1: While typing (before results), show ONLY the live editable extracted chips */}
              {demoStage === 'extracting' ? (
                <section
                  aria-live="polite"
                  aria-label={t.extractedTitle}
                  className="relative rounded-[14px] bg-surface border border-hairline shadow-float p-5 sm:p-6 text-heading"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-heading text-[20px] font-semibold text-heading">
                        {t.extractedTitle}
                      </h2>
                      <p className="mt-1 font-body text-base text-muted">{t.extractedSubtitle}</p>
                    </div>
                  </div>

                  {/* 5 Editable Chips: Item, Quantity, Region, Certification, Budget */}
                  <div className="mt-5 flex flex-wrap gap-2.5">
                    {['item', 'quantity', 'region', 'certification', 'budget'].map((key) => (
                      <EditableFieldChip
                        key={key}
                        fieldKey={key}
                        label={t.fieldLabels[key]}
                        value={effectiveFields[key]}
                        addLabel={t.addField}
                        saveLabel={t.save}
                        cancelLabel={t.cancel}
                        onChange={handleChipEdit}
                      />
                    ))}
                  </div>

                  {/* If the user also filled the Offer box, reflect both sides clearly */}
                  {offerText.trim() && (
                    <div className="mt-5 rounded-[10px] bg-subtle border border-hairline p-4">
                      <p className="font-heading text-base font-semibold text-green-ink">
                        {t.offerDetectedTitle}
                      </p>
                      <p className="mt-1 font-body text-base text-heading leading-relaxed">
                        {offerText.trim()}
                      </p>
                    </div>
                  )}

                  <div className="mt-6 pt-4 border-t border-hairline flex flex-wrap items-center justify-between gap-3">
                    <p className="font-body text-[15px] sm:text-base text-muted">{t.extractedReadyHint}</p>
                    <button
                      type="button"
                      onClick={() => setDemoStage('results')}
                      className="font-heading text-[15px] sm:text-base font-semibold text-green-ink hover:text-brand-hover underline underline-offset-4 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand rounded"
                    >
                      {t.previewMatchBtn}
                    </button>
                  </div>
                </section>
              ) : (
                <div className="relative space-y-4">
                  {/* Compact live editable chips bar above the MatchCard so edits update score live */}
                  <div className="rounded-[14px] bg-surface border border-hairline shadow-soft px-4 py-3.5 text-heading">
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="font-heading text-[15px] font-semibold text-muted">
                        {t.matchDemoTag}
                      </span>
                      <button
                        type="button"
                        onClick={() => setDemoStage('extracting')}
                        className="font-heading text-[15px] font-semibold text-green-ink hover:underline cursor-pointer"
                      >
                        {t.editDetailsBtn}
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {['item', 'quantity', 'region', 'certification', 'budget'].map((key) => (
                        <EditableFieldChip
                          key={key}
                          fieldKey={key}
                          label={t.fieldLabels[key]}
                          value={effectiveFields[key]}
                          addLabel={t.addField}
                          saveLabel={t.save}
                          cancelLabel={t.cancel}
                          onChange={handleChipEdit}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Connected MatchCard with SVG requirement -> capability lines */}
                  <MatchCard
                    matchResult={liveMatchResult}
                    offerText={offerText}
                    t={t}
                    onSendRequest={onSendRequest}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Trust strip below hero */}
          <div className="mt-12 sm:mt-14 pt-7 border-t border-hairline">
            <ul
              aria-label="Platform guarantees"
              className="grid grid-cols-1 sm:grid-cols-3 gap-y-4 gap-x-6"
            >
              {t.trustItems.map((label, idx) => {
                const Icon = trustIcons[idx] || ShieldCheck;
                return (
                  <li
                    key={label}
                    className="flex items-center gap-3 text-base font-medium text-heading"
                  >
                    <span
                      className="inline-flex items-center justify-center w-9 h-9 rounded-[12px] bg-surface border border-hairline shadow-soft text-brand shrink-0"
                      aria-hidden="true"
                    >
                      <Icon className="w-5 h-5" strokeWidth={1.75} />
                    </span>
                    <span>{label}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
