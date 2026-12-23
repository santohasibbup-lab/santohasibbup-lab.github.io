// Central site metadata and navigation.
// Assumptions:
// - The 104 circulars currently in data/circulars/ are clearly badged sample fixtures
//   covering all 18 department families and all 27 subtopics through December 2026.
// - Replace site.url with the production domain before deploying.

export const site = {
  name: 'Bangladesh Bank Circular Archive',
  shortName: 'BB Archive',
  role: 'Literal English translations and citation lineage',
  url: 'https://santohasibbup-lab.github.io',
  description:
    'Searchable English archive of Bangladesh Bank circulars with literal Bangla translations, structured categories, and linked predecessor chains.',
  officialPortal: 'https://www.bb.org.bd/',
  nav: [
    { href: '/', label: 'Archive' },
    { href: '/graph', label: 'Lineage' },
    { href: '/departments', label: 'Departments' },
    { href: '/search', label: 'Search' },
    { href: '/missing', label: 'Missing' },
  ],
  footerCols: [
    {
      heading: 'Browse',
      links: [
        { href: '/circulars', label: 'All circulars' },
        { href: '/departments', label: 'Departments' },
        { href: '/topics', label: 'Topics' },
        { href: '/years', label: 'Years' },
        { href: '/status/active', label: 'Active circulars' },
      ],
    },
    {
      heading: 'Tools',
      links: [
        { href: '/graph', label: 'Citation lineage graph' },
        { href: '/search', label: 'Full-text search' },
        { href: '/storage', label: 'Circular storage & exports' },
        { href: '/sync', label: 'Daily sync status' },
        { href: '/missing', label: 'Missing cited stubs' },
        { href: '/about', label: 'Method and glossary' },
      ],
    },
  ],
  disclaimer:
    'Unofficial research archive. English translations of Bangla circulars are AI-assisted literal renderings. Always verify against the original Bangladesh Bank PDF before relying on any directive.',
  featuredChain: [
    {
      slug: 'fepd-1-circular-44-2026',
      code: 'FEPD-1 44 / 2026',
      label: 'FEPD-1 Circular No. 44 (2026)',
      relation: 'Supersedes FE Circular No. 03 (2018)',
      date: '2026-10-15',
      summary:
        'Sets the 6% cash incentive for software, ITES, and hardware exporters and 2.5% for registered freelancers. Incorporates CMA audit compliance and consolidates eligibility criteria.',
      quoteBn: 'এতদ্বারা প্রণোদনার হার এবং সমন্বিত যোগ্যতার শর্তাবলীর ক্ষেত্রে এফই সার্কুলার নং-০৩, তারিখ: ০৮ ফেব্রুয়ারি ২০১৮ প্রতিস্থাপিত হলো।',
      quoteEn: 'Hereby FE Circular No. 03, dated 08 February 2018 is superseded with respect to incentive rates and consolidated eligibility criteria.',
      status: 'active',
    },
    {
      slug: 'fe-circular-03-2018',
      code: 'FE 03 / 2018',
      label: 'FE Circular No. 03 (2018)',
      relation: 'In continuation of FE Circular No. 09 (2017)',
      date: '2018-02-08',
      summary:
        'Extended a 10% cash incentive on realized net export proceeds for software, ITES, and hardware with Format-A and BASIS certification within 180 days. Partially amended in 2021, superseded in 2026.',
      quoteBn: 'আমাদের এফই সার্কুলার নং-০৯, তারিখ: ১৪ জুলাই ২০১৭-এর ধারাবাহিকতায় জানানো যাচ্ছে যে ১০% হারে রপ্তানি ভর্তুকি/নগদ সহায়তা প্রদান করা হবে।',
      quoteEn: 'In continuation of our FE Circular No. 09, dated 14 July 2017, export subsidy/cash incentive facilities are extended at 10%.',
      status: 'superseded',
    },
    {
      slug: 'fe-circular-09-2017',
      code: 'FE 09 / 2017',
      label: 'FE Circular No. 09 (2017)',
      relation: 'Refers to FE Circular No. 14 (2002)',
      date: '2017-07-14',
      summary:
        'Defined SWIFT and approved OPGSP verification, Proceeds Realization Certificate reconciliation, and non-duplication undertakings (Forms Ka, Kha, Ga, Gha) for software and ITES claims.',
      quoteBn: 'এফই সার্কুলার নং-১৪, তারিখ: ১২ মে ২০০২-এর সূত্র ধরে অনুমোদিত ডিলার ব্যাংকসমূহকে মানসম্মত নথিপত্র যাচাইকরণ অনুসরণের পরামর্শ দেওয়া হলো।',
      quoteEn: 'With reference to FE Circular No. 14, dated 12 May 2002, Authorized Dealer banks are advised to follow standardized documentary verification.',
      status: 'active',
    },
    {
      slug: 'stub-fepd-circular-14-2002',
      code: 'FE 14 / 2002',
      label: 'FE Circular No. 14 (2002)',
      relation: 'Baseline stub cited 6 times',
      date: '2002-05-12',
      summary:
        'Baseline export declaration and retention circular referenced across 2017, 2018, and 2026 directives. Held as an unfiled stub until the archival PDF is cataloged.',
      quoteBn: 'এফই সার্কুলার নং-১৪, তারিখ: ১২ মে ২০০২',
      quoteEn: 'Referenced across three subsequent directives; awaiting archival PDF copy to complete the full text chain.',
      status: 'unknown',
    },
  ],
} as const;
