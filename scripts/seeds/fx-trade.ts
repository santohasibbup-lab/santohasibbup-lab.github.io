import type { SeedInput } from './types.js';

export const FX_TRADE_SEEDS: SeedInput[] = [
  {
    slug: 'fepd-circular-08-2019',
    key: { family: 'FEPD', issuer: 'FE', type: 'circular', number: 8, year: 2019 },
    memo_no: 'BB/FEPD(FC)/2019-0814',
    title_en: 'Exporter Retention Quota (ERQ) and Resident Foreign Currency Deposit (RFCD) account limits',
    title_bn: null,
    date_issued: '2019-04-14',
    date_effective: '2019-04-14',
    original_language: 'en',
    addressees: ['All Authorized Dealers in Foreign Exchange in Bangladesh'],
    signatory: { name: 'Md. Abdul Mannan', designation: 'General Manager (FEPD)' },
    body_en: `Dear Sir/Madam,

**Subject: Exporter Retention Quota (ERQ) and Resident Foreign Currency Deposit (RFCD) account limits.**

1. In order to facilitate export-oriented businesses in meeting bona fide overseas expenses, exporters of ICT services may retain up to **70%** of net repatriated export proceeds in Exporter Retention Quota (ERQ) accounts.

2. Resident Bangladeshi nationals returning from abroad may deposit up to **USD 10,000** or equivalent foreign currency without declaration into RFCD accounts within **1 month** of arrival.

3. General foreign currency account reporting under **FE Circular No. 14, dated 12 May 2002** remains unchanged.

Yours faithfully,
**Md. Abdul Mannan**
General Manager (FEPD)`,
    body_original: `Dear Sir/Madam,

**Subject: Exporter Retention Quota (ERQ) and Resident Foreign Currency Deposit (RFCD) account limits.**

1. In order to facilitate export-oriented businesses in meeting bona fide overseas expenses, exporters of ICT services may retain up to **70%** of net repatriated export proceeds in Exporter Retention Quota (ERQ) accounts.

2. Resident Bangladeshi nationals returning from abroad may deposit up to **USD 10,000** or equivalent foreign currency without declaration into RFCD accounts within **1 month** of arrival.

3. General foreign currency account reporting under **FE Circular No. 14, dated 12 May 2002** remains unchanged.

Yours faithfully,
**Md. Abdul Mannan**
General Manager (FEPD)`,
    summary_en: 'Sets ERQ retention ceiling at 70% for ICT service exporters and RFCD non-declaration deposit cap at USD 10,000 within 1 month of arrival.',
    key_points_en: [
      '70% ERQ retention allowed for ICT service exporters.',
      'RFCD deposits up to USD 10,000 accepted within 1 month of arrival.',
      'Retains FE Circular No. 14 (2002) baseline FC reporting.',
    ],
    annexures: [],
    topics: ['foreign-exchange/fc-accounts', 'export/export-policy'],
    tags: ['ERQ', 'RFCD', 'foreign currency', 'retention quota'],
    applies_to: ['Authorized Dealers', 'Exporters'],
    references: [
      {
        raw_text: 'FE Circular No. 14, dated 12 May 2002',
        raw_text_en: 'FE Circular No. 14, dated 12 May 2002',
        relation: 'refers_to',
        target: { issuer: 'FE', type: 'circular', number: 14, year: 2002, date: '2002-05-12' },
        context_en: 'General foreign currency account reporting under FE Circular No. 14, dated 12 May 2002 remains unchanged.',
      },
    ],
    original_filename: 'fepd-circular-08-2019-sample.pdf',
  },
  {
    slug: 'fepd-circular-21-2024',
    key: { family: 'FEPD', issuer: 'FEPD', type: 'circular', number: 21, year: 2024 },
    memo_no: 'BB/FEPD(FC)/2024-2108',
    title_en: 'Revised ERQ retention ratios and electronic export policy procedures',
    title_bn: 'সংশোধিত ইআরকিউ ধারণ অনুপাত এবং ইলেকট্রনিক রপ্তানি নীতিমালা পদ্ধতি প্রসঙ্গে।',
    date_issued: '2024-06-20',
    date_effective: '2024-07-01',
    original_language: 'bn',
    addressees: ['All Authorized Dealers in Foreign Exchange in Bangladesh'],
    signatory: { name: 'Kazi Md. Shafiqul Islam', designation: 'Director (FEPD)' },
    body_en: `Dear Sir/Madam,

**Subject: Revised ERQ retention ratios and electronic export policy procedures.**

1. To deepen domestic foreign exchange liquidity while maintaining export competitiveness, **FE Circular No. 08, dated 14 April 2019** is hereby superseded with respect to retention quotas.

2. Software and ITES exporters may retain **35%** of net realized proceeds in ERQ accounts, while manufacturing exporters with at least **60%** domestic value addition may retain **30%**.

3. Export policy declarations (EXP forms) must be filed electronically prior to shipment and reconciled within **120 days** of realization.

Yours faithfully,
**Kazi Md. Shafiqul Islam**
Director (FEPD)`,
    body_original: `মহোদয়,

**বিষয়: সংশোধিত ইআরকিউ ধারণ অনুপাত এবং ইলেকট্রনিক রপ্তানি নীতিমালা পদ্ধতি প্রসঙ্গে।**

১। রপ্তানি সক্ষমতা বজায় রেখে অভ্যন্তরীণ বৈদেশিক মুদ্রার তারল্য বৃদ্ধির লক্ষ্যে ধারণ কোটার ক্ষেত্রে **এফই সার্কুলার নং-০৮, তারিখ: ১৪ এপ্রিল ২০১৯** এতদ্বারা প্রতিস্থাপিত হলো।

২। সফটওয়্যার ও আইটিইএস রপ্তানিকারকগণ নিট প্রত্যাবাসিত আয়ের **৩৫%** ইআরকিউ হিসাবে রাখতে পারবেন এবং ন্যূনতম **৬০%** দেশীয় মূল্য সংযোজনকারী উৎপাদনকারী রপ্তানিকারকগণ **৩০%** রাখতে পারবেন।

৩। রপ্তানি নীতিমালা ঘোষণা (ইএক্সপি ফরম) জাহাজীকরণের পূর্বে ইলেকট্রনিকভাবে দাখিল করতে হবে এবং আদায়ের **১২০ দিনের** মধ্যে সমন্বয় করতে হবে।

বিনীত,
**কাজী মো. শফিকুল ইসলাম**
পরিচালক (এফইপিডি)`,
    summary_en: 'Supersedes FE Circular No. 08 (2019), setting ERQ retention at 35% for software/ITES exporters and 30% for high value-added manufacturers, with 120-day EXP reconciliation.',
    key_points_en: [
      'Supersedes FE Circular No. 08 dated 14 April 2019.',
      'Sets ERQ limits to 35% (ICT) and 30% (60%+ value addition manufacturing).',
      'Mandates electronic EXP filing and 120-day reconciliation.',
    ],
    annexures: [],
    topics: ['foreign-exchange/fc-accounts', 'export/export-policy'],
    tags: ['ERQ', 'EXP', 'export policy', 'foreign currency'],
    applies_to: ['Authorized Dealers', 'Exporters'],
    references: [
      {
        raw_text: 'এফই সার্কুলার নং-০৮, তারিখ: ১৪ এপ্রিল ২০১৯',
        raw_text_en: 'FE Circular No. 08, dated 14 April 2019',
        relation: 'supersedes',
        target: { issuer: 'FE', type: 'circular', number: 8, year: 2019, date: '2019-04-14' },
        context_en: 'FE Circular No. 08, dated 14 April 2019 is hereby superseded with respect to retention quotas.',
      },
    ],
    original_filename: 'fepd-circular-21-2024-sample.pdf',
  },
  {
    slug: 'fepd-circular-05-2023',
    key: { family: 'FEPD', issuer: 'FEPD', type: 'circular', number: 5, year: 2023 },
    memo_no: 'BB/FEPD(Import)/2023-0519',
    title_en: 'Export Development Fund (EDF) interest rate and UPAS import financing terms',
    title_bn: null,
    date_issued: '2023-03-07',
    date_effective: '2023-03-07',
    original_language: 'en',
    addressees: ['All Authorized Dealers in Foreign Exchange in Bangladesh'],
    signatory: { name: 'Farida Yeasmin', designation: 'Director (FEPD)' },
    body_en: `Dear Sir/Madam,

**Subject: Export Development Fund (EDF) interest rate and UPAS import financing terms.**

1. To encourage market-based trade financing, the interest rate charged by Bangladesh Bank on Export Development Fund (EDF) loans to Authorized Dealer (AD) banks is revised to **4.50%** per annum, with a maximum spread of **1.50%** to eligible exporters.

2. Usance Payable at Sight (UPAS) import financing tenors for raw materials shall not exceed **180 days**, extended to **360 days** for capital machinery imports.

3. Banks must verify supplier credit pricing against SOFR plus **3.50%** benchmark ceilings.

Yours faithfully,
**Farida Yeasmin**
Director (FEPD)`,
    body_original: `Dear Sir/Madam,

**Subject: Export Development Fund (EDF) interest rate and UPAS import financing terms.**

1. To encourage market-based trade financing, the interest rate charged by Bangladesh Bank on Export Development Fund (EDF) loans to Authorized Dealer (AD) banks is revised to **4.50%** per annum, with a maximum spread of **1.50%** to eligible exporters.

2. Usance Payable at Sight (UPAS) import financing tenors for raw materials shall not exceed **180 days**, extended to **360 days** for capital machinery imports.

3. Banks must verify supplier credit pricing against SOFR plus **3.50%** benchmark ceilings.

Yours faithfully,
**Farida Yeasmin**
Director (FEPD)`,
    summary_en: 'Sets EDF pricing at 4.50% (plus max 1.50% bank spread), caps UPAS tenors at 180 days for raw materials and 360 days for capital machinery, and benchmarks supplier credit to SOFR + 3.50%.',
    key_points_en: [
      'EDF bank rate fixed at 4.50% with 1.50% max exporter spread.',
      'UPAS tenor capped at 180 days (raw materials) and 360 days (machinery).',
      'Supplier credit ceiling set at SOFR + 3.50%.',
    ],
    annexures: [],
    topics: ['import/import-financing', 'foreign-exchange/trade-transactions'],
    tags: ['EDF', 'UPAS', 'SOFR', 'import financing'],
    applies_to: ['Authorized Dealers', 'Importers', 'Exporters'],
    references: [],
    original_filename: 'fepd-circular-05-2023-sample.pdf',
  },
  {
    slug: 'fepd-circular-14-2025',
    key: { family: 'FEPD', issuer: 'FEPD', type: 'circular', number: 14, year: 2025 },
    memo_no: 'BB/FEPD(Remit)/2025-1409',
    title_en: 'Annual private travel, education, and cloud software outward remittance quotas',
    title_bn: 'বার্ষিক ব্যক্তিগত ভ্রমণ, শিক্ষা এবং ক্লাউড সফটওয়্যার বহির্মুখী রেমিট্যান্স কোটা প্রসঙ্গে।',
    date_issued: '2025-05-11',
    date_effective: '2025-05-15',
    original_language: 'bn',
    addressees: ['All Authorized Dealers in Foreign Exchange in Bangladesh'],
    signatory: { name: 'Kazi Md. Shafiqul Islam', designation: 'Director (FEPD)' },
    body_en: `Dear Sir/Madam,

**Subject: Annual private travel, education, and cloud software outward remittance quotas.**

1. The annual private foreign travel quota remains **USD 12,000** per adult passenger, verifiable electronically against passport endorsements and international card records.

2. Bona fide overseas student tuition fees may be remitted directly to accredited institutions upon submission of invoice and admission confirmation, without prior Bangladesh Bank approval.

3. Registered IT companies may remit up to **USD 50,000** annually for cloud hosting, API subscriptions, and software licenses using corporate international cards subject to quarterly tax deduction verification.

Yours faithfully,
**Kazi Md. Shafiqul Islam**
Director (FEPD)`,
    body_original: `মহোদয়,

**বিষয়: বার্ষিক ব্যক্তিগত ভ্রমণ, শিক্ষা এবং ক্লাউড সফটওয়্যার বহির্মুখী রেমিট্যান্স কোটা প্রসঙ্গে।**

১। প্রত্যেক প্রাপ্তবয়স্ক যাত্রীর জন্য বার্ষিক ব্যক্তিগত বৈদেশিক ভ্রমণ কোটা **১২,০০০ মার্কিন ডলার** অপরিবর্তিত রয়েছে, যা পাসপোর্ট এনডোর্সমেন্ট ও আন্তর্জাতিক কার্ড রেকর্ডের মাধ্যমে ইলেকট্রনিকভাবে যাচাইযোগ্য।

২। প্রকৃত বিদেশগামী শিক্ষার্থীদের টিউশন ফি ইনভয়েস ও ভর্তি নিশ্চিতকরণ দাখিল সাপেক্ষে বাংলাদেশ ব্যাংকের পূর্বানুমোদন ছাড়াই অনুমোদিত প্রতিষ্ঠানে সরাসরি প্রেরণ করা যাবে।

৩। নিবন্ধিত আইটি প্রতিষ্ঠানসমূহ ত্রৈমাসিক কর কর্তন যাচাই সাপেক্ষে কর্পোরেট আন্তর্জাতিক কার্ডের মাধ্যমে ক্লাউড হোস্টিং, এপিআই সাবস্ক্রিপশন এবং সফটওয়্যার লাইসেন্সের জন্য বার্ষিক সর্বোচ্চ **৫০,০০০ মার্কিন ডলার** প্রেরণ করতে পারবে।

বিনীত,
**কাজী মো. শফিকুল ইসলাম**
পরিচালক (এফইপিডি)`,
    summary_en: 'Reiterates the USD 12,000 annual travel quota, streamlines overseas tuition remittances, and grants IT firms up to USD 50,000/year for cloud and software outward remittances.',
    key_points_en: [
      'Annual private travel quota maintained at USD 12,000 per adult.',
      'Direct overseas tuition remittance permitted with admission docs.',
      'USD 50,000 annual corporate card limit for IT cloud/software expenses.',
    ],
    annexures: [],
    topics: ['remittance/outward', 'foreign-exchange/trade-transactions'],
    tags: ['outward remittance', 'travel quota', 'tuition', 'cloud software'],
    applies_to: ['Authorized Dealers', 'Scheduled Banks'],
    references: [],
    original_filename: 'fepd-circular-14-2025-sample.pdf',
  },
  {
    slug: 'fepd-circular-09-2026',
    key: { family: 'FEPD', issuer: 'FEPD', type: 'circular', number: 9, year: 2026 },
    memo_no: 'BB/FEPD(FDI)/2026-0903',
    title_en: 'Streamlined dividend repatriation and private-sector external borrowing reporting',
    title_bn: null,
    date_issued: '2026-02-16',
    date_effective: '2026-03-01',
    original_language: 'en',
    addressees: ['All Authorized Dealers in Foreign Exchange in Bangladesh'],
    signatory: { name: 'Kazi Md. Shafiqul Islam', designation: 'Director (FEPD)' },
    body_en: `Dear Sir/Madam,

**Subject: Streamlined dividend repatriation and private-sector external borrowing reporting.**

1. Authorized Dealer (AD) banks may process post-tax dividend remittances to non-resident equity investors within **30 days** of submission of audited financial statements and tax clearance certificates.

2. Private-sector medium- and long-term external borrowings exceeding **USD 5 million** require registration on the Bangladesh Bank online External Debt Portal with semi-annual repayment schedules.

3. This directive complements foreign currency account operations set out in **FEPD Circular No. 21, dated 20 June 2024**.

Yours faithfully,
**Kazi Md. Shafiqul Islam**
Director (FEPD)`,
    body_original: `Dear Sir/Madam,

**Subject: Streamlined dividend repatriation and private-sector external borrowing reporting.**

1. Authorized Dealer (AD) banks may process post-tax dividend remittances to non-resident equity investors within **30 days** of submission of audited financial statements and tax clearance certificates.

2. Private-sector medium- and long-term external borrowings exceeding **USD 5 million** require registration on the Bangladesh Bank online External Debt Portal with semi-annual repayment schedules.

3. This directive complements foreign currency account operations set out in **FEPD Circular No. 21, dated 20 June 2024**.

Yours faithfully,
**Kazi Md. Shafiqul Islam**
Director (FEPD)`,
    summary_en: 'Sets a 30-day turnaround for post-tax FDI dividend repatriation and requires External Debt Portal registration for private external loans above USD 5 million.',
    key_points_en: [
      '30-day AD bank processing target for post-tax FDI dividends.',
      'External Debt Portal registration required above USD 5 million.',
      'References FEPD Circular No. 21 (2024).',
    ],
    annexures: [],
    topics: ['foreign-exchange/fdi-external-borrowing'],
    tags: ['FDI', 'dividend repatriation', 'external borrowing', 'debt portal'],
    applies_to: ['Authorized Dealers', 'Scheduled Banks'],
    references: [
      {
        raw_text: 'FEPD Circular No. 21, dated 20 June 2024',
        raw_text_en: 'FEPD Circular No. 21, dated 20 June 2024',
        relation: 'refers_to',
        target: { issuer: 'FEPD', type: 'circular', number: 21, year: 2024, date: '2024-06-20' },
        context_en: 'This directive complements foreign currency account operations set out in FEPD Circular No. 21, dated 20 June 2024.',
      },
    ],
    original_filename: 'fepd-circular-09-2026-sample.pdf',
  },
  {
    slug: 'feod-circular-02-2022',
    key: { family: 'FEOD', issuer: 'FEOD', type: 'circular', number: 2, year: 2022 },
    memo_no: 'BB/FEOD(EXP)/2022-0218',
    title_en: 'Monitoring of overdue EXP export bills and repatriation extensions',
    title_bn: null,
    date_issued: '2022-08-24',
    date_effective: '2022-09-01',
    original_language: 'en',
    addressees: ['All Authorized Dealers in Foreign Exchange in Bangladesh'],
    signatory: { name: 'Nasreen Akhter', designation: 'Director (FEOD)' },
    body_en: `Dear Sir/Madam,

**Subject: Monitoring of overdue EXP export bills and repatriation extensions.**

1. Export proceeds must normally be repatriated within **120 days** from the date of shipment under the Foreign Exchange Regulation Act, 1947.

2. Authorized Dealer (AD) banks must submit monthly overdue EXP schedules to FEOD by the **10th working day** of the following month for bills remaining unrealized beyond **120 days**.

3. General export declaration instructions remain aligned with **FE Circular No. 14, dated 12 May 2002**.

Yours faithfully,
**Nasreen Akhter**
Director (FEOD)`,
    body_original: `Dear Sir/Madam,

**Subject: Monitoring of overdue EXP export bills and repatriation extensions.**

1. Export proceeds must normally be repatriated within **120 days** from the date of shipment under the Foreign Exchange Regulation Act, 1947.

2. Authorized Dealer (AD) banks must submit monthly overdue EXP schedules to FEOD by the **10th working day** of the following month for bills remaining unrealized beyond **120 days**.

3. General export declaration instructions remain aligned with **FE Circular No. 14, dated 12 May 2002**.

Yours faithfully,
**Nasreen Akhter**
Director (FEOD)`,
    summary_en: 'Reinforces the 120-day export proceeds repatriation rule and requires monthly overdue EXP reporting by the 10th working day of each month.',
    key_points_en: [
      '120-day standard export realization window under FER Act 1947.',
      'Monthly overdue EXP filings due by the 10th working day.',
      'Aligned with FE Circular No. 14 (2002).',
    ],
    annexures: [],
    topics: ['export/export-proceeds', 'general-admin/regulatory-returns'],
    tags: ['EXP', 'overdue export bills', 'repatriation', 'FEOD'],
    applies_to: ['Authorized Dealers', 'Exporters'],
    references: [
      {
        raw_text: 'FE Circular No. 14, dated 12 May 2002',
        raw_text_en: 'FE Circular No. 14, dated 12 May 2002',
        relation: 'refers_to',
        target: { issuer: 'FE', type: 'circular', number: 14, year: 2002, date: '2002-05-12' },
        context_en: 'General export declaration instructions remain aligned with FE Circular No. 14, dated 12 May 2002.',
      },
    ],
    original_filename: 'feod-circular-02-2022-sample.pdf',
  },
  {
    slug: 'feod-circular-07-2025',
    key: { family: 'FEOD', issuer: 'FEOD', type: 'circular', number: 7, year: 2025 },
    memo_no: 'BB/FEOD(PRC)/2025-0710',
    title_en: 'Automated wage earners and service remittance PRC reporting portal',
    title_bn: 'প্রবাসী আয় ও সেবা রেমিট্যান্সের স্বয়ংক্রিয় পিআরসি প্রতিবেদন পোর্টাল প্রসঙ্গে।',
    date_issued: '2025-10-08',
    date_effective: '2025-11-01',
    original_language: 'bn',
    addressees: ['All Authorized Dealers in Foreign Exchange in Bangladesh'],
    signatory: { name: 'Nasreen Akhter', designation: 'Director (FEOD)' },
    body_en: `Dear Sir/Madam,

**Subject: Automated wage earners and service remittance PRC reporting portal.**

1. Building upon **FEOD Circular No. 03, dated 12 September 2024**, Authorized Dealer (AD) banks shall issue digitally signed QR-verifiable Proceeds Realization Certificates (e-PRCs) for inward wage earners and service export remittances within **48 hours** of credit.

2. Overdue reporting exception alerts exceeding **10 days** shall automatically notify compliance officers via the FEOD dashboard.

3. This directive takes effect from 01 November 2025.

Yours faithfully,
**Nasreen Akhter**
Director (FEOD)`,
    body_original: `মহোদয়,

**বিষয়: প্রবাসী আয় ও সেবা রেমিট্যান্সের স্বয়ংক্রিয় পিআরসি প্রতিবেদন পোর্টাল প্রসঙ্গে।**

১। **এফইওডি সার্কুলার নং-০৩, তারিখ: ১২ সেপ্টেম্বর ২০২৪**-এর ধারাবাহিকতায় অনুমোদিত ডিলার (এডি) ব্যাংকসমূহ আগত প্রবাসী আয় ও সেবা রপ্তানি রেমিট্যান্স জমার **৪৮ ঘণ্টার** মধ্যে ডিজিটালভাবে স্বাক্ষরিত কিউআর যাচাইযোগ্য প্রত্যাবাসন সনদ (ই-পিআরসি) ইস্যু করবে।

২। **১০ দিনের** অধিক বিলম্বিত প্রতিবেদনের ব্যতিক্রম সতর্কবার্তা এফইওডি ড্যাশবোর্ডের মাধ্যমে স্বয়ংক্রিয়ভাবে কমপ্লায়েন্স কর্মকর্তাদের নিকট প্রেরিত হবে।

৩। এই নির্দেশনা ০১ নভেম্বর ২০২৫ তারিখ হতে কার্যকর হবে।

বিনীত,
**নাসরীন আক্তার**
পরিচালক (এফইওডি)`,
    summary_en: 'Continues FEOD Circular No. 03 (2024), mandating QR-verifiable e-PRCs within 48 hours for inward wage earner and service export remittances.',
    key_points_en: [
      'Continues FEOD Circular No. 03 (2024).',
      '48-hour SLA for QR-verifiable e-PRC issuance.',
      'Automated exception alerts after 10 days of reporting delay.',
    ],
    annexures: [],
    topics: ['remittance/inward', 'export/export-proceeds'],
    tags: ['e-PRC', 'QR verification', 'inward remittance', 'FEOD'],
    applies_to: ['Authorized Dealers', 'Scheduled Banks'],
    references: [
      {
        raw_text: 'এফইওডি সার্কুলার নং-০৩, তারিখ: ১২ সেপ্টেম্বর ২০২৪',
        raw_text_en: 'FEOD Circular No. 03, dated 12 September 2024',
        relation: 'in_continuation_of',
        target: { issuer: 'FEOD', type: 'circular', number: 3, year: 2024, date: '2024-09-12' },
        context_en: 'Building upon FEOD Circular No. 03, dated 12 September 2024, AD banks shall issue QR-verifiable e-PRCs within 48 hours.',
      },
    ],
    original_filename: 'feod-circular-07-2025-sample.pdf',
  },
];
