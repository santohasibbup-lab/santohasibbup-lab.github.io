import type { SeedInput } from './types.js';

export const MONETARY_DEBT_ADMIN_SEEDS: SeedInput[] = [
  {
    slug: 'mpd-circular-01-2023',
    key: { family: 'MPD', issuer: 'MPD', type: 'circular', number: 1, year: 2023 },
    memo_no: 'BB/MPD(Policy)/2023-0108',
    title_en: 'Introduction of Interest Rate Corridor and Policy Repo Rate at 6.50%',
    title_bn: null,
    date_issued: '2023-06-18',
    date_effective: '2023-07-01',
    original_language: 'en',
    addressees: ['All Scheduled Banks and Primary Dealers'],
    signatory: { name: 'Dr. Mahmudur Rahman', designation: 'Director (MPD)' },
    body_en: `Dear Sir/Madam,

**Subject: Introduction of Interest Rate Corridor and Policy Repo Rate at 6.50%.**

1. Transitioning to an interest rate targeting framework, the overnight Policy Repo Rate is fixed at **6.50%** per annum, with the Standing Lending Facility (SLF) at **8.50%** and Standing Deposit Facility (SDF) at **4.50%**.

2. This establishes an initial symmetrical corridor of **200 basis points** around the policy rate.

Yours faithfully,
**Dr. Mahmudur Rahman**
Director (MPD)`,
    body_original: `Dear Sir/Madam,

**Subject: Introduction of Interest Rate Corridor and Policy Repo Rate at 6.50%.**

1. Transitioning to an interest rate targeting framework, the overnight Policy Repo Rate is fixed at **6.50%** per annum, with the Standing Lending Facility (SLF) at **8.50%** and Standing Deposit Facility (SDF) at **4.50%**.

2. This establishes an initial symmetrical corridor of **200 basis points** around the policy rate.

Yours faithfully,
**Dr. Mahmudur Rahman**
Director (MPD)`,
    summary_en: 'Introduced Bangladesh Bank interest rate corridor framework with Repo at 6.50%, SLF at 8.50%, and SDF at 4.50% (200 bps corridor).',
    key_points_en: [
      'Initial Repo Rate 6.50%, SLF 8.50%, SDF 4.50%.',
      '200 basis point symmetrical corridor.',
    ],
    annexures: [],
    topics: ['debt-monetary/policy-rates'],
    tags: ['repo rate', 'interest rate corridor', 'MPD', 'SLF', 'SDF'],
    applies_to: ['Scheduled Banks', 'Primary Dealers'],
    references: [],
    original_filename: 'mpd-circular-01-2023-sample.pdf',
  },
  {
    slug: 'mpd-circular-03-2024',
    key: { family: 'MPD', issuer: 'MPD', type: 'circular', number: 3, year: 2024 },
    memo_no: 'BB/MPD(Policy)/2024-0315',
    title_en: 'Monetary Tightening: Policy Repo Rate Raised to 9.50%',
    title_bn: null,
    date_issued: '2024-09-24',
    date_effective: '2024-09-25',
    original_language: 'en',
    addressees: ['All Scheduled Banks and Primary Dealers'],
    signatory: { name: 'Dr. Mahmudur Rahman', designation: 'Executive Director (MPD)' },
    body_en: `Dear Sir/Madam,

**Subject: Monetary Tightening: Policy Repo Rate Raised to 9.50%.**

1. Superseding **MPD Circular No. 01, dated 18 June 2023**, the overnight Policy Repo Rate is raised to **9.50%** per annum to anchor inflation expectations.

2. The SLF rate is adjusted to **11.00%** and SDF to **8.00%**, narrowing the symmetrical corridor to **150 basis points**.

Yours faithfully,
**Dr. Mahmudur Rahman**
Executive Director (MPD)`,
    body_original: `Dear Sir/Madam,

**Subject: Monetary Tightening: Policy Repo Rate Raised to 9.50%.**

1. Superseding **MPD Circular No. 01, dated 18 June 2023**, the overnight Policy Repo Rate is raised to **9.50%** per annum to anchor inflation expectations.

2. The SLF rate is adjusted to **11.00%** and SDF to **8.00%**, narrowing the symmetrical corridor to **150 basis points**.

Yours faithfully,
**Dr. Mahmudur Rahman**
Executive Director (MPD)`,
    summary_en: 'Supersedes MPD Circular No. 01 (2023), raising Repo to 9.50%, SLF to 11.00%, SDF to 8.00%, and narrowing the corridor to 150 bps.',
    key_points_en: [
      'Supersedes MPD Circular No. 01 (2023).',
      'Repo raised to 9.50%; corridor narrowed to 150 bps.',
    ],
    annexures: [],
    topics: ['debt-monetary/policy-rates'],
    tags: ['repo rate', 'inflation', 'MPD', 'monetary policy'],
    applies_to: ['Scheduled Banks', 'Primary Dealers'],
    references: [
      {
        raw_text: 'MPD Circular No. 01, dated 18 June 2023',
        raw_text_en: 'MPD Circular No. 01, dated 18 June 2023',
        relation: 'supersedes',
        target: { issuer: 'MPD', type: 'circular', number: 1, year: 2023, date: '2023-06-18' },
        context_en: 'Superseding MPD Circular No. 01, dated 18 June 2023, the overnight Policy Repo Rate is raised to 9.50%.',
      },
    ],
    original_filename: 'mpd-circular-03-2024-sample.pdf',
  },
  {
    slug: 'dmd-circular-01-2023',
    key: { family: 'DMD', issuer: 'DMD', type: 'circular', number: 1, year: 2023 },
    memo_no: 'BB/DMD(Sukuk)/2023-0118',
    title_en: 'Guidelines for Bangladesh Government Investment Sukuk Issuance and Trading',
    title_bn: null,
    date_issued: '2023-05-04',
    date_effective: '2023-05-15',
    original_language: 'en',
    addressees: ['All Islamic Banks, Conventional Banks, and Institutional Investors'],
    signatory: { name: 'Shahina Begum', designation: 'Director (DMD)' },
    body_en: `Dear Sir/Madam,

**Subject: Guidelines for Bangladesh Government Investment Sukuk Issuance and Trading.**

1. Shariah-compliant Bangladesh Government Investment Sukuk certificates issued in Ijarah and Istisna formats carry a standard **5-year** or **7-year** tenor and qualify as eligible SLR securities.

2. At least **70%** of each auction tranche is reserved for Shariah-based banks and Islamic banking windows, with the remaining **30%** open to conventional banks and individuals.

Yours faithfully,
**Shahina Begum**
Director (DMD)`,
    body_original: `Dear Sir/Madam,

**Subject: Guidelines for Bangladesh Government Investment Sukuk Issuance and Trading.**

1. Shariah-compliant Bangladesh Government Investment Sukuk certificates issued in Ijarah and Istisna formats carry a standard **5-year** or **7-year** tenor and qualify as eligible SLR securities.

2. At least **70%** of each auction tranche is reserved for Shariah-based banks and Islamic banking windows, with the remaining **30%** open to conventional banks and individuals.

Yours faithfully,
**Shahina Begum**
Director (DMD)`,
    summary_en: 'Sets rules for 5-year and 7-year Government Investment Sukuk (SLR-eligible), reserving 70% for Islamic banks and 30% for conventional/individual investors.',
    key_points_en: [
      '5-year and 7-year Sukuk qualify as SLR-eligible.',
      '70% Islamic bank / 30% conventional-individual auction split.',
    ],
    annexures: [],
    topics: ['debt-monetary/govt-securities'],
    tags: ['Sukuk', 'Islamic finance', 'SLR', 'DMD'],
    applies_to: ['Scheduled Banks', 'Primary Dealers'],
    references: [],
    original_filename: 'dmd-circular-01-2023-sample.pdf',
  },
  {
    slug: 'dmd-circular-02-2024',
    key: { family: 'DMD', issuer: 'DMD', type: 'circular', number: 2, year: 2024 },
    memo_no: 'BB/DMD(PD)/2024-0212',
    title_en: 'Primary Dealer Underwriting Commitments and Secondary Market Quotes',
    title_bn: null,
    date_issued: '2024-06-05',
    date_effective: '2024-07-01',
    original_language: 'en',
    addressees: ['All Designated Primary Dealers'],
    signatory: { name: 'Shahina Begum', designation: 'Director (DMD)' },
    body_en: `Dear Sir/Madam,

**Subject: Primary Dealer Underwriting Commitments and Secondary Market Quotes.**

1. Designated Primary Dealers must maintain continuous two-way yield quotes on benchmark Treasury Bonds during market hours with a maximum bid-ask spread of **25 basis points**.

2. Minimum underwriting commitment applies across every **91-day**, **182-day**, and **364-day** Treasury Bill auction notified in quarterly calendars.

Yours faithfully,
**Shahina Begum**
Director (DMD)`,
    body_original: `Dear Sir/Madam,

**Subject: Primary Dealer Underwriting Commitments and Secondary Market Quotes.**

1. Designated Primary Dealers must maintain continuous two-way yield quotes on benchmark Treasury Bonds during market hours with a maximum bid-ask spread of **25 basis points**.

2. Minimum underwriting commitment applies across every **91-day**, **182-day**, and **364-day** Treasury Bill auction notified in quarterly calendars.

Yours faithfully,
**Shahina Begum**
Director (DMD)`,
    summary_en: 'Requires Primary Dealers to maintain two-way Treasury Bond quotes within a 25 bps spread and fulfill underwriting obligations on T-Bill auctions.',
    key_points_en: [
      '25 bps max bid-ask spread on benchmark T-Bond quotes.',
      'Mandatory underwriting on 91, 182, and 364-day T-Bills.',
    ],
    annexures: [],
    topics: ['debt-monetary/govt-securities'],
    tags: ['Primary Dealers', 'Treasury Bonds', 'T-Bills', 'DMD'],
    applies_to: ['Primary Dealers'],
    references: [],
    original_filename: 'dmd-circular-02-2024-sample.pdf',
  },
  {
    slug: 'dcm-circular-01-2022',
    key: { family: 'DCM', issuer: 'DCM', type: 'circular', number: 1, year: 2022 },
    memo_no: 'BB/DCM(Note)/2022-0106',
    title_en: 'Exchange Policy for Soiled, Mutilated, and Burnt Banknotes',
    title_bn: 'ছেঁড়াফাটা, ময়লা ও পোড়া ব্যাংকনোট বিনিময় নীতিমালা প্রসঙ্গে।',
    date_issued: '2022-11-14',
    date_effective: '2022-12-01',
    original_language: 'bn',
    addressees: ['All Scheduled Bank Branches in Bangladesh'],
    signatory: { name: 'Md. Shamsuddin', designation: 'Director (DCM)' },
    body_en: `Dear Sir/Madam,

**Subject: Exchange Policy for Soiled, Mutilated, and Burnt Banknotes.**

1. All scheduled bank branches must accept soiled and torn banknotes presented by the general public and exchange notes retaining more than **51%** of original surface area at **100%** face value.

2. Notes retaining between **51%** and **75%** surface area may be forwarded to Bangladesh Bank Cash Offices for verification within **7 working days**.

Yours faithfully,
**Md. Shamsuddin**
Director (DCM)`,
    body_original: `মহোদয়,

**বিষয়: ছেঁড়াফাটা, ময়লা ও পোড়া ব্যাংকনোট বিনিময় নীতিমালা প্রসঙ্গে।**

১। সকল তফসিলি ব্যাংকের শাখাকে সাধারণ জনগণের নিকট হতে ছেঁড়াফাটা ও ময়লা নোট গ্রহণ করতে হবে এবং মূল নোটের **৫১%**-এর বেশি অংশ অক্ষত থাকলে **১০০%** অভিহিত মূল্যে বিনিময় করতে হবে।

২। **৫১%** হতে **৭৫%** অংশ অক্ষত থাকা নোটসমূহ যাচাইয়ের জন্য **৭ কার্যদিবসের** মধ্যে বাংলাদেশ ব্যাংকের ক্যাশ অফিসে প্রেরণ করতে হবে।

বিনীত,
**মো. শামসুদ্দিন**
পরিচালক (ডিসিএম)`,
    summary_en: 'Obligates every bank branch to exchange soiled/mutilated notes retaining >51% surface area at 100% face value, escalating borderline notes within 7 working days.',
    key_points_en: [
      '100% face value exchange for notes retaining >51% area.',
      '7 working days escalation window for partial notes (51-75%).',
    ],
    annexures: [],
    topics: ['general-admin/operations-holidays'],
    tags: ['banknotes', 'mutilated notes', 'DCM', 'cash exchange'],
    applies_to: ['Scheduled Banks'],
    references: [],
    original_filename: 'dcm-circular-01-2022-sample.pdf',
  },
  {
    slug: 'dcm-circular-02-2024',
    key: { family: 'DCM', issuer: 'DCM', type: 'circular', number: 2, year: 2024 },
    memo_no: 'BB/DCM(Fake)/2024-0215',
    title_en: 'Counterfeit Currency Detection Machines and Branch Vault Security Standards',
    title_bn: null,
    date_issued: '2024-03-19',
    date_effective: '2024-04-01',
    original_language: 'en',
    addressees: ['All Scheduled Banks in Bangladesh'],
    signatory: { name: 'Md. Shamsuddin', designation: 'Director (DCM)' },
    body_en: `Dear Sir/Madam,

**Subject: Counterfeit Currency Detection Machines and Branch Vault Security Standards.**

1. Every urban and semi-urban bank branch must operate calibrated banknote sorting and counterfeit detection machines capable of authenticating **BDT 500** and **BDT 1,000** notes in real time.

2. Vault CCTV recordings must remain backed up off-site for at least **90 days**.

Yours faithfully,
**Md. Shamsuddin**
Director (DCM)`,
    body_original: `Dear Sir/Madam,

**Subject: Counterfeit Currency Detection Machines and Branch Vault Security Standards.**

1. Every urban and semi-urban bank branch must operate calibrated banknote sorting and counterfeit detection machines capable of authenticating **BDT 500** and **BDT 1,000** notes in real time.

2. Vault CCTV recordings must remain backed up off-site for at least **90 days**.

Yours faithfully,
**Md. Shamsuddin**
Director (DCM)`,
    summary_en: 'Mandates calibrated counterfeit detectors for BDT 500/1,000 notes in urban/semi-urban branches and 90-day off-site vault CCTV backup.',
    key_points_en: [
      'Real-time verification machines for BDT 500 and 1,000 notes.',
      '90-day off-site vault CCTV backup.',
    ],
    annexures: [],
    topics: ['general-admin/operations-holidays'],
    tags: ['counterfeit', 'vault security', 'CCTV', 'DCM'],
    applies_to: ['Scheduled Banks'],
    references: [],
    original_filename: 'dcm-circular-02-2024-sample.pdf',
  },
  {
    slug: 'dcm-circular-01-2025',
    key: { family: 'DCM', issuer: 'DCM', type: 'circular', number: 1, year: 2025 },
    memo_no: 'BB/DCM(Hours)/2025-0122',
    title_en: 'Bank Branch Operating Hours and Transaction Timings during Holy Ramadan',
    title_bn: 'পবিত্র রমজান মাসে ব্যাংক শাখার অফিস ও লেনদেন সময়সূচি প্রসঙ্গে।',
    date_issued: '2025-02-25',
    date_effective: '2025-03-02',
    original_language: 'bn',
    addressees: ['All Scheduled Banks and Financial Institutions'],
    signatory: { name: 'Md. Shamsuddin', designation: 'Director (DCM)' },
    body_en: `Dear Sir/Madam,

**Subject: Bank Branch Operating Hours and Transaction Timings during Holy Ramadan.**

1. During the month of Ramadan, scheduled bank customer transactions shall operate from **9:30 AM** to **2:30 PM**, with office hours continuing until **4:00 PM** and a **15-minute** midday prayer break.

2. Automated Teller Machines (ATMs), Point-of-Sale (POS), and digital banking channels must remain operational **24/7** throughout the holiday period.

Yours faithfully,
**Md. Shamsuddin**
Director (DCM)`,
    body_original: `মহোদয়,

**বিষয়: পবিত্র রমজান মাসে ব্যাংক শাখার অফিস ও লেনদেন সময়সূচি প্রসঙ্গে।**

১। পবিত্র রমজান মাসে তফসিলি ব্যাংকের গ্রাহক লেনদেন সকাল **৯:৩০** হতে দুপুর **২:৩০** পর্যন্ত চলবে এবং অফিস সময় বিকেল **৪:০০** পর্যন্ত (**১৫ মিনিটের** নামাজের বিরতিসহ) নির্ধারিত থাকবে।

২। এটিএম, পিওএস এবং ডিজিটাল ব্যাংকিং চ্যানেলসমূহ ছুটির সময় জুড়ে **২৪/৭** সচল রাখতে হবে।

বিনীত,
**মো. শামসুদ্দিন**
পরিচালক (ডিসিএম)`,
    summary_en: 'Sets Ramadan banking transaction hours (9:30 AM to 2:30 PM; office until 4:00 PM with 15-min break) and mandates 24/7 ATM/digital availability.',
    key_points_en: [
      'Customer hours 9:30 AM to 2:30 PM during Ramadan.',
      '24/7 ATM, POS, and digital channel uptime required.',
    ],
    annexures: [],
    topics: ['general-admin/operations-holidays'],
    tags: ['Ramadan', 'banking hours', 'ATM', 'DCM'],
    applies_to: ['Scheduled Banks', 'Finance Companies'],
    references: [],
    original_filename: 'dcm-circular-01-2025-sample.pdf',
  },
];
