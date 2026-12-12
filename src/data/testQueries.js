import {
  matchCompaniesForNeed,
  verifyMatchHardConstraints,
  computeItemSimilarity,
} from '../lib/matching.js';

/**
 * 20 hand-labelled B2B matching test queries covering packaging, snacks, CNC,
 * textiles, cold chain, pharma bottles, spices, labels, and strict constraint checks.
 * Each query specifies explicit hard-constraint expectations and relevance rules
 * so constraint accuracy and Precision@5 are computed live in the browser—never hard-coded.
 */
export const TEST_QUERIES = [
  {
    id: 'Q01',
    label: "Aarya's Food Store — FSSAI pouches in MP (20k/mo)",
    profile: {
      companyName: "Aarya's Food Store",
      city: 'Bhopal',
      needItem: 'Food-grade printed pouches',
      quantity: 20000,
      region: 'Madhya Pradesh',
      certifications: ['FSSAI'],
      budgetRange: '₹2–5 lakh/month',
      offerItem: 'Contract manufacturing for snacks',
    },
    mustIncludeAny: ['packwell-flexibles', 'vindhya-flexible-pack', 'narmada-lamipacks'],
    mustExcludeIds: ['sabarmati-flexiprint', 'gwalior-polypouches', 'megaroll-packaging', 'ujjain-microprint'],
    relevantKeywords: ['pouch', 'pouches', 'laminate'],
  },
  {
    id: 'Q02',
    label: 'Bulk printed pouches in Gujarat (30k/mo, FSSAI)',
    profile: {
      companyName: 'Test Buyer GJ',
      city: 'Ahmedabad',
      needItem: 'Food-grade printed pouches',
      quantity: 30000,
      region: 'Gujarat',
      certifications: ['FSSAI'],
      budgetRange: '₹2–5 lakh/month',
    },
    mustIncludeAny: ['sabarmati-flexiprint', 'packwell-flexibles'],
    mustExcludeIds: ['gwalior-polypouches', 'megaroll-packaging'],
    relevantKeywords: ['pouch', 'pouches', 'laminate'],
  },
  {
    id: 'Q03',
    label: 'High-volume pouches in MP (60k/mo, ISO 9001 + FSSAI)',
    profile: {
      companyName: 'Test Buyer Bulk',
      city: 'Indore',
      needItem: 'Food-grade printed pouches',
      quantity: 60000,
      region: 'Madhya Pradesh',
      certifications: ['FSSAI', 'ISO 9001'],
      budgetRange: '₹5–15 lakh/month',
    },
    mustIncludeAny: ['megaroll-packaging', 'vindhya-flexible-pack'],
    mustExcludeIds: ['ujjain-microprint', 'gwalior-polypouches'],
    relevantKeywords: ['pouch', 'pouches', 'laminate'],
  },
  {
    id: 'Q04',
    label: 'Small trial batch pouches in MP (4,000/mo, FSSAI)',
    profile: {
      companyName: 'Trial Snacks Co',
      city: 'Ujjain',
      needItem: 'Food-grade printed pouches',
      quantity: 4000,
      region: 'Madhya Pradesh',
      certifications: ['FSSAI'],
      budgetRange: 'Under ₹2 lakh/month',
    },
    mustIncludeAny: ['ujjain-microprint'],
    mustExcludeIds: ['packwell-flexibles', 'megaroll-packaging'],
    relevantKeywords: ['pouch', 'pouches'],
  },
  {
    id: 'Q05',
    label: 'Non-food hardware poly pouches in MP (10k/mo, GST)',
    profile: {
      companyName: 'Hardware Co',
      city: 'Gwalior',
      needItem: 'Printed poly pouches',
      quantity: 10000,
      region: 'Madhya Pradesh',
      certifications: ['GST'],
      budgetRange: '₹1–3 lakh/month',
    },
    mustIncludeAny: ['gwalior-polypouches', 'packwell-flexibles'],
    mustExcludeIds: ['sabarmati-flexiprint', 'megaroll-packaging'],
    relevantKeywords: ['pouch', 'pouches'],
  },
  {
    id: 'Q06',
    label: 'CNC turned stainless steel parts in Pune (5k/mo, ISO 9001)',
    profile: {
      companyName: 'Auto SubAssembly Buyer',
      city: 'Pune',
      needItem: 'CNC turned brass and stainless steel parts',
      quantity: 5000,
      region: 'Maharashtra',
      certifications: ['ISO 9001'],
      budgetRange: '₹5–15 lakh/month',
    },
    mustIncludeAny: ['kaveri-precision-pune', 'chakan-metalcraft'],
    mustExcludeIds: [],
    relevantKeywords: ['cnc', 'machining', 'turned', 'metal'],
  },
  {
    id: 'Q07',
    label: 'CNC machining brackets in Gujarat (8k/mo, ISO 9001)',
    profile: {
      companyName: 'West Industrial Buyer',
      city: 'Surat',
      needItem: 'CNC machining and sheet metal brackets',
      quantity: 8000,
      region: 'Gujarat',
      certifications: ['ISO 9001'],
      budgetRange: '₹2–5 lakh/month',
    },
    mustIncludeAny: ['kaveri-precision-pune', 'chakan-metalcraft'],
    mustExcludeIds: [],
    relevantKeywords: ['cnc', 'machining', 'sheet', 'metal'],
  },
  {
    id: 'Q08',
    label: '5-ply corrugated shipping boxes in MP (6k/mo, GST)',
    profile: {
      companyName: 'Bhopal FMCG Buyer',
      city: 'Bhopal',
      needItem: '5-ply corrugated shipping boxes and master cartons',
      quantity: 6000,
      region: 'Madhya Pradesh',
      certifications: ['GST'],
      budgetRange: '₹1–3 lakh/month',
    },
    mustIncludeAny: ['surya-corrugated-mp'],
    mustExcludeIds: [],
    relevantKeywords: ['corrugated', 'carton', 'box'],
  },
  {
    id: 'Q09',
    label: 'Cold chain transport in Bengaluru (4k/mo, FSSAI)',
    profile: {
      companyName: 'Fresh Dairy D2C',
      city: 'Bengaluru',
      needItem: 'Temperature-controlled cold chain transport and warehousing',
      quantity: 4000,
      region: 'Karnataka',
      certifications: ['FSSAI'],
      budgetRange: '₹2–5 lakh/month',
    },
    mustIncludeAny: ['deccan-coldchain-blr'],
    mustExcludeIds: [],
    relevantKeywords: ['cold', 'transport', 'warehousing'],
  },
  {
    id: 'Q10',
    label: 'Combed organic cotton yarn in Tamil Nadu (5k/mo, GOTS)',
    profile: {
      companyName: 'Tirupur Knitwear Co',
      city: 'Coimbatore',
      needItem: 'Combed organic cotton yarn 40s count',
      quantity: 5000,
      region: 'Tamil Nadu',
      certifications: ['GOTS'],
      budgetRange: '₹5–15 lakh/month',
    },
    mustIncludeAny: ['nilgiri-cotton-mills'],
    mustExcludeIds: [],
    relevantKeywords: ['yarn', 'cotton'],
  },
  {
    id: 'Q11',
    label: 'GMP HDPE pharma bottles in Gujarat (20k/mo, GMP)',
    profile: {
      companyName: 'Arogya Tablets',
      city: 'Vadodara',
      needItem: 'GMP HDPE pharma bottles and tamper-evident caps',
      quantity: 20000,
      region: 'Gujarat',
      certifications: ['GMP'],
      budgetRange: '₹2–5 lakh/month',
    },
    mustIncludeAny: ['vadodara-pharma-bottles'],
    mustExcludeIds: [],
    relevantKeywords: ['hdpe', 'bottle', 'pharma'],
  },
  {
    id: 'Q12',
    label: 'Bulk ground spices in Rajasthan (3k/mo, FSSAI)',
    profile: {
      companyName: 'Rajasthani Savouries',
      city: 'Jaipur',
      needItem: 'Bulk ground spices and masala blends',
      quantity: 3000,
      region: 'Rajasthan',
      certifications: ['FSSAI'],
      budgetRange: '₹2–5 lakh/month',
    },
    mustIncludeAny: ['jaipur-spice-grinders'],
    mustExcludeIds: [],
    relevantKeywords: ['spice', 'spices', 'masala'],
  },
  {
    id: 'Q13',
    label: 'Waterproof barcode roll labels in Delhi NCR (15k/mo, ISO 9001)',
    profile: {
      companyName: 'NCR Cosmetics D2C',
      city: 'Noida',
      needItem: 'Waterproof roll labels and barcode stickers',
      quantity: 15000,
      region: 'Delhi NCR',
      certifications: ['ISO 9001'],
      budgetRange: 'Under ₹2 lakh/month',
    },
    mustIncludeAny: ['noida-label-craft'],
    mustExcludeIds: [],
    relevantKeywords: ['label', 'labels', 'barcode'],
  },
  {
    id: 'Q14',
    label: 'South India pharmacy distributor (10k/mo, GST)',
    profile: {
      companyName: 'Herbal Roots Brand',
      city: 'Chennai',
      needItem: 'South India pharmacy and D2C retail distribution',
      quantity: 10000,
      region: 'South India',
      certifications: ['GST'],
      budgetRange: '₹2–5 lakh/month',
    },
    mustIncludeAny: ['kaveri-ayur-distributors'],
    mustExcludeIds: [],
    relevantKeywords: ['distribution', 'pharmacy', 'retail'],
  },
  {
    id: 'Q15',
    label: 'Snack contract manufacturing in MP (15k/mo, FSSAI)',
    profile: {
      companyName: 'Urban Millet Co',
      city: 'Indore',
      needItem: 'Contract manufacturing for snacks and namkeen',
      quantity: 15000,
      region: 'Madhya Pradesh',
      certifications: ['FSSAI'],
      budgetRange: '₹2–5 lakh/month',
    },
    mustIncludeAny: ['aryas-food-store'],
    mustExcludeIds: [],
    relevantKeywords: ['contract', 'snack', 'namkeen', 'blending'],
  },
  {
    id: 'Q16',
    label: 'Rigid mono-cartons for FMCG in Maharashtra (10k/mo, GST)',
    profile: {
      companyName: 'Pune Personal Care',
      city: 'Pune',
      needItem: 'Rigid mono-cartons for FMCG and cosmetics',
      quantity: 10000,
      region: 'Maharashtra',
      certifications: ['GST'],
      budgetRange: '₹2–5 lakh/month',
    },
    mustIncludeAny: [],
    mustExcludeIds: [],
    relevantKeywords: ['carton', 'cartons', 'box', 'boxes'],
  },
  {
    id: 'Q17',
    label: 'Kraft paper carry bags Pan-India (10k/mo, GST)',
    profile: {
      companyName: 'Green Retail Chain',
      city: 'Bengaluru',
      needItem: 'Kraft paper carry bags and retail mailers',
      quantity: 10000,
      region: 'Pan-India',
      certifications: ['GST'],
      budgetRange: '₹2–5 lakh/month',
    },
    mustIncludeAny: [],
    mustExcludeIds: [],
    relevantKeywords: ['kraft', 'paper', 'bag', 'mailer'],
  },
  {
    id: 'Q18',
    label: 'Ayurvedic personal care formulations (5k/mo, GMP)',
    profile: {
      companyName: 'AyurLife D2C',
      city: 'Hyderabad',
      needItem: 'Ayurvedic personal care and herbal wellness products',
      quantity: 5000,
      region: 'Pan-India',
      certifications: ['GMP'],
      budgetRange: '₹5–15 lakh/month',
    },
    mustIncludeAny: [],
    mustExcludeIds: [],
    relevantKeywords: ['ayurvedic', 'herbal', 'wellness', 'capsules'],
  },
  {
    id: 'Q19',
    label: 'Industrial fasteners & bolts in Maharashtra (10k/mo, ISO 9001)',
    profile: {
      companyName: 'Heavy Equip Pune',
      city: 'Pune',
      needItem: 'High-tensile industrial fasteners and bolts',
      quantity: 10000,
      region: 'Maharashtra',
      certifications: ['ISO 9001'],
      budgetRange: '₹2–5 lakh/month',
    },
    mustIncludeAny: [],
    mustExcludeIds: [],
    relevantKeywords: ['fastener', 'fasteners', 'bolt', 'bolts', 'cnc', 'metal'],
  },
  {
    id: 'Q20',
    label: '3PL GST warehousing Pan-India (5k/mo, GST)',
    profile: {
      companyName: 'Direct Home Goods',
      city: 'Noida',
      needItem: 'GST-compliant 3PL warehousing and order fulfilment',
      quantity: 5000,
      region: 'Pan-India',
      certifications: ['GST'],
      budgetRange: '₹2–5 lakh/month',
    },
    mustIncludeAny: [],
    mustExcludeIds: [],
    relevantKeywords: ['warehousing', '3pl', 'cold', 'freight', 'distribution'],
  },
];

/**
 * Runs all 20 labelled test queries live against the 120-company dataset
 * and computes real Constraint Accuracy, Precision@5, and Time to First Match.
 */
export function runEvaluationSuite(companies) {
  let totalReturnedMatches = 0;
  let totalConstraintValidMatches = 0;
  let totalPrecisionSum = 0;
  let totalElapsedMs = 0;

  const rows = TEST_QUERIES.map((query) => {
    const { matches, excluded, elapsedMs } = matchCompaniesForNeed(query.profile, companies);
    totalElapsedMs += elapsedMs;

    const top5 = matches.slice(0, 5);
    let constraintsValidForQuery = true;

    for (const m of matches) {
      totalReturnedMatches += 1;
      const valid = verifyMatchHardConstraints(query.profile, m);
      if (valid) {
        totalConstraintValidMatches += 1;
      } else {
        constraintsValidForQuery = false;
      }
    }

    // Also verify no explicitly forbidden (constraint-failing) ID leaked into matches
    const returnedIds = new Set(matches.map((m) => m.company.id));
    const leakedForbidden = (query.mustExcludeIds || []).some((id) => returnedIds.has(id));
    if (leakedForbidden) {
      constraintsValidForQuery = false;
    }

    // Compute Precision@5: fraction of top-5 returned results that satisfy hard constraints AND domain relevance
    let relevantInTop5 = 0;
    for (const m of top5) {
      const capLower = m.matchedCapability.item.toLowerCase();
      const keywordHit = query.relevantKeywords.some((kw) => capLower.includes(kw));
      const simHit = computeItemSimilarity(query.profile.needItem, m.matchedCapability.item) >= 0.45;
      const validHard = verifyMatchHardConstraints(query.profile, m);
      if (validHard && (keywordHit || simHit)) {
        relevantInTop5 += 1;
      }
    }

    const expectedAnchorHit =
      !query.mustIncludeAny ||
      query.mustIncludeAny.length === 0 ||
      top5.some((m) => query.mustIncludeAny.includes(m.company.id));

    const precisionAt5 = top5.length > 0 ? relevantInTop5 / top5.length : 0;
    totalPrecisionSum += precisionAt5;

    const passed =
      constraintsValidForQuery && top5.length > 0 && precisionAt5 >= 0.8 && expectedAnchorHit;

    return {
      id: query.id,
      label: query.label,
      returnedCount: matches.length,
      excludedCount: excluded.length,
      topMatchName: top5[0]?.company.name || 'None',
      topMatchScore: top5[0]?.score || 0,
      constraintsValid: constraintsValidForQuery,
      precisionAt5: Math.round(precisionAt5 * 100),
      elapsedMs,
      passed,
    };
  });

  const constraintAccuracy =
    totalReturnedMatches > 0
      ? Number(((totalConstraintValidMatches / totalReturnedMatches) * 100).toFixed(1))
      : 100;
  const meanPrecisionAt5 = Number(((totalPrecisionSum / TEST_QUERIES.length) * 100).toFixed(1));
  const avgTimeMs = Number((totalElapsedMs / TEST_QUERIES.length).toFixed(2));
  const passedCount = rows.filter((r) => r.passed).length;

  return {
    runAt: new Date().toLocaleTimeString(),
    queryCount: TEST_QUERIES.length,
    passedCount,
    constraintAccuracy,
    meanPrecisionAt5,
    avgTimeMs,
    totalReturnedMatches,
    rows,
  };
}
