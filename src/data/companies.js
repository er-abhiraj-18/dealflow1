/**
 * Seeded dataset of 120 fictional Indian SMEs across manufacturing, packaging,
 * food & snacks, textiles, precision engineering, and logistics.
 * All names, locations, and operating profiles are completely fictional demo data.
 */

const FEATURED_COMPANIES = [
  // 1. Primary demo company: Aarya's Food Store (buyer + seller + collaborator)
  {
    id: 'aryas-food-store',
    name: "Aarya's Food Store",
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    industry: 'Food & Snacks',
    size: 'small',
    yearsActive: 9,
    registrationVerified: true,
    profileCompleteness: 94,
    responseRate: 92,
    roles: ['buyer', 'seller', 'collaborator'],
    capabilities: [
      {
        item: 'Contract manufacturing for snacks and namkeen',
        minOrderQty: 5000,
        maxMonthlyCapacity: 60000,
        certifications: ['FSSAI', 'GST'],
        regionsServed: ['Madhya Pradesh', 'Maharashtra', 'Gujarat', 'Rajasthan', 'Pan-India'],
        unitBudgetBand: '₹2–5 lakh/month',
        leadTimeWeeks: 2,
      },
    ],
    needs: [
      {
        item: 'Food-grade printed pouches',
        qtyPerMonth: 20000,
        regionRequired: 'Madhya Pradesh',
        certificationsRequired: ['FSSAI'],
        budgetRange: '₹2–5 lakh/month',
      },
    ],
  },

  // --- 7 Pouch / Flexible Packaging Suppliers (3 fully qualify, 4 fail specific hard constraints) ---

  // Qualifying pouch supplier #1 (Cleanest top match for Aarya's Food Store + inbox demo partner)
  {
    id: 'packwell-flexibles',
    name: 'PackWell Flexibles',
    city: 'Indore',
    state: 'Madhya Pradesh',
    industry: 'Packaging & Printing',
    size: 'medium',
    yearsActive: 11,
    registrationVerified: true,
    profileCompleteness: 96,
    responseRate: 94,
    roles: ['seller', 'buyer'],
    capabilities: [
      {
        item: 'Food-grade printed pouches and laminate rolls',
        minOrderQty: 10000,
        maxMonthlyCapacity: 90000,
        certifications: ['FSSAI', 'ISO 22000', 'GST'],
        regionsServed: ['Madhya Pradesh', 'Maharashtra', 'Gujarat', 'Rajasthan'],
        unitBudgetBand: '₹2–5 lakh/month',
        leadTimeWeeks: 2,
      },
    ],
    needs: [
      {
        item: 'Corrugated master shipping cartons',
        qtyPerMonth: 8000,
        regionRequired: 'Madhya Pradesh',
        certificationsRequired: ['GST'],
        budgetRange: '₹1–3 lakh/month',
      },
    ],
  },

  // Qualifying pouch supplier #2 (Two-sided bonus! Supplies pouches Aarya's Food Store needs AND needs snack contract manufacturing)
  {
    id: 'vindhya-flexible-pack',
    name: 'Vindhya Flexible Pack',
    city: 'Indore',
    state: 'Madhya Pradesh',
    industry: 'Packaging & Printing',
    size: 'small',
    yearsActive: 8,
    registrationVerified: true,
    profileCompleteness: 91,
    responseRate: 89,
    roles: ['seller', 'buyer', 'collaborator'],
    capabilities: [
      {
        item: 'Food-grade printed pouches and stand-up zipper packs',
        minOrderQty: 12000,
        maxMonthlyCapacity: 70000,
        certifications: ['FSSAI', 'ISO 9001', 'GST'],
        regionsServed: ['Madhya Pradesh', 'Chhattisgarh', 'Maharashtra'],
        unitBudgetBand: '₹2–5 lakh/month',
        leadTimeWeeks: 3,
      },
    ],
    needs: [
      {
        item: 'Contract manufacturing for snacks (corporate gift packs)',
        qtyPerMonth: 12000,
        regionRequired: 'Madhya Pradesh',
        certificationsRequired: ['FSSAI'],
        budgetRange: '₹2–5 lakh/month',
      },
    ],
  },

  // Qualifying pouch supplier #3
  {
    id: 'narmada-lamipacks',
    name: 'Narmada LamiPacks',
    city: 'Dewas',
    state: 'Madhya Pradesh',
    industry: 'Packaging & Printing',
    size: 'small',
    yearsActive: 7,
    registrationVerified: true,
    profileCompleteness: 88,
    responseRate: 86,
    roles: ['seller'],
    capabilities: [
      {
        item: 'Food-grade printed pouches and multi-layer snack film',
        minOrderQty: 15000,
        maxMonthlyCapacity: 50000,
        certifications: ['FSSAI', 'GST'],
        regionsServed: ['Madhya Pradesh', 'Maharashtra', 'Pan-India'],
        unitBudgetBand: '₹2–5 lakh/month',
        leadTimeWeeks: 2,
      },
    ],
    needs: [
      {
        item: 'Food-grade printing inks and adhesives',
        qtyPerMonth: 1200,
        regionRequired: 'Madhya Pradesh',
        certificationsRequired: ['ISO 9001'],
        budgetRange: '₹2–5 lakh/month',
      },
    ],
  },

  // Excluded pouch supplier #1: FAILS ON REGION (delivers only to Gujarat)
  {
    id: 'sabarmati-flexiprint',
    name: 'Sabarmati FlexiPrint',
    city: 'Ahmedabad',
    state: 'Gujarat',
    industry: 'Packaging & Printing',
    size: 'medium',
    yearsActive: 12,
    registrationVerified: true,
    profileCompleteness: 90,
    responseRate: 88,
    roles: ['seller'],
    capabilities: [
      {
        item: 'Food-grade printed pouches and snack laminates',
        minOrderQty: 10000,
        maxMonthlyCapacity: 120000,
        certifications: ['FSSAI', 'ISO 22000', 'GST'],
        regionsServed: ['Gujarat'],
        unitBudgetBand: '₹2–5 lakh/month',
        leadTimeWeeks: 2,
      },
    ],
    needs: [],
  },

  // Excluded pouch supplier #2: FAILS ON CERTIFICATION (missing FSSAI)
  {
    id: 'gwalior-polypouches',
    name: 'Gwalior PolyPouches',
    city: 'Gwalior',
    state: 'Madhya Pradesh',
    industry: 'Packaging & Printing',
    size: 'small',
    yearsActive: 5,
    registrationVerified: true,
    profileCompleteness: 78,
    responseRate: 81,
    roles: ['seller'],
    capabilities: [
      {
        item: 'Printed poly pouches and hardware bags',
        minOrderQty: 8000,
        maxMonthlyCapacity: 45000,
        certifications: ['GST'],
        regionsServed: ['Madhya Pradesh', 'Uttar Pradesh'],
        unitBudgetBand: '₹1–3 lakh/month',
        leadTimeWeeks: 2,
      },
    ],
    needs: [],
  },

  // Excluded pouch supplier #3: FAILS ON MINIMUM ORDER QUANTITY (MOQ 50,000 > 20,000)
  {
    id: 'megaroll-packaging',
    name: 'MegaRoll Packaging Works',
    city: 'Indore',
    state: 'Madhya Pradesh',
    industry: 'Packaging & Printing',
    size: 'medium',
    yearsActive: 14,
    registrationVerified: true,
    profileCompleteness: 93,
    responseRate: 85,
    roles: ['seller'],
    capabilities: [
      {
        item: 'Food-grade printed pouches and bulk laminate reels',
        minOrderQty: 50000,
        maxMonthlyCapacity: 400000,
        certifications: ['FSSAI', 'ISO 9001', 'ISO 22000', 'GST'],
        regionsServed: ['Madhya Pradesh', 'Maharashtra', 'Gujarat', 'Pan-India'],
        unitBudgetBand: '₹5–15 lakh/month',
        leadTimeWeeks: 3,
      },
    ],
    needs: [],
  },

  // Excluded pouch supplier #4: FAILS ON MAX CAPACITY (capacity 12,000 < 20,000)
  {
    id: 'ujjain-microprint',
    name: 'Ujjain SmallBatch Print',
    city: 'Ujjain',
    state: 'Madhya Pradesh',
    industry: 'Packaging & Printing',
    size: 'micro',
    yearsActive: 3,
    registrationVerified: true,
    profileCompleteness: 76,
    responseRate: 90,
    roles: ['seller'],
    capabilities: [
      {
        item: 'Food-grade printed pouches for trial runs',
        minOrderQty: 2000,
        maxMonthlyCapacity: 12000,
        certifications: ['FSSAI', 'GST'],
        regionsServed: ['Madhya Pradesh'],
        unitBudgetBand: 'Under ₹2 lakh/month',
        leadTimeWeeks: 1,
      },
    ],
    needs: [],
  },

  // --- 3 Additional Companies needing Snack / Food Contract Manufacturing (matches for Aarya's Food Store's spare capacity) ---

  {
    id: 'malwa-munch-d2c',
    name: 'Malwa Munch Foods',
    city: 'Indore',
    state: 'Madhya Pradesh',
    industry: 'Food & Snacks',
    size: 'small',
    yearsActive: 4,
    registrationVerified: true,
    profileCompleteness: 89,
    responseRate: 93,
    roles: ['buyer', 'collaborator'],
    capabilities: [
      {
        item: 'D2C retail distribution for packaged snacks in MP',
        minOrderQty: 3000,
        maxMonthlyCapacity: 50000,
        certifications: ['FSSAI', 'GST'],
        regionsServed: ['Madhya Pradesh', 'Rajasthan'],
        unitBudgetBand: '₹2–5 lakh/month',
        leadTimeWeeks: 1,
      },
    ],
    needs: [
      {
        item: 'Contract manufacturing for snacks and roasted namkeen',
        qtyPerMonth: 18000,
        regionRequired: 'Madhya Pradesh',
        certificationsRequired: ['FSSAI'],
        budgetRange: '₹2–5 lakh/month',
      },
    ],
  },

  {
    id: 'deccan-crunch-foods',
    name: 'Deccan Crunch Foods',
    city: 'Pune',
    state: 'Maharashtra',
    industry: 'Food & Snacks',
    size: 'small',
    yearsActive: 6,
    registrationVerified: true,
    profileCompleteness: 90,
    responseRate: 87,
    roles: ['buyer'],
    capabilities: [],
    needs: [
      {
        item: 'Contract manufacturing for millet snacks and savoury mixes',
        qtyPerMonth: 25000,
        regionRequired: 'Maharashtra',
        certificationsRequired: ['FSSAI'],
        budgetRange: '₹5–15 lakh/month',
      },
    ],
  },

  {
    id: 'satpura-harvest-snacks',
    name: 'Satpura Harvest Brand',
    city: 'Nagpur',
    state: 'Maharashtra',
    industry: 'Food & Snacks',
    size: 'small',
    yearsActive: 5,
    registrationVerified: true,
    profileCompleteness: 86,
    responseRate: 91,
    roles: ['buyer', 'seller'],
    capabilities: [
      {
        item: 'Roasted peanut and chana bulk ingredients',
        minOrderQty: 1000,
        maxMonthlyCapacity: 25000,
        certifications: ['FSSAI', 'GST'],
        regionsServed: ['Maharashtra', 'Madhya Pradesh'],
        unitBudgetBand: '₹2–5 lakh/month',
        leadTimeWeeks: 1,
      },
    ],
    needs: [
      {
        item: 'Contract manufacturing for snacks and seasoned namkeen',
        qtyPerMonth: 30000,
        regionRequired: 'Maharashtra',
        certificationsRequired: ['FSSAI'],
        budgetRange: '₹5–15 lakh/month',
      },
    ],
  },

  // --- Curated additional anchor companies for the 20-query evaluation benchmark ---
  {
    id: 'kaveri-precision-pune',
    name: 'Kaveri Precision Works',
    city: 'Pune',
    state: 'Maharashtra',
    industry: 'Precision Engineering',
    size: 'medium',
    yearsActive: 13,
    registrationVerified: true,
    profileCompleteness: 95,
    responseRate: 92,
    roles: ['seller', 'buyer'],
    capabilities: [
      {
        item: 'CNC turned brass and stainless steel parts',
        minOrderQty: 2000,
        maxMonthlyCapacity: 50000,
        certifications: ['ISO 9001', 'GST'],
        regionsServed: ['Maharashtra', 'Gujarat', 'Karnataka', 'Pan-India'],
        unitBudgetBand: '₹5–15 lakh/month',
        leadTimeWeeks: 2,
      },
    ],
    needs: [
      {
        item: 'Industrial heat treatment and surface coating',
        qtyPerMonth: 10000,
        regionRequired: 'Maharashtra',
        certificationsRequired: ['ISO 9001'],
        budgetRange: '₹2–5 lakh/month',
      },
    ],
  },
  {
    id: 'chakan-metalcraft',
    name: 'Chakan MetalCraft OEM',
    city: 'Pune',
    state: 'Maharashtra',
    industry: 'Precision Engineering',
    size: 'small',
    yearsActive: 8,
    registrationVerified: true,
    profileCompleteness: 89,
    responseRate: 88,
    roles: ['seller'],
    capabilities: [
      {
        item: 'CNC machining and sheet metal brackets',
        minOrderQty: 1000,
        maxMonthlyCapacity: 35000,
        certifications: ['ISO 9001', 'GST'],
        regionsServed: ['Maharashtra', 'Gujarat'],
        unitBudgetBand: '₹2–5 lakh/month',
        leadTimeWeeks: 2,
      },
    ],
    needs: [],
  },
  {
    id: 'deccan-coldchain-blr',
    name: 'Deccan ColdChain Logistics',
    city: 'Bengaluru',
    state: 'Karnataka',
    industry: 'Logistics & Warehousing',
    size: 'medium',
    yearsActive: 10,
    registrationVerified: true,
    profileCompleteness: 92,
    responseRate: 90,
    roles: ['seller', 'collaborator'],
    capabilities: [
      {
        item: 'Temperature-controlled cold chain transport and warehousing',
        minOrderQty: 500,
        maxMonthlyCapacity: 25000,
        certifications: ['FSSAI', 'ISO 9001', 'GST'],
        regionsServed: ['Karnataka', 'Tamil Nadu', 'Telangana', 'South India'],
        unitBudgetBand: '₹2–5 lakh/month',
        leadTimeWeeks: 1,
      },
    ],
    needs: [],
  },
  {
    id: 'nilgiri-cotton-mills',
    name: 'Nilgiri Combed Yarn Mills',
    city: 'Coimbatore',
    state: 'Tamil Nadu',
    industry: 'Textiles & Apparel',
    size: 'medium',
    yearsActive: 16,
    registrationVerified: true,
    profileCompleteness: 94,
    responseRate: 89,
    roles: ['seller'],
    capabilities: [
      {
        item: 'Combed organic cotton yarn 40s count',
        minOrderQty: 1000,
        maxMonthlyCapacity: 40000,
        certifications: ['GOTS', 'ISO 9001', 'GST'],
        regionsServed: ['Tamil Nadu', 'Karnataka', 'Maharashtra', 'Gujarat', 'Pan-India'],
        unitBudgetBand: '₹5–15 lakh/month',
        leadTimeWeeks: 2,
      },
    ],
    needs: [],
  },
  {
    id: 'surya-corrugated-mp',
    name: 'Surya Corrugated Cartons',
    city: 'Indore',
    state: 'Madhya Pradesh',
    industry: 'Packaging & Printing',
    size: 'small',
    yearsActive: 9,
    registrationVerified: true,
    profileCompleteness: 91,
    responseRate: 92,
    roles: ['seller', 'buyer'],
    capabilities: [
      {
        item: '5-ply corrugated shipping boxes and master cartons',
        minOrderQty: 2000,
        maxMonthlyCapacity: 65000,
        certifications: ['ISO 9001', 'GST'],
        regionsServed: ['Madhya Pradesh', 'Maharashtra', 'Rajasthan'],
        unitBudgetBand: '₹1–3 lakh/month',
        leadTimeWeeks: 1,
      },
    ],
    needs: [
      {
        item: 'Kraft paper rolls 180 GSM',
        qtyPerMonth: 15000,
        regionRequired: 'Madhya Pradesh',
        certificationsRequired: ['GST'],
        budgetRange: '₹5–15 lakh/month',
      },
    ],
  },
  {
    id: 'kaveri-ayur-distributors',
    name: 'Cauvery Retail Distributors',
    city: 'Chennai',
    state: 'Tamil Nadu',
    industry: 'Logistics & Warehousing',
    size: 'medium',
    yearsActive: 11,
    registrationVerified: true,
    profileCompleteness: 90,
    responseRate: 88,
    roles: ['buyer', 'collaborator'],
    capabilities: [
      {
        item: 'South India pharmacy and D2C retail distribution',
        minOrderQty: 2000,
        maxMonthlyCapacity: 100000,
        certifications: ['FSSAI', 'GST'],
        regionsServed: ['Tamil Nadu', 'Karnataka', 'Telangana', 'South India'],
        unitBudgetBand: '₹2–5 lakh/month',
        leadTimeWeeks: 1,
      },
    ],
    needs: [
      {
        item: 'Ayurvedic personal care and herbal wellness products',
        qtyPerMonth: 10000,
        regionRequired: 'Tamil Nadu',
        certificationsRequired: ['GMP'],
        budgetRange: '₹5–15 lakh/month',
      },
    ],
  },
  {
    id: 'vadodara-pharma-bottles',
    name: 'Baroda HDPE & Glass Containers',
    city: 'Vadodara',
    state: 'Gujarat',
    industry: 'Chemicals & Pharma Packaging',
    size: 'medium',
    yearsActive: 12,
    registrationVerified: true,
    profileCompleteness: 93,
    responseRate: 86,
    roles: ['seller'],
    capabilities: [
      {
        item: 'GMP HDPE pharma bottles and tamper-evident caps',
        minOrderQty: 10000,
        maxMonthlyCapacity: 150000,
        certifications: ['GMP', 'ISO 9001', 'GST'],
        regionsServed: ['Gujarat', 'Maharashtra', 'Madhya Pradesh', 'Pan-India'],
        unitBudgetBand: '₹2–5 lakh/month',
        leadTimeWeeks: 2,
      },
    ],
    needs: [],
  },
  {
    id: 'jaipur-spice-grinders',
    name: 'Amber Valley Spice Mills',
    city: 'Jaipur',
    state: 'Rajasthan',
    industry: 'Food & Snacks',
    size: 'small',
    yearsActive: 10,
    registrationVerified: true,
    profileCompleteness: 89,
    responseRate: 90,
    roles: ['seller', 'buyer'],
    capabilities: [
      {
        item: 'Bulk ground spices and masala blends for food makers',
        minOrderQty: 500,
        maxMonthlyCapacity: 30000,
        certifications: ['FSSAI', 'ISO 22000', 'GST'],
        regionsServed: ['Rajasthan', 'Madhya Pradesh', 'Delhi NCR', 'Gujarat', 'Pan-India'],
        unitBudgetBand: '₹2–5 lakh/month',
        leadTimeWeeks: 1,
      },
    ],
    needs: [
      {
        item: '5-ply corrugated shipping boxes and master cartons',
        qtyPerMonth: 5000,
        regionRequired: 'Rajasthan',
        certificationsRequired: ['GST'],
        budgetRange: '₹1–3 lakh/month',
      },
    ],
  },
  {
    id: 'noida-label-craft',
    name: 'Yamuna Barcode & Product Labels',
    city: 'Noida',
    state: 'Uttar Pradesh',
    industry: 'Packaging & Printing',
    size: 'small',
    yearsActive: 7,
    registrationVerified: true,
    profileCompleteness: 87,
    responseRate: 91,
    roles: ['seller'],
    capabilities: [
      {
        item: 'Waterproof roll labels and barcode stickers',
        minOrderQty: 5000,
        maxMonthlyCapacity: 200000,
        certifications: ['ISO 9001', 'GST'],
        regionsServed: ['Delhi NCR', 'Uttar Pradesh', 'Haryana', 'Rajasthan', 'Pan-India'],
        unitBudgetBand: 'Under ₹2 lakh/month',
        leadTimeWeeks: 1,
      },
    ],
    needs: [],
  },
];

// Deterministic PRNG (Mulberry32) so all 120 companies remain reproducible across reloads
function mulberry32(seed) {
  let a = seed;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const HUBS = [
  { city: 'Indore', state: 'Madhya Pradesh', neighbours: ['Madhya Pradesh', 'Maharashtra', 'Rajasthan'] },
  { city: 'Bhopal', state: 'Madhya Pradesh', neighbours: ['Madhya Pradesh', 'Uttar Pradesh', 'Maharashtra'] },
  { city: 'Pune', state: 'Maharashtra', neighbours: ['Maharashtra', 'Gujarat', 'Karnataka'] },
  { city: 'Nashik', state: 'Maharashtra', neighbours: ['Maharashtra', 'Gujarat', 'Madhya Pradesh'] },
  { city: 'Ahmedabad', state: 'Gujarat', neighbours: ['Gujarat', 'Maharashtra', 'Rajasthan'] },
  { city: 'Surat', state: 'Gujarat', neighbours: ['Gujarat', 'Maharashtra'] },
  { city: 'Rajkot', state: 'Gujarat', neighbours: ['Gujarat', 'Rajasthan'] },
  { city: 'Bengaluru', state: 'Karnataka', neighbours: ['Karnataka', 'Tamil Nadu', 'Telangana', 'South India'] },
  { city: 'Coimbatore', state: 'Tamil Nadu', neighbours: ['Tamil Nadu', 'Karnataka', 'Kerala', 'South India'] },
  { city: 'Chennai', state: 'Tamil Nadu', neighbours: ['Tamil Nadu', 'Telangana', 'Karnataka', 'South India'] },
  { city: 'Hyderabad', state: 'Telangana', neighbours: ['Telangana', 'Karnataka', 'Maharashtra', 'South India'] },
  { city: 'Noida', state: 'Uttar Pradesh', neighbours: ['Delhi NCR', 'Uttar Pradesh', 'Haryana'] },
  { city: 'Faridabad', state: 'Haryana', neighbours: ['Delhi NCR', 'Haryana', 'Rajasthan'] },
  { city: 'Jaipur', state: 'Rajasthan', neighbours: ['Rajasthan', 'Delhi NCR', 'Madhya Pradesh'] },
  { city: 'Ludhiana', state: 'Punjab', neighbours: ['Punjab', 'Haryana', 'Delhi NCR'] },
  { city: 'Kolkata', state: 'West Bengal', neighbours: ['West Bengal', 'Odisha', 'Jharkhand'] },
];

const INDUSTRY_TEMPLATES = [
  {
    industry: 'Packaging & Printing',
    prefixes: ['Shree', 'Narmada', 'Ganga', 'Apex', 'Pragati', 'Kiran', 'Swastik', 'Navkar', 'Lotus', 'Vikas'],
    suffixes: ['Cartons', 'Packaging', 'PrintPack', 'BoxWorks', 'Plast', 'Labels'],
    capItems: [
      '5-ply corrugated shipping boxes and master cartons',
      'Waterproof roll labels and barcode stickers',
      'Rigid mono-cartons for FMCG and cosmetics',
      'Kraft paper carry bags and retail mailers',
      'PET jars and food-grade screw-cap containers',
    ],
    needItems: [
      'Kraft paper rolls 180 GSM',
      'BOPP packaging tape and stretch film',
      'Regional freight and pallet transport',
    ],
    certsPool: [
      ['ISO 9001', 'GST'],
      ['FSSAI', 'GST'],
      ['ISO 9001', 'FSSAI', 'GST'],
      ['GST'],
    ],
  },
  {
    industry: 'Precision Engineering',
    prefixes: ['Deccan', 'Bharat', 'Sahyadri', 'Vindhya', 'Pinnacle', 'Metro', 'Surya', 'Kalyani', 'Aravali', 'Shakti'],
    suffixes: ['Precision', 'AutoParts', 'Engineering', 'ToolTech', 'Fabricators', 'MetalWorks'],
    capItems: [
      'CNC turned brass and stainless steel parts',
      'Sheet metal laser cutting and powder-coated enclosures',
      'High-tensile industrial fasteners and bolts',
      'Plastic injection moulded industrial housings',
      'Aluminium die-cast motor components',
    ],
    needItems: [
      'Stainless steel 304 round bars',
      'Industrial heat treatment and surface coating',
      '5-ply corrugated shipping boxes and master cartons',
    ],
    certsPool: [
      ['ISO 9001', 'GST'],
      ['ISO 9001', 'BIS', 'GST'],
      ['GST'],
    ],
  },
  {
    industry: 'Food & Snacks',
    prefixes: ['Annapurna', 'Malwa', 'Kisan', 'Desi', 'Saffron', 'Satpura', 'Golden', 'Veda', 'Nectar', 'Ruchi'],
    suffixes: ['Foods', 'Agro Mills', 'Spices', 'Naturals', 'NutriFoods', 'Enterprises'],
    capItems: [
      'Bulk ground spices and masala blends for food makers',
      'Cold-pressed mustard and groundnut edible oils',
      'Dehydrated onion and garlic flakes for snack seasoning',
      'Contract blending and packing for health drink mixes',
      'Roasted millet flour and gluten-free grain blends',
    ],
    needItems: [
      'Food-grade printed pouches',
      '5-ply corrugated shipping boxes and master cartons',
      'Temperature-controlled cold chain transport and warehousing',
    ],
    certsPool: [
      ['FSSAI', 'ISO 22000', 'GST'],
      ['FSSAI', 'GST'],
      ['FSSAI', 'GMP', 'GST'],
    ],
  },
  {
    industry: 'Textiles & Apparel',
    prefixes: ['Kaveri', 'Tirupur', 'Marigold', 'Surya', 'CottonCraft', 'Meenakshi', 'Shreeji', 'Royal', 'Nila', 'Amrit'],
    suffixes: ['Textiles', 'Spinners', 'Knits', 'Apparels', 'Weaves', 'Garments'],
    capItems: [
      'Combed organic cotton yarn 40s count',
      'Contract t-shirt and polo stitching for D2C brands',
      'Woven garment care labels and hang tags',
      '100% cotton canvas tote bags and promotional pouches',
      'Knitted jersey fabric rolls in custom Pantone shades',
    ],
    needItems: [
      'Combed organic cotton yarn 40s count',
      'Kraft paper carry bags and retail mailers',
      'Woven garment care labels and hang tags',
    ],
    certsPool: [
      ['GOTS', 'ISO 9001', 'GST'],
      ['ISO 9001', 'GST'],
      ['GST'],
    ],
  },
  {
    industry: 'Logistics & Warehousing',
    prefixes: ['SwiftWay', 'Dakshin', 'BharatLine', 'Highway', 'SafeCold', 'TransInd', 'RapidHub', 'GatiFlow', 'MetroLink', 'Vayu'],
    suffixes: ['Logistics', 'Freight', 'ColdChain', 'Distributors', 'Supply', 'Warehousing'],
    capItems: [
      'Temperature-controlled cold chain transport and warehousing',
      'South India pharmacy and D2C retail distribution',
      'Full-truckload intercity B2B freight',
      'GST-compliant 3PL warehousing and order fulfilment',
      'Last-mile kirana and general-trade distribution',
    ],
    needItems: [
      '5-ply corrugated shipping boxes and master cartons',
      'Waterproof roll labels and barcode stickers',
      'Ayurvedic personal care and herbal wellness products',
    ],
    certsPool: [
      ['FSSAI', 'ISO 9001', 'GST'],
      ['ISO 9001', 'GST'],
      ['GST'],
    ],
  },
  {
    industry: 'Chemicals & Pharma Packaging',
    prefixes: ['Narmada', 'Arogya', 'ChemiPack', 'Lifecare', 'Dhanvantari', 'PureForm', 'MedLine', 'VedaHerb', 'SuryaChem', 'BioShield'],
    suffixes: ['Containers', 'Formulations', 'Herbals', 'PharmaPack', 'Extracts', 'Labs'],
    capItems: [
      'GMP HDPE pharma bottles and tamper-evident caps',
      'Ayurvedic personal care and herbal wellness products',
      'Contract manufacturing for herbal capsules and syrups',
      'Food-grade printing inks and adhesives',
      'Amber glass dropper bottles for essential oils',
    ],
    needItems: [
      'GMP HDPE pharma bottles and tamper-evident caps',
      'Waterproof roll labels and barcode stickers',
      'Rigid mono-cartons for FMCG and cosmetics',
    ],
    certsPool: [
      ['GMP', 'ISO 9001', 'GST'],
      ['GMP', 'FSSAI', 'GST'],
      ['ISO 9001', 'GST'],
    ],
  },
];

const SIZES = ['micro', 'small', 'medium'];
const BUDGET_BANDS = ['Under ₹2 lakh/month', '₹2–5 lakh/month', '₹5–15 lakh/month', '₹15 lakh+/month'];

function generateRemainingCompanies(targetTotal) {
  const rand = mulberry32(20261211);
  const generated = [];
  const usedNames = new Set(FEATURED_COMPANIES.map((c) => c.name));
  const countNeeded = targetTotal - FEATURED_COMPANIES.length;

  for (let i = 0; i < countNeeded; i += 1) {
    const tmpl = INDUSTRY_TEMPLATES[i % INDUSTRY_TEMPLATES.length];
    const hub = HUBS[(i * 5 + Math.floor(rand() * 4)) % HUBS.length];

    let name = '';
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const prefix = tmpl.prefixes[Math.floor(rand() * tmpl.prefixes.length)];
      const suffix = tmpl.suffixes[Math.floor(rand() * tmpl.suffixes.length)];
      const candidate = `${prefix} ${suffix}`;
      if (!usedNames.has(candidate)) {
        name = candidate;
        usedNames.add(candidate);
        break;
      }
    }
    if (!name) {
      name = `${tmpl.prefixes[i % tmpl.prefixes.length]} ${tmpl.suffixes[i % tmpl.suffixes.length]} ${i + 1}`;
      usedNames.add(name);
    }

    const size = SIZES[Math.floor(rand() * SIZES.length)];
    const yearsActive = 2 + Math.floor(rand() * 17);
    const registrationVerified = rand() > 0.14;
    const profileCompleteness = 68 + Math.floor(rand() * 31);
    const responseRate = 64 + Math.floor(rand() * 34);

    const capItem = tmpl.capItems[Math.floor(rand() * tmpl.capItems.length)];
    const capCerts = tmpl.certsPool[Math.floor(rand() * tmpl.certsPool.length)];
    const moqChoices = size === 'micro' ? [500, 1000, 2000] : size === 'small' ? [2000, 5000, 10000] : [5000, 10000, 25000];
    const minOrderQty = moqChoices[Math.floor(rand() * moqChoices.length)];
    const maxMonthlyCapacity = minOrderQty * (4 + Math.floor(rand() * 9));
    const servesPanIndia = rand() > 0.55;
    const regionsServed = servesPanIndia
      ? [...hub.neighbours, 'Pan-India']
      : [...hub.neighbours];

    const hasNeed = rand() > 0.35;
    const needItem = tmpl.needItems[Math.floor(rand() * tmpl.needItems.length)];
    const needQtyChoices = [2000, 5000, 10000, 15000, 20000, 30000];
    const needQty = needQtyChoices[Math.floor(rand() * needQtyChoices.length)];
    const needCert = needItem.toLowerCase().includes('food') || needItem.toLowerCase().includes('cold')
      ? ['FSSAI']
      : needItem.toLowerCase().includes('gmp') || needItem.toLowerCase().includes('ayurvedic')
        ? ['GMP']
        : ['GST'];

    const roles = ['seller'];
    if (hasNeed) roles.push('buyer');
    if (rand() > 0.65) roles.push('collaborator');

    generated.push({
      id: `sme-${String(i + 1).padStart(3, '0')}-${hub.city.toLowerCase().replace(/\s+/g, '-')}`,
      name,
      city: hub.city,
      state: hub.state,
      industry: tmpl.industry,
      size,
      yearsActive,
      registrationVerified,
      profileCompleteness,
      responseRate,
      roles,
      capabilities: [
        {
          item: capItem,
          minOrderQty,
          maxMonthlyCapacity,
          certifications: capCerts,
          regionsServed,
          unitBudgetBand: BUDGET_BANDS[Math.floor(rand() * BUDGET_BANDS.length)],
          leadTimeWeeks: 1 + Math.floor(rand() * 3),
        },
      ],
      needs: hasNeed
        ? [
            {
              item: needItem,
              qtyPerMonth: needQty,
              regionRequired: hub.state,
              certificationsRequired: needCert,
              budgetRange: BUDGET_BANDS[Math.floor(rand() * BUDGET_BANDS.length)],
            },
          ]
        : [],
    });
  }

  return generated;
}

export const COMPANIES = [...FEATURED_COMPANIES, ...generateRemainingCompanies(120)];

export const ARYAS_DEMO_TEXT =
  "We are Aarya's Food Store, a snack maker in Bhopal. We need food-grade printed pouches, 20,000 units per month, delivery in Madhya Pradesh, FSSAI-compliant material. We also have spare production capacity we want to sell as contract manufacturing.";

export const INDUSTRIES = [
  'Packaging & Printing',
  'Food & Snacks',
  'Precision Engineering',
  'Textiles & Apparel',
  'Logistics & Warehousing',
  'Chemicals & Pharma Packaging',
];

export const REGIONS = [
  'Madhya Pradesh',
  'Maharashtra',
  'Gujarat',
  'Karnataka',
  'Tamil Nadu',
  'Telangana',
  'South India',
  'Rajasthan',
  'Delhi NCR',
  'Uttar Pradesh',
  'Punjab',
  'West Bengal',
  'Pan-India',
];

export const CERTIFICATIONS = ['FSSAI', 'ISO 9001', 'ISO 22000', 'GMP', 'GOTS', 'BIS', 'GST'];

export const BUDGET_RANGES = [
  'Under ₹2 lakh/month',
  '₹1–3 lakh/month',
  '₹2–5 lakh/month',
  '₹5–15 lakh/month',
  '₹15 lakh+/month',
];
