// Central site metadata and navigation.
// All records are sourced from official Bangladesh Bank (bb.org.bd) and BFIU (bfiu.org.bd) portals.

export const site = {
  name: 'Bangladesh Bank Circular Archive',
  shortName: 'BB Archive',
  role: 'Official circular index, vaulted PDFs, and citation lineage',
  url: 'https://santohasibbup-lab.github.io',
  description:
    'Searchable English archive of official Bangladesh Bank and BFIU circulars with direct official PDF links, SHA-256 vaulted copies, structured categories, and citation lineage.',
  officialPortal: 'https://www.bb.org.bd/en/index.php/mediaroom/circular',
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
    'Unofficial research archive. Always verify against the original Bangladesh Bank or BFIU PDF before relying on any directive.',
  featuredChain: [
    {
      slug: 'fepd-1-circular-44-2026',
      code: 'FEPD-1 44 / 2026',
      label: 'FEPD-1 Circular No. 44 (2026)',
      relation: 'Vaulted official PDF (2026-12-01)',
      date: '2026-12-01',
      summary:
        'Official Bangladesh Bank directive on export subsidy and cash incentive against export of software, ITES (Information Technology Enabled Services), and hardware from Bangladesh.',
      quoteBn: 'অফিশিয়াল বাংলাদেশ ব্যাংক পিডিএফ সংরক্ষিত (SHA-256 যাচাইকৃত)',
      quoteEn: 'Authentic official Bangla PDF vaulted byte-for-byte from bb.org.bd/mediaroom/circulars/fepd/dec012026fepd-144.pdf.',
      status: 'active',
    },
    {
      slug: 'fepd-circular-letter-06-2023',
      code: 'FEPD L06 / 2023',
      label: 'FEPD Circular Letter No. 06 (2023)',
      relation: 'Prior IT/ITES export subsidy update',
      date: '2023-07-13',
      summary:
        'Official FEPD circular letter issued regarding export subsidy against export of software, ITES, and hardware.',
      quoteBn: 'সরাসরি অফিশিয়াল পিডিএফ লিংক সংযুক্ত',
      quoteEn: 'Official metadata indexed directly from bb.org.bd with direct link to the authoritative source PDF.',
      status: 'active',
    },
    {
      slug: 'fepd-circular-02-2022',
      code: 'FEPD 02 / 2022',
      label: 'FEPD Circular No. 02 (2022)',
      relation: 'Prior IT/ITES export incentive update',
      date: '2022-01-16',
      summary:
        'Official FEPD circular issued on export incentive against export of software, ITES, and hardware.',
      quoteBn: 'সরাসরি অফিশিয়াল পিডিএফ লিংক সংযুক্ত',
      quoteEn: 'Official metadata indexed directly from bb.org.bd with direct link to the authoritative source PDF.',
      status: 'active',
    },
    {
      slug: 'fepd-circular-03-2018',
      code: 'FEPD 03 / 2018',
      label: 'FEPD Circular No. 03 (2018)',
      relation: 'Vaulted official PDF (2018-02-08)',
      date: '2018-02-08',
      summary:
        'Foundational official FEPD circular on export subsidy against export of software, ITES, and hardware, preserved byte-for-byte in the local vault.',
      quoteBn: 'অফিশিয়াল বাংলাদেশ ব্যাংক পিডিএফ সংরক্ষিত (SHA-256 যাচাইকৃত)',
      quoteEn: 'Authentic 8-page official Bangla PDF vaulted byte-for-byte from bb.org.bd/mediaroom/circulars/fepd/feb082018fepd03.pdf.',
      status: 'active',
    },
  ],
} as const;
