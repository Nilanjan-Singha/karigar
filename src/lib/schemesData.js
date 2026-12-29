export const SCHEME_LOGOS = {
  'pm-vishwakarma': '/images/schemes/pm-vishwakarma.png',
  'pehchan-id': '/images/schemes/indian-handicrafts.png',
  nhdp: '/images/schemes/indian-handicrafts.png',
  sfurti: '/images/schemes/indian-handicrafts.png',
  'india-handmade': '/images/schemes/india-handmade.jpg',
};

export const TRADES = [
  { id: 'carpenter', en: 'Carpenter (Suthar)', hi: 'बढ़ई (सुथार)' },
  { id: 'boat', en: 'Boat Maker', hi: 'नाव बनाने वाले' },
  { id: 'blacksmith', en: 'Blacksmith (Lohar)', hi: 'लोहार' },
  { id: 'goldsmith', en: 'Goldsmith (Sunar)', hi: 'सुनार' },
  { id: 'potter', en: 'Potter (Kumhaar)', hi: 'कुम्हार' },
  { id: 'sculptor', en: 'Sculptor / Stone Carver', hi: 'मूर्तिकार / पत्थर तराशने वाले' },
  { id: 'cobbler', en: 'Cobbler (Charmkar)', hi: 'चर्मकार (मोची)' },
  { id: 'mason', en: 'Mason (Raajmistri)', hi: 'राजमिस्त्री' },
  { id: 'basket', en: 'Basket / Mat / Coir Weaver', hi: 'टोकरी / चटाई / नारियल रस्सी' },
  { id: 'doll', en: 'Doll & Toy Maker (Traditional)', hi: 'पारंपरिक गुड़िया और खिलौना' },
  { id: 'tailor', en: 'Tailor (Darzi)', hi: 'दर्ज़ी' },
  { id: 'locksmith', en: 'Locksmith', hi: 'ताला बनाने वाले' },
  { id: 'hammer', en: 'Hammer & Tool Kit Maker', hi: 'हथौड़ा और औज़ार' },
  { id: 'garland', en: 'Garland Maker (Malakaar)', hi: 'माली (मालाकार)' },
  { id: 'barber', en: 'Barber (Naai)', hi: 'नाई' },
  { id: 'washerman', en: 'Washerman (Dhobi)', hi: 'धोबी' },
  { id: 'armourer', en: 'Armourer', hi: 'अस्त्र-शस्त्र निर्माता' },
  { id: 'fishnet', en: 'Fishing Net Maker', hi: 'मछली जाल बनाने वाले' },
];

export const SCHEMES = [
  {
    id: 'pm-vishwakarma',
    name: 'PM Vishwakarma',
    hi: 'पीएम विश्वकर्मा योजना',
    level: 'Central',
    status: 'Open',
    ministry: 'Ministry of MSME',
    summary: 'Recognition certificate & ID, skill training with ₹500/day stipend, ₹15,000 toolkit grant, and collateral-free loans at 5% interest.',
    benefits: ['PM Vishwakarma ID & Certificate', '₹500/day training stipend', '₹15,000 toolkit e-voucher', '₹1L + ₹2L collateral-free loans at 5%'],
    docs: ['Aadhaar', 'Mobile linked for OTP', 'Bank account', 'Ration card'],
    applyUrl: 'https://pmvishwakarma.gov.in',
  },
  {
    id: 'pehchan-id',
    name: 'Pehchan Artisan ID',
    hi: 'पहचान कारीगर पहचान पत्र',
    level: 'Central',
    status: 'Check portal',
    ministry: 'DC (Handicrafts), Ministry of Textiles',
    summary: 'Official national artisan identity linking craftspeople to fairs, design workshops, and formal credit channels.',
    benefits: ['Official government artisan identity', 'Eligibility gateway for exhibitions & training'],
    docs: ['Aadhaar', 'Craft details / workshop photo'],
    applyUrl: 'https://handicrafts.gov.in',
  },
  {
    id: 'nhdp',
    name: 'National Handicraft Development Programme (NHDP)',
    hi: 'राष्ट्रीय हस्तशिल्प विकास कार्यक्रम',
    level: 'Central',
    status: 'Cluster / Org',
    ministry: 'Ministry of Textiles',
    summary: 'Funds Guru-Shishya skill training, domestic & international fair stalls, travel/freight support, and social security cover.',
    benefits: ['Stall rent & freight support for fairs', '1–6 month skill & design workshops', 'Social security coverage'],
    docs: ['Cluster or craft association nomination'],
    applyUrl: 'https://handicrafts.gov.in',
  },
  {
    id: 'india-handmade',
    name: 'India Handmade & GeM Onboarding',
    hi: 'इंडिया हैंडमेड और जेम सहायता',
    level: 'Central',
    status: 'Check portal',
    ministry: 'Ministry of Textiles',
    summary: 'Government-backed e-commerce showcase for weavers & artisans plus hand-holding support to register on GeM.',
    benefits: ['Direct online sales channel', 'Assisted GeM seller registration'],
    docs: ['Artisan ID', 'Bank account', 'Product catalog photos'],
    applyUrl: 'https://handicrafts.gov.in',
  },
  {
    id: 'gi-odop',
    name: 'GI Tag & One District One Product (ODOP)',
    hi: 'जीआई टैग और एक जिला एक उत्पाद',
    level: 'Central',
    status: 'Info',
    ministry: 'Ministry of Textiles & DPIIT',
    summary: 'Protects authentic regional crafts (318+ GI handicrafts) and boosts global export demand through ODOP visibility.',
    benefits: ['Legal protection for regional craft names', 'Higher buyer trust & export positioning'],
    docs: ['Authorised user application via craft association / DIC'],
    applyUrl: 'https://ipindia.gov.in',
  },
  {
    id: 'sfurti',
    name: 'SFURTI & Ambedkar Hastshilp Vikas Yojana',
    hi: 'स्फूर्ति और अम्बेडकर हस्तशिल्प विकास योजना',
    level: 'Central',
    status: 'Group / Cluster',
    ministry: 'Ministry of MSME & Textiles',
    summary: 'Supports artisan collectives, SHGs, and producer companies with shared machinery, packaging centres, and cluster infrastructure.',
    benefits: ['Common facility centres & shared tools', 'Collective branding & export readiness'],
    docs: ['Registered collective / SHG documentation'],
    applyUrl: 'https://handicrafts.gov.in',
  },
];

export function checkVishwakarma(input) {
  const age = parseInt(input.age, 10);
  const stop = [];
  const missing = [];

  if (!Number.isFinite(age)) missing.push('Enter your age.');
  else if (age < 18) stop.push('Applicants must be at least 18 years old.');
  if (input.selfEmployed === 'no') stop.push('Scheme is for self-employed hands-and-tools artisans.');
  if (input.govtFamily === 'yes') stop.push('Government employees and their family members are excluded.');
  if (input.priorLoan === 'yes') stop.push('A PMEGP, PM SVANidhi, or Mudra loan in the last 5 years rules you out.');
  if (input.familyRegistered === 'yes') stop.push('Only one member per family can register.');
  if (input.trade === 'none') stop.push('Selected trade is not among the 18 notified PM Vishwakarma trades (weaving, printing, dyeing, embroidery are not listed).');
  if (!input.trade) missing.push('Select your trade or choose "Not listed".');

  const status = stop.length ? 'not' : missing.length ? 'incomplete' : 'likely';
  const heading = {
    likely: 'You may be eligible for PM Vishwakarma',
    not: 'Likely not eligible for PM Vishwakarma',
    incomplete: 'Complete the remaining fields',
  }[status];

  return { status, heading, reasons: stop.concat(missing) };
}

export function evaluateAllSchemes(input = {}, context = {}) {
  const age = parseInt(input.age, 10);
  const hasValidAge = Number.isFinite(age) && age >= 18;
  const trade = input.trade || 'potter';
  const isVishwaTrade = trade !== 'none' && TRADES.some((t) => t.id === trade);
  const selfEmployed = input.selfEmployed !== 'no';
  const govtFamily = input.govtFamily === 'yes';
  const priorLoan = input.priorLoan === 'yes';
  const familyRegistered = input.familyRegistered === 'yes';
  const hasAadhaar = input.hasAadhaar !== 'no';
  const hasBank = input.hasBank !== 'no';
  const hasPehchan = input.hasPehchan === 'yes';
  const inCluster = input.inCluster === 'yes';
  const hasCatalog = Number(context.listingCount || 0) >= 1;
  const hasKarigarId = Boolean(context.karigarId);

  function buildResult(id, checks, nextStepsEligible, nextStepsFix) {
    const passedCount = checks.filter((c) => c.passed).length;
    const hardFailed = checks.filter((c) => !c.passed && c.hard);
    const softFailed = checks.filter((c) => !c.passed && !c.hard);

    let status = 'eligible';
    if (hardFailed.length > 0) status = 'not_eligible';
    else if (softFailed.length > 0) status = 'action_needed';

    return {
      id,
      status,
      passedCount,
      totalCount: checks.length,
      checks,
      failedReasons: [...hardFailed, ...softFailed].map((c) => c.reason || c.label),
      nextSteps: status === 'eligible' ? nextStepsEligible : nextStepsFix,
    };
  }

  return {
    'pm-vishwakarma': buildResult(
      'pm-vishwakarma',
      [
        { label: 'Age 18 or older', passed: hasValidAge, hard: true, reason: 'Applicants must be at least 18 years old.' },
        { label: 'Trade in 18 notified crafts', passed: isVishwaTrade, hard: true, reason: 'Your trade is not in the 18 notified PM Vishwakarma trades (handloom weaving/printing/embroidery are covered under NHDP & Pehchan instead).' },
        { label: 'Self-employed hands-and-tools artisan', passed: selfEmployed, hard: true, reason: 'Scheme only covers self-employed artisans working with hands and tools.' },
        { label: 'No family member in govt service', passed: !govtFamily, hard: true, reason: 'Government employees and their immediate family members are excluded.' },
        { label: 'No PMEGP/SVANidhi/Mudra loan (last 5 yrs)', passed: !priorLoan, hard: true, reason: 'An active or recent PMEGP, PM SVANidhi, or Mudra loan within the past 5 years disqualifies the application.' },
        { label: 'No other family member registered', passed: !familyRegistered, hard: true, reason: 'Only one member per family can register under PM Vishwakarma.' },
        { label: 'Aadhaar & bank account ready', passed: hasAadhaar && hasBank, hard: false, reason: 'Aadhaar (OTP-linked mobile) and an active bank account are required at the CSC.' },
      ],
      [
        'Visit your nearest Common Service Centre (CSC) with Aadhaar, mobile (for OTP), bank passbook, and ration card.',
        'Complete biometric e-KYC and Gram Panchayat / ULB verification to unlock your ₹15,000 toolkit e-voucher and 5% loan.',
      ],
      [
        !isVishwaTrade ? 'Because your craft is outside the 18 notified trades, apply for Pehchan Artisan ID and NHDP below instead.' : null,
        !(hasAadhaar && hasBank) ? 'Link your mobile number to Aadhaar and open a zero-balance bank account before visiting a CSC.' : null,
        priorLoan ? 'Once your prior Mudra/PMEGP/SVANidhi loan is older than 5 years and closed, you may re-apply.' : null,
        govtFamily || familyRegistered ? 'Check Pehchan Artisan ID, ODOP, or India Handmade below — those do not have this restriction.' : null,
      ].filter(Boolean)
    ),
    'pehchan-id': buildResult(
      'pehchan-id',
      [
        { label: 'Age 18 or older', passed: hasValidAge, hard: true, reason: 'Artisan must be 18+ to receive a Pehchan card.' },
        { label: 'Aadhaar linked for verification', passed: hasAadhaar, hard: false, reason: 'Aadhaar card is required for DC (Handicrafts) identity verification.' },
        { label: 'Active product / workshop listing', passed: hasCatalog, hard: false, reason: 'Upload at least 1 product listing on Karigar as proof of craft work.' },
      ],
      [
        'Apply via handicrafts.gov.in or your District Handicrafts Marketing & Service Extension Centre.',
        'Keep your Karigar ID and workshop photos ready for faster approval.',
      ],
      [
        !hasAadhaar ? 'Get your Aadhaar updated with your current mobile number and address.' : null,
        !hasCatalog ? 'Publish at least 1 craft listing in /create with a clear workshop/product photo.' : null,
      ].filter(Boolean)
    ),
    nhdp: buildResult(
      'nhdp',
      [
        { label: 'Pehchan / Artisan ID', passed: hasPehchan || hasKarigarId, hard: false, reason: 'A Pehchan Artisan ID is recommended for fair stalls and stipends.' },
        { label: 'Cluster / SHG / association link', passed: inCluster, hard: false, reason: 'NHDP nominations are routed through a registered craft cluster, NGO, or SHG.' },
        { label: 'Catalog proof ready (≥1 listing)', passed: hasCatalog, hard: false, reason: 'At least 1 listed craft helps clusters approve your fair stall nomination.' },
      ],
      [
        'Contact your state Handicraft Development Corporation to enroll in upcoming Dilli Haat / regional fair stalls.',
        'Request Guru-Shishya design workshop dates from your cluster coordinator.',
      ],
      [
        !inCluster ? 'Join a local craft Self-Help Group (SHG) or District Industries Centre (DIC) cluster.' : null,
        !hasPehchan ? 'Apply for Pehchan Artisan ID first to unlock official NHDP fair subsidies.' : null,
        !hasCatalog ? 'Add at least 1 product listing to showcase your craft quality.' : null,
      ].filter(Boolean)
    ),
    'india-handmade': buildResult(
      'india-handmade',
      [
        { label: 'Karigar / Artisan ID ready', passed: hasKarigarId || hasPehchan, hard: false, reason: 'An artisan identity (Pehchan or Karigar ID) is needed for seller onboarding.' },
        { label: 'Bank account linked', passed: hasBank, hard: false, reason: 'A bank account is required to receive direct online payouts.' },
        { label: 'Product catalog (≥1 listing)', passed: hasCatalog, hard: false, reason: 'Upload at least 1 product with photo and INR pricing to onboard.' },
      ],
      [
        'Export your Karigar catalog photos and apply on the India Handmade / GeM portal.',
        'Attach your Karigar QR Origin Passports to highlight verified provenance for buyers.',
      ],
      [
        !hasBank ? 'Add or open an active bank account for direct settlement.' : null,
        !hasCatalog ? 'Create at least 1 listing in /create to build your digital catalog.' : null,
      ].filter(Boolean)
    ),
    'gi-odop': buildResult(
      'gi-odop',
      [
        { label: 'Heritage / regional craft', passed: true, hard: false, reason: '' },
        { label: 'Origin location recorded', passed: Boolean(input.state), hard: false, reason: 'Specify your district/state to match your ODOP category.' },
        { label: 'Product proof listed (≥1)', passed: hasCatalog, hard: false, reason: 'Publish at least 1 listing showing traditional materials & craft process.' },
        { label: 'Cluster / association support', passed: inCluster, hard: false, reason: 'GI Authorised User applications go through a registered craft association or DIC.' },
      ],
      [
        'Apply as a GI Authorised User via ipindia.gov.in through your local craft association.',
        'Register your workshop with your District Industries Centre (DIC) under ODOP.',
      ],
      [
        !input.state ? 'Enter your state/district above to map to your regional ODOP craft.' : null,
        !inCluster ? 'Connect with a registered regional craft association or DIC to co-sign your GI application.' : null,
        !hasCatalog ? 'Publish at least 1 craft listing with materials and origin details.' : null,
      ].filter(Boolean)
    ),
    sfurti: buildResult(
      'sfurti',
      [
        { label: 'Part of collective / SHG / cooperative', passed: inCluster, hard: true, reason: 'SFURTI only funds groups, SHGs, cooperatives, or producer companies (not solo artisans).' },
        { label: 'Active bank account', passed: hasBank, hard: false, reason: 'A collective bank account is required for grant disbursement.' },
        { label: 'Catalog proof ready (≥1 listing)', passed: hasCatalog, hard: false, reason: 'Documented craft output strengthens your cluster proposal.' },
      ],
      [
        'Coordinate with your SHG/producer company to submit a Common Facility Centre (CFC) proposal via Ministry of MSME.',
        'Attach your Karigar member IDs and verified listings to the cluster dossier.',
      ],
      [
        'SFURTI is for groups only — join or form an SHG / Artisan Producer Company (minimum 20+ artisans) via your local DIC or NGO.',
        !hasCatalog ? 'List your craft products to establish production proof.' : null,
      ].filter(Boolean)
    ),
  };
}
