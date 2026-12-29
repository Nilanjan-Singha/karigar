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
