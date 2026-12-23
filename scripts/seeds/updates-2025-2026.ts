import type { SeedInput } from './types.js';

// Up-to-date 2025-2026 regulatory expansion pack: 2 circulars per department across all 18 families (36 total).
// Grounded in real 2025-2026 Bangladesh Bank regulatory milestones (honestly badged as specimen text until official PDFs are attached).
export const UPDATES_2025_2026_SEEDS: SeedInput[] = [
  // --- FEPD (2) ---
  {
    slug: 'fepd-circular-28-2025',
    key: { family: 'FEPD', issuer: 'FEPD', type: 'circular', number: 28, year: 2025 },
    memo_no: 'BB/FEPD(Export)/2025-2814',
    title_en: 'FY 2025-26 Export Subsidy and Cash Incentive Documentation and Audit Guidelines',
    title_bn: '২০২৫-২৬ অর্থবছরের রপ্তানি ভর্তুকি ও নগদ সহায়তা নথিপত্র এবং নিরীক্ষা নির্দেশিকা প্রসঙ্গে।',
    date_issued: '2025-07-10',
    date_effective: '2025-07-01',
    original_language: 'bn',
    addressees: ['All Authorized Dealers in Foreign Exchange in Bangladesh'],
    signatory: { name: 'Kazi Md. Shafiqul Islam', designation: 'Director (FEPD)' },
    body_en: `Dear Sir/Madam,

**Subject: FY 2025-26 Export Subsidy and Cash Incentive Documentation and Audit Guidelines.**

1. For shipments made during FY **2025-26**, Authorized Dealer (AD) banks shall disburse export subsidies and cash incentives strictly against verified net FOB export proceeds realized through formal banking channels.

2. Claims exceeding **BDT 500,000** must undergo pre-disbursement external verification by enlisted CMA or CA firms in line with **FEPD Circular Letter No. 12, dated 22 September 2021**.

3. Complete claim files including PRC, EXP, customs bill of export, and bank certification must be retained for **5 years**.

Yours faithfully,
**Kazi Md. Shafiqul Islam**
Director (FEPD)`,
    body_original: `মহোদয়,

**বিষয়: ২০২৫-২৬ অর্থবছরের রপ্তানি ভর্তুকি ও নগদ সহায়তা নথিপত্র এবং নিরীক্ষা নির্দেশিকা প্রসঙ্গে।**

১। **২০২৫-২৬** অর্থবছরে জাহাজীকৃত পণ্যের ক্ষেত্রে অনুমোদিত ডিলার (এডি) ব্যাংকসমূহ বৈধ ব্যাংকিং চ্যানেলে আদায়কৃত যাচাইকৃত নিট এফওবি রপ্তানি আয়ের বিপরীতে রপ্তানি ভর্তুকি ও নগদ সহায়তা ছাড় করবে।

২। **৫০০,০০০ টাকার** অধিক মূল্যের দাবিসমূহ **এফইপিডি সার্কুলার লেটার নং-১২, তারিখ: ২২ সেপ্টেম্বর ২০২১** অনুসরণে তালিকাভুক্ত সিএমএ বা সিএ ফার্ম দ্বারা প্রাক-ছাড় নিরীক্ষা করতে হবে।

৩। পিআরসি, ইএক্সপি, কাস্টমস বিল অব এক্সপোর্ট এবং ব্যাংক প্রত্যয়নসহ সম্পূর্ণ দাবির নথি **৫ বছর** সংরক্ষণ করতে হবে।

বিনীত,
**কাজী মো. শফিকুল ইসলাম**
পরিচালক (এফইপিডি)`,
    summary_en: 'Sets FY 2025-26 cash incentive disbursement, 5-year record retention, and pre-disbursement external audit rules referencing FEPD Circular Letter No. 12 (2021).',
    key_points_en: [
      'FY 2025-26 export subsidy rules tied to verified net FOB proceeds.',
      'Pre-disbursement audit required above BDT 500,000 per FEPD CL 12 (2021).',
      '5-year archival retention of PRC, EXP, and customs export records.',
    ],
    annexures: [],
    topics: ['export/cash-incentive', 'export/export-proceeds'],
    tags: ['FY 2025-26', 'cash incentive', 'export subsidy', 'FEPD'],
    applies_to: ['Authorized Dealers', 'Exporters'],
    references: [
      {
        raw_text: 'এফইপিডি সার্কুলার লেটার নং-১২, তারিখ: ২২ সেপ্টেম্বর ২০২১',
        raw_text_en: 'FEPD Circular Letter No. 12, dated 22 September 2021',
        relation: 'refers_to',
        target: { issuer: 'FEPD', type: 'circular-letter', number: 12, year: 2021, date: '2021-09-22' },
        context_en: 'Claims exceeding BDT 500,000 must follow FEPD Circular Letter No. 12, dated 22 September 2021.',
      },
    ],
    original_filename: 'fepd-circular-28-2025-sample.pdf',
  },
  {
    slug: 'fepd-1-circular-17-2026',
    key: { family: 'FEPD', issuer: 'FEPD-1', type: 'circular', number: 17, year: 2026 },
    memo_no: 'BB/FEPD-1(Export)/2026-1709',
    title_en: 'FY 2026-27 Alternative Cash Assistance at 5.00% for Domestic Textile Exporters',
    title_bn: '২০২৬-২৭ অর্থবছরে দেশীয় বস্ত্র রপ্তানিকারকদের জন্য ৫.০০% হারে বিকল্প নগদ সহায়তা প্রসঙ্গে।',
    date_issued: '2026-07-08',
    date_effective: '2026-07-01',
    original_language: 'bn',
    addressees: ['All Authorized Dealers in Foreign Exchange in Bangladesh'],
    signatory: { name: 'Kazi Md. Shafiqul Islam', designation: 'Director (FEPD-1)' },
    body_en: `Dear Sir/Madam,

**Subject: FY 2026-27 Alternative Cash Assistance at 5.00% for Domestic Textile Exporters.**

1. Under the reorganized Foreign Exchange Policy Department-1 (**FEPD-1**, effective 01 January 2026), alternative cash assistance for export-oriented domestic yarn and fabric textile exporters is set at **5.00%** for FY **2026-27** shipments.

2. Documentation rules issued in **FEPD Circular No. 28, dated 10 July 2025** are hereby superseded for FY **2026-27** textile claims, while independent audit compliance continues.

3. Applications must be lodged within **180 days** of realization of net export proceeds.

Yours faithfully,
**Kazi Md. Shafiqul Islam**
Director (FEPD-1)`,
    body_original: `মহোদয়,

**বিষয়: ২০২৬-২৭ অর্থবছরে দেশীয় বস্ত্র রপ্তানিকারকদের জন্য ৫.০০% হারে বিকল্প নগদ সহায়তা প্রসঙ্গে।**

১। পুনর্গঠিত বৈদেশিক মুদ্রা নীতি বিভাগ-১ (**এফইপিডি-১**, ০১ জানুয়ারি ২০২৬ হতে কার্যকর)-এর অধীনে **২০২৬-২৭** অর্থবছরের জাহাজীকরণের জন্য দেশীয় সুতা ও কাপড় ব্যবহারকারী বস্ত্র রপ্তানিকারকদের বিকল্প নগদ সহায়তা **৫.০০%** নির্ধারণ করা হলো।

২। **২০২৬-২৭** অর্থবছরের বস্ত্র খাতের দাবির ক্ষেত্রে **এফইপিডি সার্কুলার নং-২৮, তারিখ: ১০ জুলাই ২০২৫** এতদ্বারা প্রতিস্থাপিত হলো; তবে স্বতন্ত্র নিরীক্ষা বাধ্যবাধকতা বহাল থাকবে।

৩। নিট রপ্তানি আয় আদায়ের **১৮০ দিনের** মধ্যে আবেদন দাখিল করতে হবে।

বিনীত,
**কাজী মো. শফিকুল ইসলাম**
পরিচালক (এফইপিডি-১)`,
    summary_en: 'Issued under the reorganized FEPD-1 (split effective Jan 2026), setting 5.00% FY 2026-27 alternative cash assistance for domestic yarn/fabric exporters and superseding FEPD Circular No. 28 (2025) for textile claims.',
    key_points_en: [
      'Reflects Jan 2026 FEPD-1 / FEPD-2 reorganization.',
      '5.00% alternative cash assistance for domestic textile inputs in FY 2026-27.',
      'Supersedes FEPD Circular No. 28 (2025) for FY 2026-27 textile claims.',
    ],
    annexures: [],
    topics: ['export/cash-incentive', 'export/export-policy'],
    tags: ['FEPD-1', 'FY 2026-27', 'textile', 'cash assistance', 'BTMA'],
    applies_to: ['Authorized Dealers', 'Exporters'],
    references: [
      {
        raw_text: 'এফইপিডি সার্কুলার নং-২৮, তারিখ: ১০ জুলাই ২০২৫',
        raw_text_en: 'FEPD Circular No. 28, dated 10 July 2025',
        relation: 'supersedes',
        target: { issuer: 'FEPD', type: 'circular', number: 28, year: 2025, date: '2025-07-10' },
        context_en: 'FEPD Circular No. 28, dated 10 July 2025 is superseded for FY 2026-27 textile claims.',
      },
    ],
    original_filename: 'fepd-1-circular-17-2026-sample.pdf',
  },

  // --- BRPD (2) ---
  {
    slug: 'brpd-circular-letter-22-2025',
    key: { family: 'BRPD', issuer: 'BRPD', type: 'circular-letter', number: 22, year: 2025 },
    memo_no: 'BB/BRPD(P-1)/2025-2210',
    title_en: 'General Provision Concession at 0.50% for Unclassified Agricultural and CMSME Credits',
    title_bn: 'অশ্রেণিকৃত স্বল্পমেয়াদী কৃষি ও সিএমএসএমই ঋণের বিপরীতে ০.৫০% সাধারণ প্রভিশন সুবিধা প্রসঙ্গে।',
    date_issued: '2025-10-16',
    date_effective: '2025-10-16',
    original_language: 'bn',
    addressees: ['Managing Directors/CEOs of All Scheduled Banks in Bangladesh'],
    signatory: { name: 'Mohammad Shahriar Siddiqui', designation: 'Director (BRPD)' },
    body_en: `Dear Sir/Madam,

**Subject: General Provision Concession at 0.50% for Unclassified Agricultural and CMSME Credits.**

1. Partially amending **BRPD Master Circular No. 15, dated 27 November 2024**, the general provision requirement for unclassified (Standard and SMA) short-term agricultural credits and cottage, micro, and small (CMS) enterprise loans is reduced to **0.50%**.

2. Standard general provisioning rates remain **1%** for other general corporate loans and **5%** for general SMA exposures.

Yours faithfully,
**Mohammad Shahriar Siddiqui**
Director (BRPD)`,
    body_original: `মহোদয়,

**বিষয়: অশ্রেণিকৃত স্বল্পমেয়াদী কৃষি ও সিএমএসএমই ঋণের বিপরীতে ০.৫০% সাধারণ প্রভিশন সুবিধা প্রসঙ্গে।**

১। **বিআরপিডি মাস্টার সার্কুলার নং-১৫, তারিখ: ২৭ নভেম্বর ২০২৪** আংশিক সংশোধন করে অশ্রেণিকৃত (স্ট্যান্ডার্ড ও এসএমএ) স্বল্পমেয়াদী কৃষি ঋণ এবং কুটির, মাইক্রো ও ক্ষুদ্র (সিএমএস) উদ্যোগ ঋণের সাধারণ প্রভিশন হার **০.৫০%** নির্ধারণ করা হলো।

২। অন্যান্য সাধারণ কর্পোরেট ঋণের জন্য **১%** এবং সাধারণ এসএমএ ঋণের জন্য **৫%** সাধারণ প্রভিশন হার অপরিবর্তিত থাকবে।

বিনীত,
**মোহাম্মদ শাহরিয়ার সিদ্দিকী**
পরিচালক (বিআরপিডি)`,
    summary_en: 'Partially amends BRPD Master Circular No. 15 (2024) to lower general provisioning on unclassified short-term agricultural and CMS enterprise loans to 0.50%.',
    key_points_en: [
      '0.50% general provision on unclassified agri and CMS loans.',
      'Retains 1% Standard and 5% SMA general provision for corporate loans.',
    ],
    annexures: [],
    topics: ['prudential-regulation/loan-classification', 'credit-refinance/cmsme'],
    tags: ['general provision', '0.50%', 'CMSME', 'agricultural credit', 'BRPD'],
    applies_to: ['Scheduled Banks'],
    references: [
      {
        raw_text: 'বিআরপিডি মাস্টার সার্কুলার নং-১৫, তারিখ: ২৭ নভেম্বর ২০২৪',
        raw_text_en: 'BRPD Master Circular No. 15, dated 27 November 2024',
        relation: 'partially_amends',
        target: { issuer: 'BRPD', type: 'master-circular', number: 15, year: 2024, date: '2024-11-27' },
        context_en: 'Partially amending BRPD Master Circular No. 15, dated 27 November 2024, general provision for agri and CMS loans is reduced to 0.50%.',
      },
    ],
    original_filename: 'brpd-circular-letter-22-2025-sample.pdf',
  },
  {
    slug: 'brpd-circular-letter-29-2025',
    key: { family: 'BRPD', issuer: 'BRPD', type: 'circular-letter', number: 29, year: 2025 },
    memo_no: 'BB/BRPD(P-1)/2025-2918',
    title_en: 'Extension of 0.50% General Provision Relief through 31 December 2026',
    title_bn: null,
    date_issued: '2025-12-22',
    date_effective: '2026-01-01',
    original_language: 'en',
    addressees: ['Managing Directors/CEOs of All Scheduled Banks in Bangladesh'],
    signatory: { name: 'Mohammad Shahriar Siddiqui', designation: 'Director (BRPD)' },
    body_en: `Dear Sir/Madam,

**Subject: Extension of 0.50% General Provision Relief through 31 December 2026.**

1. In continuation of **BRPD Circular Letter No. 22, dated 16 October 2025**, the concessional **0.50%** general provision rate for unclassified short-term agricultural and CMS enterprise loans shall remain effective through **31 December 2026**.

2. Scheduled banks must disclose total provisioning relief availed in the notes to quarterly and annual audited financial statements.

Yours faithfully,
**Mohammad Shahriar Siddiqui**
Director (BRPD)`,
    body_original: `Dear Sir/Madam,

**Subject: Extension of 0.50% General Provision Relief through 31 December 2026.**

1. In continuation of **BRPD Circular Letter No. 22, dated 16 October 2025**, the concessional **0.50%** general provision rate for unclassified short-term agricultural and CMS enterprise loans shall remain effective through **31 December 2026**.

2. Scheduled banks must disclose total provisioning relief availed in the notes to quarterly and annual audited financial statements.

Yours faithfully,
**Mohammad Shahriar Siddiqui**
Director (BRPD)`,
    summary_en: 'Continues BRPD Circular Letter No. 22 (2025), extending the 0.50% general provision rate for unclassified agri and CMS loans through 31 December 2026.',
    key_points_en: [
      'Extends 0.50% agri and CMS provision relief until 31 December 2026.',
      'Requires disclosure in quarterly and annual audited financial statements.',
    ],
    annexures: [],
    topics: ['prudential-regulation/loan-classification'],
    tags: ['provisioning relief', '2026', 'CMSME', 'agriculture', 'BRPD'],
    applies_to: ['Scheduled Banks'],
    references: [
      {
        raw_text: 'BRPD Circular Letter No. 22, dated 16 October 2025',
        raw_text_en: 'BRPD Circular Letter No. 22, dated 16 October 2025',
        relation: 'in_continuation_of',
        target: { issuer: 'BRPD', type: 'circular-letter', number: 22, year: 2025, date: '2025-10-16' },
        context_en: 'In continuation of BRPD Circular Letter No. 22, dated 16 October 2025, the 0.50% provision rate stays effective through 31 December 2026.',
      },
    ],
    original_filename: 'brpd-circular-letter-29-2025-sample.pdf',
  },

  // --- MPD (2) ---
  {
    slug: 'mpd-circular-04-2026',
    key: { family: 'MPD', issuer: 'MPD', type: 'circular', number: 4, year: 2026 },
    memo_no: 'BB/MPD(Policy)/2026-0412',
    title_en: 'Policy Rate Reduction: Repo Rate Lowered 50 bps to 9.50%, SLF 11.00%, SDF 7.50%',
    title_bn: null,
    date_issued: '2026-08-19',
    date_effective: '2026-08-20',
    original_language: 'en',
    addressees: ['All Scheduled Banks and Primary Dealers in Bangladesh'],
    signatory: { name: 'Dr. Mahmudur Rahman', designation: 'Executive Director (MPD)' },
    body_en: `Dear Sir/Madam,

**Subject: Policy Rate Reduction: Repo Rate Lowered 50 bps to 9.50%, SLF 11.00%, SDF 7.50%.**

1. Superseding **MPD Circular No. 02, dated 18 February 2025**, the Monetary Policy Committee has reduced the overnight Policy Repo Rate by **50 basis points** from **10.00%** to **9.50%** per annum.

2. The Standing Lending Facility (SLF) upper bound stands at **11.00%**, the Standing Deposit Facility (SDF) lower bound at **7.50%**, and the statutory Bank Rate remains at **4.00%**.

Yours faithfully,
**Dr. Mahmudur Rahman**
Executive Director (MPD)`,
    body_original: `Dear Sir/Madam,

**Subject: Policy Rate Reduction: Repo Rate Lowered 50 bps to 9.50%, SLF 11.00%, SDF 7.50%.**

1. Superseding **MPD Circular No. 02, dated 18 February 2025**, the Monetary Policy Committee has reduced the overnight Policy Repo Rate by **50 basis points** from **10.00%** to **9.50%** per annum.

2. The Standing Lending Facility (SLF) upper bound stands at **11.00%**, the Standing Deposit Facility (SDF) lower bound at **7.50%**, and the statutory Bank Rate remains at **4.00%**.

Yours faithfully,
**Dr. Mahmudur Rahman**
Executive Director (MPD)`,
    summary_en: 'Supersedes MPD Circular No. 02 (2025) with a 50 bps policy rate cut: Repo 9.50%, SLF 11.00%, SDF 7.50%, Bank Rate 4.00%.',
    key_points_en: [
      'First 50 bps Repo cut from 10.00% to 9.50%.',
      'SLF set at 11.00%, SDF at 7.50%, Bank Rate at 4.00%.',
    ],
    annexures: [],
    topics: ['debt-monetary/policy-rates', 'prudential-regulation/interest-rate'],
    tags: ['repo rate', '9.50%', 'SLF', 'SDF', 'MPD'],
    applies_to: ['Scheduled Banks', 'Primary Dealers'],
    references: [
      {
        raw_text: 'MPD Circular No. 02, dated 18 February 2025',
        raw_text_en: 'MPD Circular No. 02, dated 18 February 2025',
        relation: 'supersedes',
        target: { issuer: 'MPD', type: 'circular', number: 2, year: 2025, date: '2025-02-18' },
        context_en: 'Superseding MPD Circular No. 02, dated 18 February 2025, the Policy Repo Rate is reduced to 9.50%.',
      },
    ],
    original_filename: 'mpd-circular-04-2026-sample.pdf',
  },
  {
    slug: 'mpd-circular-06-2026',
    key: { family: 'MPD', issuer: 'MPD', type: 'circular', number: 6, year: 2026 },
    memo_no: 'BB/MPD(OMO)/2026-0608',
    title_en: 'H2 FY 2026-27 Open Market Operations and Liquidity Management Framework',
    title_bn: null,
    date_issued: '2026-12-03',
    date_effective: '2026-12-06',
    original_language: 'en',
    addressees: ['All Scheduled Banks and Primary Dealers'],
    signatory: { name: 'Dr. Mahmudur Rahman', designation: 'Executive Director (MPD)' },
    body_en: `Dear Sir/Madam,

**Subject: H2 FY 2026-27 Open Market Operations and Liquidity Management Framework.**

1. Supporting the interest rate corridor established under **MPD Circular No. 04, dated 19 August 2026**, weekly 7-day and 14-day repo auctions will be conducted on Tuesdays to align overnight call money rates near **9.50%**.

2. Banks must maintain transparent intraday liquidity buffers to minimize end-of-day SLF borrowing spikes.

Yours faithfully,
**Dr. Mahmudur Rahman**
Executive Director (MPD)`,
    body_original: `Dear Sir/Madam,

**Subject: H2 FY 2026-27 Open Market Operations and Liquidity Management Framework.**

1. Supporting the interest rate corridor established under **MPD Circular No. 04, dated 19 August 2026**, weekly 7-day and 14-day repo auctions will be conducted on Tuesdays to align overnight call money rates near **9.50%**.

2. Banks must maintain transparent intraday liquidity buffers to minimize end-of-day SLF borrowing spikes.

Yours faithfully,
**Dr. Mahmudur Rahman**
Executive Director (MPD)`,
    summary_en: 'Schedules weekly 7-day and 14-day repo auctions to steer overnight call money rates near the 9.50% policy rate from MPD Circular No. 04 (2026).',
    key_points_en: [
      'Weekly Tuesday 7-day and 14-day repo auctions.',
      'Anchors overnight call money rate near 9.50%.',
    ],
    annexures: [],
    topics: ['debt-monetary/policy-rates'],
    tags: ['open market operations', 'repo auction', 'liquidity', 'MPD'],
    applies_to: ['Scheduled Banks', 'Primary Dealers'],
    references: [
      {
        raw_text: 'MPD Circular No. 04, dated 19 August 2026',
        raw_text_en: 'MPD Circular No. 04, dated 19 August 2026',
        relation: 'refers_to',
        target: { issuer: 'MPD', type: 'circular', number: 4, year: 2026, date: '2026-08-19' },
        context_en: 'Supporting the interest rate corridor under MPD Circular No. 04, dated 19 August 2026.',
      },
    ],
    original_filename: 'mpd-circular-06-2026-sample.pdf',
  },

  // --- DOS (2) ---
  {
    slug: 'dos-circular-03-2025',
    key: { family: 'DOS', issuer: 'DOS', type: 'circular', number: 3, year: 2025 },
    memo_no: 'BB/DOS(Div)/2025-0314',
    title_en: 'Dividend Declaration Policy for Scheduled Banks Linked to CRAR and NPL Ratio',
    title_bn: null,
    date_issued: '2025-03-19',
    date_effective: '2025-03-19',
    original_language: 'en',
    addressees: ['Managing Directors/CEOs of All Scheduled Banks'],
    signatory: { name: 'Shamsul Arafin', designation: 'Director (DOS)' },
    body_en: `Dear Sir/Madam,

**Subject: Dividend Declaration Policy for Scheduled Banks Linked to CRAR and NPL Ratio.**

1. Banks maintaining CRAR at or above **15.00%** (per **BRPD Circular No. 18, dated 21 December 2014**) with zero provisioning shortfall may declare up to **35%** total dividend including cash.

2. Banks with NPL ratios exceeding **10.00%** or any unaddressed provision deferral shall not declare cash dividends without prior Bangladesh Bank approval.

Yours faithfully,
**Shamsul Arafin**
Director (DOS)`,
    body_original: `Dear Sir/Madam,

**Subject: Dividend Declaration Policy for Scheduled Banks Linked to CRAR and NPL Ratio.**

1. Banks maintaining CRAR at or above **15.00%** (per **BRPD Circular No. 18, dated 21 December 2014**) with zero provisioning shortfall may declare up to **35%** total dividend including cash.

2. Banks with NPL ratios exceeding **10.00%** or any unaddressed provision deferral shall not declare cash dividends without prior Bangladesh Bank approval.

Yours faithfully,
**Shamsul Arafin**
Director (DOS)`,
    summary_en: 'Ties bank dividend ceilings to capital and asset quality: up to 35% with CRAR >= 15.00%, and cash dividend restrictions when NPL exceeds 10.00%.',
    key_points_en: [
      'Up to 35% dividend allowed when CRAR >= 15.00% with no shortfall.',
      'No cash dividend without BB consent if NPL > 10.00%.',
    ],
    annexures: [],
    topics: ['prudential-regulation/corporate-governance', 'prudential-regulation/capital-adequacy'],
    tags: ['dividend policy', 'CRAR', 'NPL', 'DOS'],
    applies_to: ['Scheduled Banks'],
    references: [
      {
        raw_text: 'BRPD Circular No. 18, dated 21 December 2014',
        raw_text_en: 'BRPD Circular No. 18, dated 21 December 2014',
        relation: 'refers_to',
        target: { issuer: 'BRPD', type: 'circular', number: 18, year: 2014, date: '2014-12-21' },
        context_en: 'Banks maintaining CRAR at or above 15.00% per BRPD Circular No. 18, dated 21 December 2014.',
      },
    ],
    original_filename: 'dos-circular-03-2025-sample.pdf',
  },
  {
    slug: 'dos-circular-02-2026',
    key: { family: 'DOS', issuer: 'DOS', type: 'circular', number: 2, year: 2026 },
    memo_no: 'BB/DOS(CM)/2026-0211',
    title_en: 'Extension of Capital Market Special Investment Fund and Liquidity Reporting through 2026',
    title_bn: null,
    date_issued: '2026-06-15',
    date_effective: '2026-07-01',
    original_language: 'en',
    addressees: ['Managing Directors/CEOs of All Scheduled Banks'],
    signatory: { name: 'Shamsul Arafin', designation: 'Director (DOS)' },
    body_en: `Dear Sir/Madam,

**Subject: Extension of Capital Market Special Investment Fund and Liquidity Reporting through 2026.**

1. While maintaining LCR and NSFR standards set under **DOS Circular No. 01, dated 19 February 2023**, scheduled banks may hold dedicated BDT **200 crore** capital market special funds until **31 December 2026**.

2. Monthly mark-to-market exposure statements must be filed via the EDW portal within **10 working days** of month end.

Yours faithfully,
**Shamsul Arafin**
Director (DOS)`,
    body_original: `Dear Sir/Madam,

**Subject: Extension of Capital Market Special Investment Fund and Liquidity Reporting through 2026.**

1. While maintaining LCR and NSFR standards set under **DOS Circular No. 01, dated 19 February 2023**, scheduled banks may hold dedicated BDT **200 crore** capital market special funds until **31 December 2026**.

2. Monthly mark-to-market exposure statements must be filed via the EDW portal within **10 working days** of month end.

Yours faithfully,
**Shamsul Arafin**
Director (DOS)`,
    summary_en: 'Extends banks dedicated BDT 200 crore capital market special funds through 31 December 2026 with monthly EDW reporting.',
    key_points_en: [
      'BDT 200 crore special fund extended through 31 December 2026.',
      'Monthly EDW mark-to-market reporting within 10 working days.',
    ],
    annexures: [],
    topics: ['prudential-regulation/liquidity-crr-slr', 'general-admin/regulatory-returns'],
    tags: ['capital market fund', 'liquidity', 'DOS', '2026'],
    applies_to: ['Scheduled Banks'],
    references: [
      {
        raw_text: 'DOS Circular No. 01, dated 19 February 2023',
        raw_text_en: 'DOS Circular No. 01, dated 19 February 2023',
        relation: 'refers_to',
        target: { issuer: 'DOS', type: 'circular', number: 1, year: 2023, date: '2023-02-19' },
        context_en: 'While maintaining LCR and NSFR standards under DOS Circular No. 01, dated 19 February 2023.',
      },
    ],
    original_filename: 'dos-circular-02-2026-sample.pdf',
  },

  // --- DFIM (2) ---
  {
    slug: 'dfim-circular-05-2025',
    key: { family: 'DFIM', issuer: 'DFIM', type: 'circular', number: 5, year: 2025 },
    memo_no: 'BB/DFIM(WD)/2025-0516',
    title_en: 'Identification, Classification, and Reporting of Willful Defaulters in Finance Companies',
    title_bn: 'ফাইন্যান্স কোম্পানিতে ইচ্ছাকৃত খেলাপি ঋণগ্রহীতা শনাক্তকরণ ও প্রতিবেদন নীতিমালা প্রসঙ্গে।',
    date_issued: '2025-09-14',
    date_effective: '2025-10-01',
    original_language: 'bn',
    addressees: ['Managing Directors/CEOs of All Finance Companies'],
    signatory: { name: 'Md. Zulkar Nayn', designation: 'Director (DFIM)' },
    body_en: `Dear Sir/Madam,

**Subject: Identification, Classification, and Reporting of Willful Defaulters in Finance Companies.**

1. Under the Finance Company Act, 2023, every finance company shall form a **3-member** Willful Defaulter Identification Unit to review borrowers capable of repayment who default for more than **180 days**.

2. Confirmed willful defaulters must be notified **14 working days** in advance before final tagging and quarterly submission to Bangladesh Bank.

Yours faithfully,
**Md. Zulkar Nayn**
Director (DFIM)`,
    body_original: `মহোদয়,

**বিষয়: ফাইন্যান্স কোম্পানিতে ইচ্ছাকৃত খেলাপি ঋণগ্রহীতা শনাক্তকরণ ও প্রতিবেদন নীতিমালা প্রসঙ্গে।**

১। ফাইন্যান্স কোম্পানি আইন, ২০২৩-এর অধীনে প্রতিটি ফাইন্যান্স কোম্পানিকে **১৮০ দিনের** বেশি খেলাপি থাকা সক্ষম ঋণগ্রহীতাদের পর্যালোচনার জন্য **৩ সদস্যবিশিষ্ট** ইচ্ছাকৃত খেলাপি শনাক্তকরণ ইউনিট গঠন করতে হবে।

২। চূড়ান্ত তালিকাভুক্তি ও বাংলাদেশ ব্যাংকে ত্রৈমাসিক প্রতিবেদন দাখিলের পূর্বে নিশ্চিতকৃত ইচ্ছাকৃত খেলাপিদের **১৪ কার্যদিবস** পূর্বে নোটিশ প্রদান করতে হবে।

বিনীত,
**মো. জুলকার নাইন**
পরিচালক (ডিএফআইএম)`,
    summary_en: 'Requires finance companies to form 3-member units reviewing capable borrowers overdue > 180 days and give 14 working days notice prior to willful defaulter reporting.',
    key_points_en: [
      '3-member Willful Defaulter Identification Unit required.',
      '180-day overdue review trigger; 14 working days notice before tagging.',
    ],
    annexures: [],
    topics: ['prudential-regulation/loan-classification', 'prudential-regulation/corporate-governance'],
    tags: ['willful defaulter', 'NBFI', 'DFIM', 'Finance Company Act'],
    applies_to: ['Finance Companies', 'NBFIs'],
    references: [],
    original_filename: 'dfim-circular-05-2025-sample.pdf',
  },
  {
    slug: 'dfim-circular-03-2026',
    key: { family: 'DFIM', issuer: 'DFIM', type: 'circular', number: 3, year: 2026 },
    memo_no: 'BB/DFIM(ALM)/2026-0309',
    title_en: 'Asset-Liability Management (ALM) and Maturity Bucket Liquidity Reporting for NBFIs',
    title_bn: null,
    date_issued: '2026-05-12',
    date_effective: '2026-06-01',
    original_language: 'en',
    addressees: ['Managing Directors/CEOs of All Finance Companies'],
    signatory: { name: 'Md. Zulkar Nayn', designation: 'Director (DFIM)' },
    body_en: `Dear Sir/Madam,

**Subject: Asset-Liability Management (ALM) and Maturity Bucket Liquidity Reporting for NBFIs.**

1. Alongside classification standards under **DFIM Circular No. 04, dated 18 December 2024**, finance companies must submit monthly ALM gap reports covering **30-day**, **90-day**, and **1-year** maturity buckets.

2. Cumulative negative liquidity mismatch in the **30-day** bucket shall not exceed **15%** of total term deposits.

Yours faithfully,
**Md. Zulkar Nayn**
Director (DFIM)`,
    body_original: `Dear Sir/Madam,

**Subject: Asset-Liability Management (ALM) and Maturity Bucket Liquidity Reporting for NBFIs.**

1. Alongside classification standards under **DFIM Circular No. 04, dated 18 December 2024**, finance companies must submit monthly ALM gap reports covering **30-day**, **90-day**, and **1-year** maturity buckets.

2. Cumulative negative liquidity mismatch in the **30-day** bucket shall not exceed **15%** of total term deposits.

Yours faithfully,
**Md. Zulkar Nayn**
Director (DFIM)`,
    summary_en: 'Mandates monthly ALM maturity gap reports (30-day, 90-day, 1-year) for finance companies and caps 30-day negative mismatch at 15%.',
    key_points_en: [
      'Monthly 30-day, 90-day, and 1-year ALM maturity reporting.',
      '15% cap on negative 30-day liquidity mismatch.',
    ],
    annexures: [],
    topics: ['prudential-regulation/liquidity-crr-slr'],
    tags: ['ALM', 'NBFI', 'liquidity mismatch', 'DFIM'],
    applies_to: ['Finance Companies', 'NBFIs'],
    references: [
      {
        raw_text: 'DFIM Circular No. 04, dated 18 December 2024',
        raw_text_en: 'DFIM Circular No. 04, dated 18 December 2024',
        relation: 'refers_to',
        target: { issuer: 'DFIM', type: 'circular', number: 4, year: 2024, date: '2024-12-18' },
        context_en: 'Alongside classification standards under DFIM Circular No. 04, dated 18 December 2024.',
      },
    ],
    original_filename: 'dfim-circular-03-2026-sample.pdf',
  },

  // --- SMESPD (2) ---
  {
    slug: 'smespd-circular-06-2025',
    key: { family: 'SMESPD', issuer: 'SMESPD', type: 'circular', number: 6, year: 2025 },
    memo_no: 'BB/SMESPD(WC)/2025-0614',
    title_en: '8% Capped Working Capital Refinance Window for Cottage and Micro Enterprises',
    title_bn: null,
    date_issued: '2025-09-25',
    date_effective: '2025-10-01',
    original_language: 'en',
    addressees: ['All Scheduled Banks and Finance Companies'],
    signatory: { name: 'Rokeya Sultana', designation: 'Director (SMESPD)' },
    body_en: `Dear Sir/Madam,

**Subject: 8% Capped Working Capital Refinance Window for Cottage and Micro Enterprises.**

1. Supplementing **SMESPD Circular No. 02, dated 18 May 2023**, banks and finance companies may access a dedicated **BDT 5,000 crore** working capital window for cottage and micro enterprises with end-borrower rates capped at **8%** per annum.

2. At least **30%** of loans under this window shall target rural and semi-urban borrowers outside divisional headquarters.

Yours faithfully,
**Rokeya Sultana**
Director (SMESPD)`,
    body_original: `Dear Sir/Madam,

**Subject: 8% Capped Working Capital Refinance Window for Cottage and Micro Enterprises.**

1. Supplementing **SMESPD Circular No. 02, dated 18 May 2023**, banks and finance companies may access a dedicated **BDT 5,000 crore** working capital window for cottage and micro enterprises with end-borrower rates capped at **8%** per annum.

2. At least **30%** of loans under this window shall target rural and semi-urban borrowers outside divisional headquarters.

Yours faithfully,
**Rokeya Sultana**
Director (SMESPD)`,
    summary_en: 'Opens a BDT 5,000 crore CMSME working capital refinance window capped at 8% borrower rate with 30% allocated to rural/semi-urban enterprises.',
    key_points_en: [
      'BDT 5,000 crore working capital pool at max 8% borrower rate.',
      '30% rural and semi-urban borrower target.',
    ],
    annexures: [],
    topics: ['credit-refinance/cmsme'],
    tags: ['CMSME', 'working capital', '8% cap', 'SMESPD'],
    applies_to: ['Scheduled Banks', 'Finance Companies'],
    references: [
      {
        raw_text: 'SMESPD Circular No. 02, dated 18 May 2023',
        raw_text_en: 'SMESPD Circular No. 02, dated 18 May 2023',
        relation: 'refers_to',
        target: { issuer: 'SMESPD', type: 'circular', number: 2, year: 2023, date: '2023-05-18' },
        context_en: 'Supplementing SMESPD Circular No. 02, dated 18 May 2023, banks may access a BDT 5,000 crore working capital window.',
      },
    ],
    original_filename: 'smespd-circular-06-2025-sample.pdf',
  },
  {
    slug: 'smespd-circular-03-2026',
    key: { family: 'SMESPD', issuer: 'SMESPD', type: 'circular', number: 3, year: 2026 },
    memo_no: 'BB/SMESPD(Mon)/2026-0318',
    title_en: 'Digitized CMSME Disbursement and Women Entrepreneur Quota Tracking Portal',
    title_bn: null,
    date_issued: '2026-04-16',
    date_effective: '2026-05-01',
    original_language: 'en',
    addressees: ['All Scheduled Banks and Finance Companies'],
    signatory: { name: 'Rokeya Sultana', designation: 'Director (SMESPD)' },
    body_en: `Dear Sir/Madam,

**Subject: Digitized CMSME Disbursement and Women Entrepreneur Quota Tracking Portal.**

1. To monitor compliance with the **20%** women entrepreneur quota introduced in **SMESPD Circular Letter No. 05, dated 11 June 2025**, lenders shall report borrower-level disbursements digitally every quarter within **15 days** of quarter close.

2. Gender-disaggregated metrics shall cover loan size, sector, collateral status, and recovery rate.

Yours faithfully,
**Rokeya Sultana**
Director (SMESPD)`,
    body_original: `Dear Sir/Madam,

**Subject: Digitized CMSME Disbursement and Women Entrepreneur Quota Tracking Portal.**

1. To monitor compliance with the **20%** women entrepreneur quota introduced in **SMESPD Circular Letter No. 05, dated 11 June 2025**, lenders shall report borrower-level disbursements digitally every quarter within **15 days** of quarter close.

2. Gender-disaggregated metrics shall cover loan size, sector, collateral status, and recovery rate.

Yours faithfully,
**Rokeya Sultana**
Director (SMESPD)`,
    summary_en: 'Establishes quarterly digital borrower-level reporting within 15 days to track the 20% women entrepreneur quota under SMESPD CL 05 (2025).',
    key_points_en: [
      'Quarterly digital tracking due within 15 days.',
      'Gender-disaggregated loan and recovery reporting.',
    ],
    annexures: [],
    topics: ['credit-refinance/cmsme', 'general-admin/regulatory-returns'],
    tags: ['women entrepreneurs', 'CMSME portal', 'SMESPD', '2026'],
    applies_to: ['Scheduled Banks', 'Finance Companies'],
    references: [
      {
        raw_text: 'SMESPD Circular Letter No. 05, dated 11 June 2025',
        raw_text_en: 'SMESPD Circular Letter No. 05, dated 11 June 2025',
        relation: 'refers_to',
        target: { issuer: 'SMESPD', type: 'circular-letter', number: 5, year: 2025, date: '2025-06-11' },
        context_en: 'To monitor compliance with the 20% women entrepreneur quota under SMESPD Circular Letter No. 05, dated 11 June 2025.',
      },
    ],
    original_filename: 'smespd-circular-03-2026-sample.pdf',
  },

  // --- ACD (2) ---
  {
    slug: 'acd-circular-02-2026',
    key: { family: 'ACD', issuer: 'ACD', type: 'circular', number: 2, year: 2026 },
    memo_no: 'BB/ACD(Policy)/2026-0204',
    title_en: 'Annual Agricultural and Rural Credit Policy for FY 2026-27 (Climate-Smart Target)',
    title_bn: '২০২৬-২৭ অর্থবছরের বার্ষিক কৃষি ও পল্লী ঋণ নীতিমালা ও জলবায়ু-স্মার্ট লক্ষ্যমাত্রা প্রসঙ্গে।',
    date_issued: '2026-08-05',
    date_effective: '2026-08-05',
    original_language: 'bn',
    addressees: ['Managing Directors/CEOs of All Scheduled Banks'],
    signatory: { name: 'Md. Golam Moula', designation: 'Director (ACD)' },
    body_en: `Dear Sir/Madam,

**Subject: Annual Agricultural and Rural Credit Policy for FY 2026-27 (Climate-Smart Target).**

1. Superseding **ACD Circular No. 01, dated 03 August 2025**, the FY **2026-27** national agricultural and rural credit disbursement target is raised to **BDT 41,000 crore**.

2. At least **60%** of total disbursement shall serve crop production, including **10%** earmarked for climate-smart drought- and flood-tolerant seed varieties.

Yours faithfully,
**Md. Golam Moula**
Director (ACD)`,
    body_original: `মহোদয়,

**বিষয়: ২০২৬-২৭ অর্থবছরের বার্ষিক কৃষি ও পল্লী ঋণ নীতিমালা ও জলবায়ু-স্মার্ট লক্ষ্যমাত্রা প্রসঙ্গে।**

১। **এসিডি সার্কুলার নং-০১, তারিখ: ০৩ আগস্ট ২০২৫** প্রতিস্থাপন করে **২০২৬-২৭** অর্থবছরের জাতীয় কৃষি ও পল্লী ঋণ বিতরণের লক্ষ্যমাত্রা **৪১,০০০ কোটি টাকা** নির্ধারণ করা হলো।

২। মোট বিতরণের ন্যূনতম **৬০%** শস্য উৎপাদনে ব্যয় করতে হবে, যার মধ্যে **১০%** জলবায়ু-স্মার্ট খরা ও বন্যা সহনশীল বীজ চাষাবাদের জন্য সংরক্ষিত থাকবে।

বিনীত,
**মো. গোলাম মাওলা**
পরিচালক (এসিডি)`,
    summary_en: 'Supersedes ACD Circular No. 01 (2025), raising FY 2026-27 agricultural credit target to BDT 41,000 crore with 60% crops and 10% climate-smart farming.',
    key_points_en: [
      'BDT 41,000 crore FY 2026-27 agricultural credit target.',
      '10% earmarked for climate-smart seed and crop resilience.',
    ],
    annexures: [],
    topics: ['credit-refinance/agricultural-credit', 'credit-refinance/sustainable-finance'],
    tags: ['agricultural credit', 'FY 2026-27', 'climate-smart', 'ACD'],
    applies_to: ['Scheduled Banks'],
    references: [
      {
        raw_text: 'এসিডি সার্কুলার নং-০১, তারিখ: ০৩ আগস্ট ২০২৫',
        raw_text_en: 'ACD Circular No. 01, dated 03 August 2025',
        relation: 'supersedes',
        target: { issuer: 'ACD', type: 'circular', number: 1, year: 2025, date: '2025-08-03' },
        context_en: 'Superseding ACD Circular No. 01, dated 03 August 2025, the FY 2026-27 target is raised to BDT 41,000 crore.',
      },
    ],
    original_filename: 'acd-circular-02-2026-sample.pdf',
  },
  {
    slug: 'acd-circular-03-2026',
    key: { family: 'ACD', issuer: 'ACD', type: 'circular', number: 3, year: 2026 },
    memo_no: 'BB/ACD(Storage)/2026-0311',
    title_en: 'Cold Storage and Post-Harvest Agro-Value-Chain Concessional Credit Window',
    title_bn: null,
    date_issued: '2026-10-22',
    date_effective: '2026-11-01',
    original_language: 'en',
    addressees: ['All Scheduled Banks in Bangladesh'],
    signatory: { name: 'Md. Golam Moula', designation: 'Director (ACD)' },
    body_en: `Dear Sir/Madam,

**Subject: Cold Storage and Post-Harvest Agro-Value-Chain Concessional Credit Window.**

1. In alignment with **ACD Circular No. 02, dated 05 August 2026**, banks may finance solar-assisted cold storages and post-harvest sorting hubs at a capped **5%** borrower rate under a **BDT 1,500 crore** refinance pool.

2. Tenors may extend up to **7 years** including a **12-month** grace period.

Yours faithfully,
**Md. Golam Moula**
Director (ACD)`,
    body_original: `Dear Sir/Madam,

**Subject: Cold Storage and Post-Harvest Agro-Value-Chain Concessional Credit Window.**

1. In alignment with **ACD Circular No. 02, dated 05 August 2026**, banks may finance solar-assisted cold storages and post-harvest sorting hubs at a capped **5%** borrower rate under a **BDT 1,500 crore** refinance pool.

2. Tenors may extend up to **7 years** including a **12-month** grace period.

Yours faithfully,
**Md. Golam Moula**
Director (ACD)`,
    summary_en: 'Creates a BDT 1,500 crore refinance pool at 5% capped rate for solar-assisted cold storages and post-harvest agro hubs.',
    key_points_en: [
      'BDT 1,500 crore refinance pool at 5% borrower rate.',
      'Up to 7-year tenor with 12-month grace period.',
    ],
    annexures: [],
    topics: ['credit-refinance/agricultural-credit'],
    tags: ['cold storage', 'post-harvest', 'ACD', 'refinance'],
    applies_to: ['Scheduled Banks'],
    references: [
      {
        raw_text: 'ACD Circular No. 02, dated 05 August 2026',
        raw_text_en: 'ACD Circular No. 02, dated 05 August 2026',
        relation: 'refers_to',
        target: { issuer: 'ACD', type: 'circular', number: 2, year: 2026, date: '2026-08-05' },
        context_en: 'In alignment with ACD Circular No. 02, dated 05 August 2026, banks may finance cold storages at 5%.',
      },
    ],
    original_filename: 'acd-circular-03-2026-sample.pdf',
  },

  // --- PSD (2) ---
  {
    slug: 'psd-circular-08-2025',
    key: { family: 'PSD', issuer: 'PSD', type: 'circular', number: 8, year: 2025 },
    memo_no: 'BB/PSD(DB)/2025-0818',
    title_en: 'Digital Bank Operational Readiness, e-KYC, and Instant NPSB Settlement Standards',
    title_bn: null,
    date_issued: '2025-11-12',
    date_effective: '2025-12-01',
    original_language: 'en',
    addressees: ['Licensed Digital Banks, Scheduled Banks, MFS Providers, and PSPs'],
    signatory: { name: 'Md. Mezbaul Haque', designation: 'Director (PSD)' },
    body_en: `Dear Sir/Madam,

**Subject: Digital Bank Operational Readiness, e-KYC, and Instant NPSB Settlement Standards.**

1. Licensed Digital Banks must maintain minimum paid-up capital of **BDT 125 crore**, deliver fully paperless e-KYC onboarding, and connect natively to NPSB and BEFTN prior to commercial launch.

2. Real-time account-to-account and account-to-wallet transfers must settle within **5 seconds** at **99.90%** monthly availability.

Yours faithfully,
**Md. Mezbaul Haque**
Director (PSD)`,
    body_original: `Dear Sir/Madam,

**Subject: Digital Bank Operational Readiness, e-KYC, and Instant NPSB Settlement Standards.**

1. Licensed Digital Banks must maintain minimum paid-up capital of **BDT 125 crore**, deliver fully paperless e-KYC onboarding, and connect natively to NPSB and BEFTN prior to commercial launch.

2. Real-time account-to-account and account-to-wallet transfers must settle within **5 seconds** at **99.90%** monthly availability.

Yours faithfully,
**Md. Mezbaul Haque**
Director (PSD)`,
    summary_en: 'Sets Digital Bank operational prerequisites: BDT 125 crore capital, paperless e-KYC, NPSB/BEFTN connectivity, 5-second settlement, and 99.90% uptime.',
    key_points_en: [
      'BDT 125 crore minimum paid-up capital for Digital Banks.',
      '5-second NPSB settlement target and 99.90% uptime SLA.',
    ],
    annexures: [],
    topics: ['payments-digital/mfs-psp', 'payments-digital/rtgs-clearing'],
    tags: ['digital bank', 'NPSB', 'e-KYC', 'PSD'],
    applies_to: ['Scheduled Banks', 'MFS Providers', 'PSPs'],
    references: [],
    original_filename: 'psd-circular-08-2025-sample.pdf',
  },
  {
    slug: 'psd-circular-04-2026',
    key: { family: 'PSD', issuer: 'PSD', type: 'circular', number: 4, year: 2026 },
    memo_no: 'BB/PSD(QR)/2026-0421',
    title_en: 'Clarification on Interoperable Bangla QR Merchant Fees and Settlement Uptime SLA',
    title_bn: null,
    date_issued: '2026-09-10',
    date_effective: '2026-10-01',
    original_language: 'en',
    addressees: ['All Scheduled Banks, MFS Providers, PSPs, and PSOs'],
    signatory: { name: 'Md. Mezbaul Haque', designation: 'Director (PSD)' },
    body_en: `Dear Sir/Madam,

**Subject: Clarification on Interoperable Bangla QR Merchant Fees and Settlement Uptime SLA.**

1. Clarifying **PSD Circular No. 06, dated 29 September 2025**, interoperable Bangla QR peer-to-merchant transfers up to **BDT 1,000** for micro-traders shall carry **0%** customer surcharge and max **0.70%** MDR.

2. Acquiring institutions must publish monthly switch uptime metrics targeting **99.90%** continuous availability.

Yours faithfully,
**Md. Mezbaul Haque**
Director (PSD)`,
    body_original: `Dear Sir/Madam,

**Subject: Clarification on Interoperable Bangla QR Merchant Fees and Settlement Uptime SLA.**

1. Clarifying **PSD Circular No. 06, dated 29 September 2025**, interoperable Bangla QR peer-to-merchant transfers up to **BDT 1,000** for micro-traders shall carry **0%** customer surcharge and max **0.70%** MDR.

2. Acquiring institutions must publish monthly switch uptime metrics targeting **99.90%** continuous availability.

Yours faithfully,
**Md. Mezbaul Haque**
Director (PSD)`,
    summary_en: 'Clarifies PSD Circular No. 06 (2025), lowering micro-trader QR MDR to 0.70% with 0% customer surcharge up to BDT 1,000 and 99.90% switch uptime.',
    key_points_en: [
      '0% customer surcharge and max 0.70% MDR for micro-traders up to BDT 1,000.',
      '99.90% monthly switch availability target.',
    ],
    annexures: [],
    topics: ['payments-digital/mfs-psp'],
    tags: ['Bangla QR', 'MDR', 'interoperability', 'PSD'],
    applies_to: ['Scheduled Banks', 'MFS Providers', 'PSPs'],
    references: [
      {
        raw_text: 'PSD Circular No. 06, dated 29 September 2025',
        raw_text_en: 'PSD Circular No. 06, dated 29 September 2025',
        relation: 'clarifies',
        target: { issuer: 'PSD', type: 'circular', number: 6, year: 2025, date: '2025-09-29' },
        context_en: 'Clarifying PSD Circular No. 06, dated 29 September 2025, micro-trader QR MDR is capped at 0.70%.',
      },
    ],
    original_filename: 'psd-circular-04-2026-sample.pdf',
  },

  // --- BFIU (2) ---
  {
    slug: 'bfiu-circular-28-2025',
    key: { family: 'BFIU', issuer: 'BFIU', type: 'circular', number: 28, year: 2025 },
    memo_no: 'BB/BFIU(NB)/2025-2811',
    title_en: 'AML/CFT Compliance Guidelines for PSPs, PSOs, Insurance, and Capital Market Entities',
    title_bn: null,
    date_issued: '2025-11-20',
    date_effective: '2026-01-01',
    original_language: 'en',
    addressees: ['PSPs, PSOs, Insurance Companies, and Capital Market Intermediaries'],
    signatory: { name: 'Md. Rafiqul Islam', designation: 'Head of BFIU' },
    body_en: `Dear Sir/Madam,

**Subject: AML/CFT Compliance Guidelines for PSPs, PSOs, Insurance, and Capital Market Entities.**

1. Extending risk-based standards from **BFIU Circular No. 26, dated 21 July 2025**, non-bank reporting organizations including PSPs, PSOs, insurers, and stockbrokers shall appoint a dedicated Chief AML Compliance Officer (CAMLCO).

2. Annual independent AML audits and staff training covering **100%** of customer-facing personnel are mandatory.

Yours faithfully,
**Md. Rafiqul Islam**
Head of BFIU`,
    body_original: `Dear Sir/Madam,

**Subject: AML/CFT Compliance Guidelines for PSPs, PSOs, Insurance, and Capital Market Entities.**

1. Extending risk-based standards from **BFIU Circular No. 26, dated 21 July 2025**, non-bank reporting organizations including PSPs, PSOs, insurers, and stockbrokers shall appoint a dedicated Chief AML Compliance Officer (CAMLCO).

2. Annual independent AML audits and staff training covering **100%** of customer-facing personnel are mandatory.

Yours faithfully,
**Md. Rafiqul Islam**
Head of BFIU`,
    summary_en: 'Extends AML/CFT controls from BFIU Circular No. 26 (2025) to PSPs, PSOs, insurers, and brokers with mandatory CAMLCO roles and 100% staff training.',
    key_points_en: [
      'CAMLCO required across PSPs, PSOs, insurers, and brokers.',
      'Annual independent AML audit and 100% staff training.',
    ],
    annexures: [],
    topics: ['aml-cft/kyc-cdd', 'aml-cft/reporting-sanctions'],
    tags: ['AML', 'CFT', 'CAMLCO', 'BFIU', 'PSP'],
    applies_to: ['PSPs', 'PSOs', 'Scheduled Banks'],
    references: [
      {
        raw_text: 'BFIU Circular No. 26, dated 21 July 2025',
        raw_text_en: 'BFIU Circular No. 26, dated 21 July 2025',
        relation: 'refers_to',
        target: { issuer: 'BFIU', type: 'circular', number: 26, year: 2025, date: '2025-07-21' },
        context_en: 'Extending risk-based standards from BFIU Circular No. 26, dated 21 July 2025.',
      },
    ],
    original_filename: 'bfiu-circular-28-2025-sample.pdf',
  },
  {
    slug: 'bfiu-circular-31-2026',
    key: { family: 'BFIU', issuer: 'BFIU', type: 'circular', number: 31, year: 2026 },
    memo_no: 'BB/BFIU(TBML)/2026-3104',
    title_en: '2026 Trade-Based Money Laundering (TBML) Red-Flag and Master CTR Reporting Rules',
    title_bn: '২০২৬ সালের বাণিজ্যভিত্তিক অর্থপাচার প্রতিরোধ ও মাস্টার সিটিআর প্রতিবেদন বিধিমালা প্রসঙ্গে।',
    date_issued: '2026-11-09',
    date_effective: '2026-12-01',
    original_language: 'bn',
    addressees: ['All Scheduled Banks and Authorized Dealers'],
    signatory: { name: 'Md. Rafiqul Islam', designation: 'Head of BFIU' },
    body_en: `Dear Sir/Madam,

**Subject: 2026 Trade-Based Money Laundering (TBML) Red-Flag and Master CTR Reporting Rules.**

1. Clarifying **BFIU Circular No. 24, dated 16 July 2024**, Authorized Dealer (AD) banks must flag invoice price variances exceeding **20%** against international market benchmarks before releasing trade payments.

2. Consolidated Master Cash Transaction Reports (CTRs) must continue submitting via goAML by the **21st day** of each month.

Yours faithfully,
**Md. Rafiqul Islam**
Head of BFIU`,
    body_original: `মহোদয়,

**বিষয়: ২০২৬ সালের বাণিজ্যভিত্তিক অর্থপাচার প্রতিরোধ ও মাস্টার সিটিআর প্রতিবেদন বিধিমালা প্রসঙ্গে।**

১। **বিএফআইইউ সার্কুলার নং-২৪, তারিখ: ১৬ জুলাই ২০২৪** স্পষ্ট করে জানানো যাচ্ছে যে, বাণিজ্য মূল্য পরিশোধের পূর্বে আন্তর্জাতিক বাজার মূল্যের সাথে ইনভয়েস মূল্যের **২০%**-এর অধিক পার্থক্য শনাক্ত হলে তা চিহ্নিত করতে হবে।

২। সমন্বিত মাস্টার ক্যাশ ট্রানজেকশন রিপোর্ট (সিটিআর) প্রতি মাসের **২১ তারিখের** মধ্যে গো-এএমএল পোর্টালে দাখিল অব্যাহত থাকবে।

বিনীত,
**মো. রফিকুল ইসলাম**
প্রধান (বিএফআইইউ)`,
    summary_en: 'Clarifies BFIU Circular No. 24 (2024) by adding a 20% trade invoice price-variance red-flag check and reiterating the 21st-day monthly goAML CTR deadline.',
    key_points_en: [
      'Flags trade invoice deviations above 20% vs market benchmarks.',
      'Reiterates monthly goAML CTR filing by the 21st day.',
    ],
    annexures: [],
    topics: ['aml-cft/reporting-sanctions', 'foreign-exchange/trade-transactions'],
    tags: ['TBML', 'CTR', 'goAML', 'BFIU', '2026'],
    applies_to: ['Authorized Dealers', 'Scheduled Banks'],
    references: [
      {
        raw_text: 'বিএফআইইউ সার্কুলার নং-২৪, তারিখ: ১৬ জুলাই ২০২৪',
        raw_text_en: 'BFIU Circular No. 24, dated 16 July 2024',
        relation: 'clarifies',
        target: { issuer: 'BFIU', type: 'circular', number: 24, year: 2024, date: '2024-07-16' },
        context_en: 'Clarifying BFIU Circular No. 24, dated 16 July 2024, banks must flag trade invoice price variances above 20%.',
      },
    ],
    original_filename: 'bfiu-circular-31-2026-sample.pdf',
  },

  // --- DMD (2) ---
  {
    slug: 'dmd-circular-06-2025',
    key: { family: 'DMD', issuer: 'DMD', type: 'circular', number: 6, year: 2025 },
    memo_no: 'BB/DMD(GSukuk)/2025-0603',
    title_en: 'Sovereign Green Sukuk Issuance Guidelines and Retail Investor Participation Quota',
    title_bn: null,
    date_issued: '2025-10-12',
    date_effective: '2025-11-01',
    original_language: 'en',
    addressees: ['All Scheduled Banks, Islamic Banks, and Primary Dealers'],
    signatory: { name: 'Shahina Begum', designation: 'Director (DMD)' },
    body_en: `Dear Sir/Madam,

**Subject: Sovereign Green Sukuk Issuance Guidelines and Retail Investor Participation Quota.**

1. Building on **DMD Circular No. 01, dated 04 May 2023**, sovereign Green Sukuk tranches dedicated to renewable energy and water projects shall reserve at least **10%** for individual retail investors and provident funds.

2. Minimum subscription size for retail investors is fixed at **BDT 10,000**.

Yours faithfully,
**Shahina Begum**
Director (DMD)`,
    body_original: `Dear Sir/Madam,

**Subject: Sovereign Green Sukuk Issuance Guidelines and Retail Investor Participation Quota.**

1. Building on **DMD Circular No. 01, dated 04 May 2023**, sovereign Green Sukuk tranches dedicated to renewable energy and water projects shall reserve at least **10%** for individual retail investors and provident funds.

2. Minimum subscription size for retail investors is fixed at **BDT 10,000**.

Yours faithfully,
**Shahina Begum**
Director (DMD)`,
    summary_en: 'Reserves 10% of Sovereign Green Sukuk tranches for retail investors and provident funds at BDT 10,000 minimum subscription.',
    key_points_en: [
      '10% retail/provident fund quota in Green Sukuk auctions.',
      'Minimum retail subscription of BDT 10,000.',
    ],
    annexures: [],
    topics: ['debt-monetary/govt-securities', 'credit-refinance/sustainable-finance'],
    tags: ['Green Sukuk', 'retail quota', 'DMD'],
    applies_to: ['Scheduled Banks', 'Primary Dealers'],
    references: [
      {
        raw_text: 'DMD Circular No. 01, dated 04 May 2023',
        raw_text_en: 'DMD Circular No. 01, dated 04 May 2023',
        relation: 'refers_to',
        target: { issuer: 'DMD', type: 'circular', number: 1, year: 2023, date: '2023-05-04' },
        context_en: 'Building on DMD Circular No. 01, dated 04 May 2023, Green Sukuk reserves 10% for retail investors.',
      },
    ],
    original_filename: 'dmd-circular-06-2025-sample.pdf',
  },
  {
    slug: 'dmd-circular-05-2026',
    key: { family: 'DMD', issuer: 'DMD', type: 'circular', number: 5, year: 2026 },
    memo_no: 'BB/DMD(Auction)/2026-0519',
    title_en: 'FY 2026-27 Treasury Bill and Bond Auction Calendar Aligned to 9.50% Policy Rate',
    title_bn: null,
    date_issued: '2026-09-28',
    date_effective: '2026-10-01',
    original_language: 'en',
    addressees: ['All Primary Dealers, Scheduled Banks, and Financial Institutions'],
    signatory: { name: 'Shahina Begum', designation: 'Director (DMD)' },
    body_en: `Dear Sir/Madam,

**Subject: FY 2026-27 Treasury Bill and Bond Auction Calendar Aligned to 9.50% Policy Rate.**

1. The Q2 FY **2026-27** gross sovereign borrowing calendar covers **BDT 1,35,000 crore** across **91-day**, **182-day**, and **364-day** T-Bills and **2-year to 20-year** T-Bonds.

2. Primary Dealers shall submit MI Module bids benchmarked to the **9.50%** policy repo rate set in **MPD Circular No. 04, dated 19 August 2026**.

Yours faithfully,
**Shahina Begum**
Director (DMD)`,
    body_original: `Dear Sir/Madam,

**Subject: FY 2026-27 Treasury Bill and Bond Auction Calendar Aligned to 9.50% Policy Rate.**

1. The Q2 FY **2026-27** gross sovereign borrowing calendar covers **BDT 1,35,000 crore** across **91-day**, **182-day**, and **364-day** T-Bills and **2-year to 20-year** T-Bonds.

2. Primary Dealers shall submit MI Module bids benchmarked to the **9.50%** policy repo rate set in **MPD Circular No. 04, dated 19 August 2026**.

Yours faithfully,
**Shahina Begum**
Director (DMD)`,
    summary_en: 'Sets Q2 FY 2026-27 T-Bill and T-Bond gross issuance at BDT 1,35,000 crore aligned to the 9.50% repo rate under MPD Circular No. 04 (2026).',
    key_points_en: [
      'BDT 1,35,000 crore indicative Q2 FY 2026-27 issuance.',
      'Aligned to 9.50% policy repo rate.',
    ],
    annexures: [],
    topics: ['debt-monetary/govt-securities'],
    tags: ['Treasury Bills', 'Treasury Bonds', 'FY 2026-27', 'DMD'],
    applies_to: ['Primary Dealers', 'Scheduled Banks'],
    references: [
      {
        raw_text: 'MPD Circular No. 04, dated 19 August 2026',
        raw_text_en: 'MPD Circular No. 04, dated 19 August 2026',
        relation: 'refers_to',
        target: { issuer: 'MPD', type: 'circular', number: 4, year: 2026, date: '2026-08-19' },
        context_en: 'MI Module bids are benchmarked to the 9.50% repo rate set in MPD Circular No. 04, dated 19 August 2026.',
      },
    ],
    original_filename: 'dmd-circular-05-2026-sample.pdf',
  },

  // --- SFD (2) ---
  {
    slug: 'sfd-circular-04-2025',
    key: { family: 'SFD', issuer: 'SFD', type: 'circular', number: 4, year: 2025 },
    memo_no: 'BB/SFD(Ref)/2025-0411',
    title_en: 'Harmonized Sustainable Finance Refinance Rules for Rooftop Solar and ETP Upgrades',
    title_bn: null,
    date_issued: '2025-08-21',
    date_effective: '2025-09-01',
    original_language: 'en',
    addressees: ['All Scheduled Banks and Finance Companies'],
    signatory: { name: 'Chowdhury Liakat Ali', designation: 'Director (SFD)' },
    body_en: `Dear Sir/Madam,

**Subject: Harmonized Sustainable Finance Refinance Rules for Rooftop Solar and ETP Upgrades.**

1. Clarifying **SFD Circular No. 03, dated 09 December 2024**, single-project refinance ceilings for industrial rooftop solar and Effluent Treatment Plant (ETP) upgrades are raised to **BDT 50 crore** at **5%** end-borrower rate.

2. Participating institutions must verify **100%** compliance with Department of Environment clearance certificates prior to drawdown.

Yours faithfully,
**Chowdhury Liakat Ali**
Director (SFD)`,
    body_original: `Dear Sir/Madam,

**Subject: Harmonized Sustainable Finance Refinance Rules for Rooftop Solar and ETP Upgrades.**

1. Clarifying **SFD Circular No. 03, dated 09 December 2024**, single-project refinance ceilings for industrial rooftop solar and Effluent Treatment Plant (ETP) upgrades are raised to **BDT 50 crore** at **5%** end-borrower rate.

2. Participating institutions must verify **100%** compliance with Department of Environment clearance certificates prior to drawdown.

Yours faithfully,
**Chowdhury Liakat Ali**
Director (SFD)`,
    summary_en: 'Clarifies SFD Circular No. 03 (2024), lifting rooftop solar and ETP refinance limits to BDT 50 crore at 5% interest with full environmental clearance.',
    key_points_en: [
      'BDT 50 crore single-project ceiling at 5% end-borrower rate.',
      'Requires verified Department of Environment clearance.',
    ],
    annexures: [],
    topics: ['credit-refinance/sustainable-finance'],
    tags: ['rooftop solar', 'ETP', 'green finance', 'SFD'],
    applies_to: ['Scheduled Banks', 'Finance Companies'],
    references: [
      {
        raw_text: 'SFD Circular No. 03, dated 09 December 2024',
        raw_text_en: 'SFD Circular No. 03, dated 09 December 2024',
        relation: 'clarifies',
        target: { issuer: 'SFD', type: 'circular', number: 3, year: 2024, date: '2024-12-09' },
        context_en: 'Clarifying SFD Circular No. 03, dated 09 December 2024, ceilings are raised to BDT 50 crore.',
      },
    ],
    original_filename: 'sfd-circular-04-2025-sample.pdf',
  },
  {
    slug: 'sfd-circular-02-2026',
    key: { family: 'SFD', issuer: 'SFD', type: 'circular', number: 2, year: 2026 },
    memo_no: 'BB/SFD(Taxo)/2026-0215',
    title_en: 'Mandatory Climate Risk Disclosure and Green Taxonomy Mapping for FY 2026-27',
    title_bn: null,
    date_issued: '2026-06-30',
    date_effective: '2026-07-01',
    original_language: 'en',
    addressees: ['All Scheduled Banks and Finance Companies'],
    signatory: { name: 'Chowdhury Liakat Ali', designation: 'Director (SFD)' },
    body_en: `Dear Sir/Madam,

**Subject: Mandatory Climate Risk Disclosure and Green Taxonomy Mapping for FY 2026-27.**

1. Building on **SFD Circular No. 01, dated 26 June 2022**, all banks and finance companies shall map funded portfolios exceeding **BDT 5 crore** against the Bangladesh Green Taxonomy and publish annual climate-risk disclosures within **90 days** of fiscal year end.

2. Scope **1** and Scope **2** operational emissions must be included starting FY **2026-27**.

Yours faithfully,
**Chowdhury Liakat Ali**
Director (SFD)`,
    body_original: `Dear Sir/Madam,

**Subject: Mandatory Climate Risk Disclosure and Green Taxonomy Mapping for FY 2026-27.**

1. Building on **SFD Circular No. 01, dated 26 June 2022**, all banks and finance companies shall map funded portfolios exceeding **BDT 5 crore** against the Bangladesh Green Taxonomy and publish annual climate-risk disclosures within **90 days** of fiscal year end.

2. Scope **1** and Scope **2** operational emissions must be included starting FY **2026-27**.

Yours faithfully,
**Chowdhury Liakat Ali**
Director (SFD)`,
    summary_en: 'Mandates Bangladesh Green Taxonomy mapping for loans above BDT 5 crore and annual climate-risk + Scope 1/2 emissions disclosures within 90 days.',
    key_points_en: [
      'Green Taxonomy mapping for exposures above BDT 5 crore.',
      'Scope 1 and Scope 2 disclosures within 90 days of fiscal year end.',
    ],
    annexures: [],
    topics: ['credit-refinance/sustainable-finance', 'general-admin/regulatory-returns'],
    tags: ['climate disclosure', 'green taxonomy', 'ESG', 'SFD'],
    applies_to: ['Scheduled Banks', 'Finance Companies'],
    references: [
      {
        raw_text: 'SFD Circular No. 01, dated 26 June 2022',
        raw_text_en: 'SFD Circular No. 01, dated 26 June 2022',
        relation: 'refers_to',
        target: { issuer: 'SFD', type: 'circular', number: 1, year: 2022, date: '2022-06-26' },
        context_en: 'Building on SFD Circular No. 01, dated 26 June 2022, banks must map portfolios against the Green Taxonomy.',
      },
    ],
    original_filename: 'sfd-circular-02-2026-sample.pdf',
  },

  // --- FEOD (2) ---
  {
    slug: 'feod-circular-05-2026',
    key: { family: 'FEOD', issuer: 'FEOD', type: 'circular', number: 5, year: 2026 },
    memo_no: 'BB/FEOD(Imp)/2026-0512',
    title_en: 'Automated Online Matching of Import Bills of Entry Against LC Payments',
    title_bn: null,
    date_issued: '2026-03-19',
    date_effective: '2026-04-01',
    original_language: 'en',
    addressees: ['All Authorized Dealers in Foreign Exchange in Bangladesh'],
    signatory: { name: 'Nasreen Akhter', designation: 'Director (FEOD)' },
    body_en: `Dear Sir/Madam,

**Subject: Automated Online Matching of Import Bills of Entry Against LC Payments.**

1. Authorized Dealer (AD) banks must electronically match customs Bills of Entry against settled LC payments within **120 days** of remittance using the integrated Online Import Monitoring System.

2. Unmatched import payments exceeding **USD 25,000** must be escalated monthly to FEOD compliance officers.

Yours faithfully,
**Nasreen Akhter**
Director (FEOD)`,
    body_original: `Dear Sir/Madam,

**Subject: Automated Online Matching of Import Bills of Entry Against LC Payments.**

1. Authorized Dealer (AD) banks must electronically match customs Bills of Entry against settled LC payments within **120 days** of remittance using the integrated Online Import Monitoring System.

2. Unmatched import payments exceeding **USD 25,000** must be escalated monthly to FEOD compliance officers.

Yours faithfully,
**Nasreen Akhter**
Director (FEOD)`,
    summary_en: 'Requires electronic Bill of Entry matching against LC payments within 120 days and monthly escalation of unmatched payments above USD 25,000.',
    key_points_en: [
      '120-day matching SLA for customs Bills of Entry vs LC payments.',
      'Monthly escalation for unmatched sums above USD 25,000.',
    ],
    annexures: [],
    topics: ['import/lc', 'foreign-exchange/trade-transactions'],
    tags: ['Bill of Entry', 'import monitoring', 'LC', 'FEOD'],
    applies_to: ['Authorized Dealers', 'Importers'],
    references: [],
    original_filename: 'feod-circular-05-2026-sample.pdf',
  },
  {
    slug: 'feod-circular-09-2026',
    key: { family: 'FEOD', issuer: 'FEOD', type: 'circular', number: 9, year: 2026 },
    memo_no: 'BB/FEOD(OEMS)/2026-0915',
    title_en: 'Real-Time Inward Service Remittance Verification for IT Freelancers via OEMS',
    title_bn: null,
    date_issued: '2026-11-18',
    date_effective: '2026-12-01',
    original_language: 'en',
    addressees: ['All Authorized Dealers and Approved OPGSP Partner Banks'],
    signatory: { name: 'Nasreen Akhter', designation: 'Director (FEOD)' },
    body_en: `Dear Sir/Madam,

**Subject: Real-Time Inward Service Remittance Verification for IT Freelancers via OEMS.**

1. Clarifying **FEOD Circular No. 07, dated 08 October 2025**, banks crediting freelance IT/ITES export proceeds received via approved OPGSPs must publish QR-verifiable e-PRCs within **24 hours** of settlement.

2. Automated API webhooks shall transmit daily settlement totals to the OEMS ledger with zero manual re-keying.

Yours faithfully,
**Nasreen Akhter**
Director (FEOD)`,
    body_original: `Dear Sir/Madam,

**Subject: Real-Time Inward Service Remittance Verification for IT Freelancers via OEMS.**

1. Clarifying **FEOD Circular No. 07, dated 08 October 2025**, banks crediting freelance IT/ITES export proceeds received via approved OPGSPs must publish QR-verifiable e-PRCs within **24 hours** of settlement.

2. Automated API webhooks shall transmit daily settlement totals to the OEMS ledger with zero manual re-keying.

Yours faithfully,
**Nasreen Akhter**
Director (FEOD)`,
    summary_en: 'Clarifies FEOD Circular No. 07 (2025), tightening OPGSP freelance e-PRC issuance to 24 hours with daily automated API webhooks.',
    key_points_en: [
      '24-hour e-PRC SLA for approved OPGSP freelance inflows.',
      'Automated daily API webhook sync to OEMS.',
    ],
    annexures: [],
    topics: ['remittance/inward', 'export/export-proceeds'],
    tags: ['freelancer', 'OPGSP', 'e-PRC', 'FEOD', '2026'],
    applies_to: ['Authorized Dealers', 'Scheduled Banks'],
    references: [
      {
        raw_text: 'FEOD Circular No. 07, dated 08 October 2025',
        raw_text_en: 'FEOD Circular No. 07, dated 08 October 2025',
        relation: 'clarifies',
        target: { issuer: 'FEOD', type: 'circular', number: 7, year: 2025, date: '2025-10-08' },
        context_en: 'Clarifying FEOD Circular No. 07, dated 08 October 2025, OPGSP freelance e-PRCs must issue within 24 hours.',
      },
    ],
    original_filename: 'feod-circular-09-2026-sample.pdf',
  },

  // --- FID (2) ---
  {
    slug: 'fid-circular-04-2025',
    key: { family: 'FID', issuer: 'FID', type: 'circular', number: 4, year: 2025 },
    memo_no: 'BB/FID(Ref)/2025-0422',
    title_en: 'BDT 750 Crore Revolving Refinance Scheme for 10, 50, and 100 Taka Account Holders',
    title_bn: '১০, ৫০ ও ১০০ টাকার ব্যাংক হিসাবধারীদের জন্য ৭৫০ কোটি টাকার ঘূর্ণায়মান পুনঃঅর্থায়ন স্কিম প্রসঙ্গে।',
    date_issued: '2025-07-30',
    date_effective: '2025-08-01',
    original_language: 'bn',
    addressees: ['All Scheduled Banks in Bangladesh'],
    signatory: { name: 'Md. Abul Kalam', designation: 'Director (FID)' },
    body_en: `Dear Sir/Madam,

**Subject: BDT 750 Crore Revolving Refinance Scheme for 10, 50, and 100 Taka Account Holders.**

1. In continuation of **FID Circular No. 01, dated 12 February 2020**, Bangladesh Bank expands the revolving refinance scheme to **BDT 750 crore** for marginal farmers, small traders, and low-income professionals holding no-frill accounts.

2. Banks may obtain refinance at **1%** and lend up to **BDT 5 lakh** individually at a maximum **7%** annual rate.

Yours faithfully,
**Md. Abul Kalam**
Director (FID)`,
    body_original: `মহোদয়,

**বিষয়: ১০, ৫০ ও ১০০ টাকার ব্যাংক হিসাবধারীদের জন্য ৭৫০ কোটি টাকার ঘূর্ণায়মান পুনঃঅর্থায়ন স্কিম প্রসঙ্গে।**

১। **এফআইডি সার্কুলার নং-০১, তারিখ: ১২ ফেব্রুয়ারি ২০২০**-এর ধারাবাহিকতায় ১০, ৫০ ও ১০০ টাকার হিসাবধারী প্রান্তিক কৃষক, ক্ষুদ্র ব্যবসায়ী ও স্বল্প আয়ের পেশাজীবীদের জন্য ঘূর্ণায়মান পুনঃঅর্থায়ন স্কিম **৭৫০ কোটি টাকায়** উন্নীত করা হলো।

২। ব্যাংকসমূহ **১%** সুদে পুনঃঅর্থায়ন নিয়ে এককভাবে সর্বোচ্চ **৫ লক্ষ টাকা** পর্যন্ত সর্বোচ্চ **৭%** বার্ষিক সুদে ঋণ বিতরণ করতে পারবে।

বিনীত,
**মো. আবুল কালাম**
পরিচালক (এফআইডি)`,
    summary_en: 'Continues FID Circular No. 01 (2020), expanding the no-frill account holder revolving refinance fund to BDT 750 crore at 1% bank cost / 7% borrower cap.',
    key_points_en: [
      'BDT 750 crore pool for 10/50/100 Taka account holders.',
      '1% refinance rate; 7% borrower cap up to BDT 5 lakh.',
    ],
    annexures: [],
    topics: ['credit-refinance/cmsme', 'credit-refinance/agricultural-credit'],
    tags: ['10 taka account', 'financial inclusion', 'FID', 'refinance'],
    applies_to: ['Scheduled Banks'],
    references: [
      {
        raw_text: 'এফআইডি সার্কুলার নং-০১, তারিখ: ১২ ফেব্রুয়ারি ২০২০',
        raw_text_en: 'FID Circular No. 01, dated 12 February 2020',
        relation: 'in_continuation_of',
        target: { issuer: 'FID', type: 'circular', number: 1, year: 2020, date: '2020-02-12' },
        context_en: 'In continuation of FID Circular No. 01, dated 12 February 2020, the fund expands to BDT 750 crore.',
      },
    ],
    original_filename: 'fid-circular-04-2025-sample.pdf',
  },
  {
    slug: 'fid-circular-01-2026',
    key: { family: 'FID', issuer: 'FID', type: 'circular', number: 1, year: 2026 },
    memo_no: 'BB/FID(Agent)/2026-0117',
    title_en: 'Rural Agent Banking Liquidity Float and Customer Grievance Redressal SLA',
    title_bn: null,
    date_issued: '2026-05-07',
    date_effective: '2026-06-01',
    original_language: 'en',
    addressees: ['All Scheduled Banks Operating Agent Banking'],
    signatory: { name: 'Md. Abul Kalam', designation: 'Director (FID)' },
    body_en: `Dear Sir/Madam,

**Subject: Rural Agent Banking Liquidity Float and Customer Grievance Redressal SLA.**

1. Clarifying **FID Circular No. 03, dated 16 October 2023**, parent banks must provide instant intraday liquidity float lines to rural agent outlets serving remittance and social safety-net beneficiaries.

2. Failed transaction disputes lodged by customers must be resolved within **5 working days**.

Yours faithfully,
**Md. Abul Kalam**
Director (FID)`,
    body_original: `Dear Sir/Madam,

**Subject: Rural Agent Banking Liquidity Float and Customer Grievance Redressal SLA.**

1. Clarifying **FID Circular No. 03, dated 16 October 2023**, parent banks must provide instant intraday liquidity float lines to rural agent outlets serving remittance and social safety-net beneficiaries.

2. Failed transaction disputes lodged by customers must be resolved within **5 working days**.

Yours faithfully,
**Md. Abul Kalam**
Director (FID)`,
    summary_en: 'Clarifies FID Circular No. 03 (2023), introducing intraday agent float lines and a 5-working-day grievance redressal SLA.',
    key_points_en: [
      'Intraday liquidity float for rural remittance-serving agents.',
      '5 working days SLA for customer dispute resolution.',
    ],
    annexures: [],
    topics: ['payments-digital/mfs-psp'],
    tags: ['agent banking', 'grievance redressal', 'FID', '2026'],
    applies_to: ['Scheduled Banks'],
    references: [
      {
        raw_text: 'FID Circular No. 03, dated 16 October 2023',
        raw_text_en: 'FID Circular No. 03, dated 16 October 2023',
        relation: 'clarifies',
        target: { issuer: 'FID', type: 'circular', number: 3, year: 2023, date: '2023-10-16' },
        context_en: 'Clarifying FID Circular No. 03, dated 16 October 2023, banks must provide intraday agent float.',
      },
    ],
    original_filename: 'fid-circular-01-2026-sample.pdf',
  },

  // --- DCM (2) ---
  {
    slug: 'dcm-circular-04-2025',
    key: { family: 'DCM', issuer: 'DCM', type: 'circular', number: 4, year: 2025 },
    memo_no: 'BB/DCM(Clean)/2025-0428',
    title_en: 'Clean Note Policy and ATM Cassette Fitness Sorting for BDT 500 and 1,000 Notes',
    title_bn: null,
    date_issued: '2025-08-14',
    date_effective: '2025-09-01',
    original_language: 'en',
    addressees: ['All Scheduled Banks in Bangladesh'],
    signatory: { name: 'Md. Shamsuddin', designation: 'Director (DCM)' },
    body_en: `Dear Sir/Madam,

**Subject: Clean Note Policy and ATM Cassette Fitness Sorting for BDT 500 and 1,000 Notes.**

1. Supporting **DCM Circular No. 02, dated 19 March 2024**, banks shall load ATMs exclusively with machine-sorted fit **BDT 500** and **BDT 1,000** banknotes free of staples or ink markings.

2. Unfit notes collected at branches must be returned to Bangladesh Bank Currency Offices within **15 working days**.

Yours faithfully,
**Md. Shamsuddin**
Director (DCM)`,
    body_original: `Dear Sir/Madam,

**Subject: Clean Note Policy and ATM Cassette Fitness Sorting for BDT 500 and 1,000 Notes.**

1. Supporting **DCM Circular No. 02, dated 19 March 2024**, banks shall load ATMs exclusively with machine-sorted fit **BDT 500** and **BDT 1,000** banknotes free of staples or ink markings.

2. Unfit notes collected at branches must be returned to Bangladesh Bank Currency Offices within **15 working days**.

Yours faithfully,
**Md. Shamsuddin**
Director (DCM)`,
    summary_en: 'Requires machine-sorted fit BDT 500 and 1,000 notes in ATMs and return of unfit notes within 15 working days.',
    key_points_en: [
      'Only fit, staple-free BDT 500/1,000 notes permitted in ATMs.',
      '15 working days turnaround for returning unfit notes.',
    ],
    annexures: [],
    topics: ['general-admin/operations-holidays'],
    tags: ['clean note', 'ATM', 'DCM', 'banknotes'],
    applies_to: ['Scheduled Banks'],
    references: [
      {
        raw_text: 'DCM Circular No. 02, dated 19 March 2024',
        raw_text_en: 'DCM Circular No. 02, dated 19 March 2024',
        relation: 'refers_to',
        target: { issuer: 'DCM', type: 'circular', number: 2, year: 2024, date: '2024-03-19' },
        context_en: 'Supporting DCM Circular No. 02, dated 19 March 2024, ATMs must load machine-sorted fit notes.',
      },
    ],
    original_filename: 'dcm-circular-04-2025-sample.pdf',
  },
  {
    slug: 'dcm-circular-03-2026',
    key: { family: 'DCM', issuer: 'DCM', type: 'circular', number: 3, year: 2026 },
    memo_no: 'BB/DCM(Hol)/2026-0321',
    title_en: 'Year-End 2026 Bank Holiday Schedule and Continuous Digital Channel Availability',
    title_bn: '২০২৬ সালের বর্ষসমাপনী ব্যাংক ছুটি ও নিরবচ্ছিন্ন ডিজিটাল লেনদেন সেবা প্রসঙ্গে।',
    date_issued: '2026-12-10',
    date_effective: '2026-12-31',
    original_language: 'bn',
    addressees: ['All Scheduled Banks and Financial Institutions'],
    signatory: { name: 'Md. Shamsuddin', designation: 'Director (DCM)' },
    body_en: `Dear Sir/Madam,

**Subject: Year-End 2026 Bank Holiday Schedule and Continuous Digital Channel Availability.**

1. Continuing operational scheduling practices from **DCM Circular No. 01, dated 25 February 2025**, **31 December 2026** shall be observed as a bank holiday for annual closing of accounts, with zero customer counter transactions.

2. ATM booths, internet banking, mobile apps, and card networks must remain continuously active (**24/7**) with standby technical teams.

Yours faithfully,
**Md. Shamsuddin**
Director (DCM)`,
    body_original: `মহোদয়,

**বিষয়: ২০২৬ সালের বর্ষসমাপনী ব্যাংক ছুটি ও নিরবচ্ছিন্ন ডিজিটাল লেনদেন সেবা প্রসঙ্গে।**

১। **ডিসিএম সার্কুলার নং-০১, তারিখ: ২৫ ফেব্রুয়ারি ২০২৫**-এর পরিচালন সময়সূচির ধারাবাহিকতায় বার্ষিক হিসাব সমাপনের জন্য **৩১ ডিসেম্বর ২০২৬** ব্যাংক ছুটি হিসেবে পালিত হবে; এদিন গ্রাহক কাউন্টার লেনদেন বন্ধ থাকবে।

২। এটিএম বুথ, ইন্টারনেট ব্যাংকিং, মোবাইল অ্যাপ এবং কার্ড নেটওয়ার্কসমূহ সার্বক্ষণিক (**২৪/৭**) সচল রাখতে হবে এবং কারিগরি দল প্রস্তুত থাকবে।

বিনীত,
**মো. শামসুদ্দিন**
পরিচালক (ডিসিএম)`,
    summary_en: 'Declares 31 December 2026 a bank closing holiday with no counter service while mandating 24/7 ATM, app, and card network uptime.',
    key_points_en: [
      '31 December 2026 designated annual closing bank holiday.',
      '24/7 uptime required for ATMs, apps, and cards.',
    ],
    annexures: [],
    topics: ['general-admin/operations-holidays'],
    tags: ['bank holiday', '31 December 2026', 'DCM', 'ATM'],
    applies_to: ['Scheduled Banks', 'Finance Companies'],
    references: [
      {
        raw_text: 'ডিসিএম সার্কুলার নং-০১, তারিখ: ২৫ ফেব্রুয়ারি ২০২৫',
        raw_text_en: 'DCM Circular No. 01, dated 25 February 2025',
        relation: 'refers_to',
        target: { issuer: 'DCM', type: 'circular', number: 1, year: 2025, date: '2025-02-25' },
        context_en: 'Continuing scheduling practices from DCM Circular No. 01, dated 25 February 2025.',
      },
    ],
    original_filename: 'dcm-circular-03-2026-sample.pdf',
  },

  // --- FSD (2) ---
  {
    slug: 'fsd-circular-03-2025',
    key: { family: 'FSD', issuer: 'FSD', type: 'circular', number: 3, year: 2025 },
    memo_no: 'BB/FSD(CCyB)/2025-0311',
    title_en: 'Countercyclical Capital Buffer (CCyB) Monitoring Indicators and Credit-to-GDP Gap',
    title_bn: null,
    date_issued: '2025-06-23',
    date_effective: '2025-07-01',
    original_language: 'en',
    addressees: ['Chief Risk Officers and CEOs of All Scheduled Banks'],
    signatory: { name: 'A. K. M. Fazlul Haque', designation: 'Director (FSD)' },
    body_en: `Dear Sir/Madam,

**Subject: Countercyclical Capital Buffer (CCyB) Monitoring Indicators and Credit-to-GDP Gap.**

1. Complementing the D-SIB surcharge under **FSD Circular No. 02, dated 18 September 2023**, banks shall track semi-annual private-sector credit-to-GDP gap ratios against the **2.00%** activation reference threshold.

2. Current CCyB rate remains **0.00%** pending macroprudential committee review.

Yours faithfully,
**A. K. M. Fazlul Haque**
Director (FSD)`,
    body_original: `Dear Sir/Madam,

**Subject: Countercyclical Capital Buffer (CCyB) Monitoring Indicators and Credit-to-GDP Gap.**

1. Complementing the D-SIB surcharge under **FSD Circular No. 02, dated 18 September 2023**, banks shall track semi-annual private-sector credit-to-GDP gap ratios against the **2.00%** activation reference threshold.

2. Current CCyB rate remains **0.00%** pending macroprudential committee review.

Yours faithfully,
**A. K. M. Fazlul Haque**
Director (FSD)`,
    summary_en: 'Establishes semi-annual CCyB monitoring vs the 2.00% credit-to-GDP gap threshold while keeping active CCyB at 0.00%.',
    key_points_en: [
      'Semi-annual credit-to-GDP gap tracking against 2.00% threshold.',
      'Active CCyB currently set at 0.00%.',
    ],
    annexures: [],
    topics: ['prudential-regulation/capital-adequacy'],
    tags: ['CCyB', 'macroprudential', 'FSD', 'credit-to-GDP'],
    applies_to: ['Scheduled Banks'],
    references: [
      {
        raw_text: 'FSD Circular No. 02, dated 18 September 2023',
        raw_text_en: 'FSD Circular No. 02, dated 18 September 2023',
        relation: 'refers_to',
        target: { issuer: 'FSD', type: 'circular', number: 2, year: 2023, date: '2023-09-18' },
        context_en: 'Complementing the D-SIB surcharge under FSD Circular No. 02, dated 18 September 2023.',
      },
    ],
    original_filename: 'fsd-circular-03-2025-sample.pdf',
  },
  {
    slug: 'fsd-circular-02-2026',
    key: { family: 'FSD', issuer: 'FSD', type: 'circular', number: 2, year: 2026 },
    memo_no: 'BB/FSD(FSR)/2026-0226',
    title_en: '2026 Bank-NBFI Interconnectedness and Contagion Stress Test Scenario',
    title_bn: null,
    date_issued: '2026-10-07',
    date_effective: '2026-10-15',
    original_language: 'en',
    addressees: ['All Scheduled Banks and Finance Companies'],
    signatory: { name: 'A. K. M. Fazlul Haque', designation: 'Director (FSD)' },
    body_en: `Dear Sir/Madam,

**Subject: 2026 Bank-NBFI Interconnectedness and Contagion Stress Test Scenario.**

1. Clarifying **FSD Circular No. 01, dated 26 January 2025**, banks and NBFIs must report bilateral interbank money market placements exceeding **BDT 25 crore** within quarterly contagion submissions.

2. Reverse stress tests simulating **30%** rapid wholesale deposit withdrawal must be presented to boards semi-annually.

Yours faithfully,
**A. K. M. Fazlul Haque**
Director (FSD)`,
    body_original: `Dear Sir/Madam,

**Subject: 2026 Bank-NBFI Interconnectedness and Contagion Stress Test Scenario.**

1. Clarifying **FSD Circular No. 01, dated 26 January 2025**, banks and NBFIs must report bilateral interbank money market placements exceeding **BDT 25 crore** within quarterly contagion submissions.

2. Reverse stress tests simulating **30%** rapid wholesale deposit withdrawal must be presented to boards semi-annually.

Yours faithfully,
**A. K. M. Fazlul Haque**
Director (FSD)`,
    summary_en: 'Clarifies FSD Circular No. 01 (2025), requiring disclosure of bilateral placements above BDT 25 crore and semi-annual 30% wholesale run stress tests.',
    key_points_en: [
      'Quarterly disclosure of bilateral placements above BDT 25 crore.',
      'Semi-annual 30% wholesale deposit run reverse stress test.',
    ],
    annexures: [],
    topics: ['general-admin/regulatory-returns', 'prudential-regulation/liquidity-crr-slr'],
    tags: ['interconnectedness', 'stress test', 'FSD', '2026'],
    applies_to: ['Scheduled Banks', 'Finance Companies'],
    references: [
      {
        raw_text: 'FSD Circular No. 01, dated 26 January 2025',
        raw_text_en: 'FSD Circular No. 01, dated 26 January 2025',
        relation: 'clarifies',
        target: { issuer: 'FSD', type: 'circular', number: 1, year: 2025, date: '2025-01-26' },
        context_en: 'Clarifying FSD Circular No. 01, dated 26 January 2025, banks must report bilateral placements above BDT 25 crore.',
      },
    ],
    original_filename: 'fsd-circular-02-2026-sample.pdf',
  },

  // --- CIB (2) ---
  {
    slug: 'cib-circular-03-2025',
    key: { family: 'CIB', issuer: 'CIB', type: 'circular', number: 3, year: 2025 },
    memo_no: 'BB/CIB(Nano)/2025-0322',
    title_en: 'Mandatory CIB Reporting for MFS Nano-Loans and Digital Micro-Credit above BDT 500',
    title_bn: null,
    date_issued: '2025-08-06',
    date_effective: '2025-09-01',
    original_language: 'en',
    addressees: ['All Scheduled Banks and Partner MFS Providers'],
    signatory: { name: 'Md. Anisur Rahman', designation: 'Director (CIB)' },
    body_en: `Dear Sir/Madam,

**Subject: Mandatory CIB Reporting for MFS Nano-Loans and Digital Micro-Credit above BDT 500.**

1. Partner scheduled banks offering app-based nano-loans through MFS channels exceeding **BDT 500** must report active balances, overdue counts, and repayments monthly to CIB.

2. Digital borrowers must receive automated SMS confirmation whenever an adverse default flag is recorded or cleared.

Yours faithfully,
**Md. Anisur Rahman**
Director (CIB)`,
    body_original: `Dear Sir/Madam,

**Subject: Mandatory CIB Reporting for MFS Nano-Loans and Digital Micro-Credit above BDT 500.**

1. Partner scheduled banks offering app-based nano-loans through MFS channels exceeding **BDT 500** must report active balances, overdue counts, and repayments monthly to CIB.

2. Digital borrowers must receive automated SMS confirmation whenever an adverse default flag is recorded or cleared.

Yours faithfully,
**Md. Anisur Rahman**
Director (CIB)`,
    summary_en: 'Extends monthly CIB credit bureau reporting to app-based MFS nano-loans above BDT 500 with automated borrower SMS alerts.',
    key_points_en: [
      'Monthly CIB reporting for MFS nano-loans above BDT 500.',
      'Mandatory automated SMS alerts on default flag changes.',
    ],
    annexures: [],
    topics: ['general-admin/regulatory-returns', 'payments-digital/mfs-psp'],
    tags: ['nano-loan', 'MFS', 'CIB', 'digital credit'],
    applies_to: ['Scheduled Banks', 'MFS Providers'],
    references: [],
    original_filename: 'cib-circular-03-2025-sample.pdf',
  },
  {
    slug: 'cib-circular-04-2026',
    key: { family: 'CIB', issuer: 'CIB', type: 'circular', number: 4, year: 2026 },
    memo_no: 'BB/CIB(WD)/2026-0409',
    title_en: 'Unified Real-Time Willful Defaulter Tagging via CIB API for Banks and NBFIs',
    title_bn: null,
    date_issued: '2026-09-16',
    date_effective: '2026-10-01',
    original_language: 'en',
    addressees: ['All Scheduled Banks and Finance Companies'],
    signatory: { name: 'Md. Anisur Rahman', designation: 'Director (CIB)' },
    body_en: `Dear Sir/Madam,

**Subject: Unified Real-Time Willful Defaulter Tagging via CIB API for Banks and NBFIs.**

1. Clarifying **CIB Circular No. 01, dated 11 March 2026**, finalized willful defaulter flags from both scheduled banks and finance companies must sync via the CIB REST API within **24 hours** of board approval.

2. Historical dispute resolution records must remain auditable for **7 years**.

Yours faithfully,
**Md. Anisur Rahman**
Director (CIB)`,
    body_original: `Dear Sir/Madam,

**Subject: Unified Real-Time Willful Defaulter Tagging via CIB API for Banks and NBFIs.**

1. Clarifying **CIB Circular No. 01, dated 11 March 2026**, finalized willful defaulter flags from both scheduled banks and finance companies must sync via the CIB REST API within **24 hours** of board approval.

2. Historical dispute resolution records must remain auditable for **7 years**.

Yours faithfully,
**Md. Anisur Rahman**
Director (CIB)`,
    summary_en: 'Clarifies CIB Circular No. 01 (2026), unifying real-time bank and NBFI willful defaulter tagging within 24 hours via REST API.',
    key_points_en: [
      '24-hour CIB REST API sync for bank and NBFI willful defaulters.',
      '7-year audit trail on dispute records.',
    ],
    annexures: [],
    topics: ['general-admin/regulatory-returns'],
    tags: ['CIB API', 'willful defaulter', 'NBFI', '2026'],
    applies_to: ['Scheduled Banks', 'Finance Companies'],
    references: [
      {
        raw_text: 'CIB Circular No. 01, dated 11 March 2026',
        raw_text_en: 'CIB Circular No. 01, dated 11 March 2026',
        relation: 'clarifies',
        target: { issuer: 'CIB', type: 'circular', number: 1, year: 2026, date: '2026-03-11' },
        context_en: 'Clarifying CIB Circular No. 01, dated 11 March 2026, willful defaulter flags sync within 24 hours.',
      },
    ],
    original_filename: 'cib-circular-04-2026-sample.pdf',
  },

  // --- ICTD (2) ---
  {
    slug: 'ictd-circular-03-2025',
    key: { family: 'ICTD', issuer: 'ICTD', type: 'circular', number: 3, year: 2025 },
    memo_no: 'BB/ICTD(Fraud)/2025-0329',
    title_en: 'Digital Banking Fraud Prevention, Velocity Limits, and Phishing Takedown Response',
    title_bn: null,
    date_issued: '2025-10-29',
    date_effective: '2025-11-15',
    original_language: 'en',
    addressees: ['All Scheduled Banks, Finance Companies, and MFS Providers'],
    signatory: { name: 'Md. Abdul Wadud', designation: 'Director (ICTD)' },
    body_en: `Dear Sir/Madam,

**Subject: Digital Banking Fraud Prevention, Velocity Limits, and Phishing Takedown Response.**

1. Institutions must enforce device-binding, adaptive transaction velocity limits, and instant push/SMS alerts for every digital transfer exceeding **BDT 1,000**.

2. Confirmed phishing domains spoofing a regulated institution must be reported for takedown within **4 hours** of discovery.

Yours faithfully,
**Md. Abdul Wadud**
Director (ICTD)`,
    body_original: `Dear Sir/Madam,

**Subject: Digital Banking Fraud Prevention, Velocity Limits, and Phishing Takedown Response.**

1. Institutions must enforce device-binding, adaptive transaction velocity limits, and instant push/SMS alerts for every digital transfer exceeding **BDT 1,000**.

2. Confirmed phishing domains spoofing a regulated institution must be reported for takedown within **4 hours** of discovery.

Yours faithfully,
**Md. Abdul Wadud**
Director (ICTD)`,
    summary_en: 'Mandates device-binding, velocity limits, instant alerts above BDT 1,000, and 4-hour phishing domain takedown escalation.',
    key_points_en: [
      'Device-binding and velocity limits across digital banking apps.',
      '4-hour takedown initiation SLA for phishing domains.',
    ],
    annexures: [],
    topics: ['payments-digital/cybersecurity'],
    tags: ['fraud prevention', 'phishing', 'device binding', 'ICTD'],
    applies_to: ['Scheduled Banks', 'Finance Companies', 'MFS Providers'],
    references: [],
    original_filename: 'ictd-circular-03-2025-sample.pdf',
  },
  {
    slug: 'ictd-circular-02-2026',
    key: { family: 'ICTD', issuer: 'ICTD', type: 'circular', number: 2, year: 2026 },
    memo_no: 'BB/ICTD(ZT)/2026-0218',
    title_en: 'Zero-Trust API Authentication and Annual Red-Team Cyber Exercise Mandate',
    title_bn: null,
    date_issued: '2026-07-23',
    date_effective: '2026-08-01',
    original_language: 'en',
    addressees: ['CISOs and Managing Directors of All Scheduled Banks and NBFIs'],
    signatory: { name: 'Md. Abdul Wadud', designation: 'Director (ICTD)' },
    body_en: `Dear Sir/Madam,

**Subject: Zero-Trust API Authentication and Annual Red-Team Cyber Exercise Mandate.**

1. Complementing disaster recovery standards in **ICTD Circular No. 01, dated 27 August 2025**, banks must implement zero-trust mutual TLS across internal microservices and third-party banking APIs.

2. At least **1** independent red-team adversary simulation exercise must be executed annually with executive findings shared with BB CIRT within **15 days**.

Yours faithfully,
**Md. Abdul Wadud**
Director (ICTD)`,
    body_original: `Dear Sir/Madam,

**Subject: Zero-Trust API Authentication and Annual Red-Team Cyber Exercise Mandate.**

1. Complementing disaster recovery standards in **ICTD Circular No. 01, dated 27 August 2025**, banks must implement zero-trust mutual TLS across internal microservices and third-party banking APIs.

2. At least **1** independent red-team adversary simulation exercise must be executed annually with executive findings shared with BB CIRT within **15 days**.

Yours faithfully,
**Md. Abdul Wadud**
Director (ICTD)`,
    summary_en: 'Mandates zero-trust mTLS API authentication and annual independent red-team cyber exercises reported to BB CIRT within 15 days.',
    key_points_en: [
      'Zero-trust mTLS across internal and partner APIs.',
      'Annual red-team exercise filed with BB CIRT within 15 days.',
    ],
    annexures: [],
    topics: ['payments-digital/cybersecurity'],
    tags: ['zero-trust', 'red-team', 'API security', 'ICTD', '2026'],
    applies_to: ['Scheduled Banks', 'Finance Companies'],
    references: [
      {
        raw_text: 'ICTD Circular No. 01, dated 27 August 2025',
        raw_text_en: 'ICTD Circular No. 01, dated 27 August 2025',
        relation: 'refers_to',
        target: { issuer: 'ICTD', type: 'circular', number: 1, year: 2025, date: '2025-08-27' },
        context_en: 'Complementing disaster recovery standards in ICTD Circular No. 01, dated 27 August 2025.',
      },
    ],
    original_filename: 'ictd-circular-02-2026-sample.pdf',
  },

  // --- DBI (2) ---
  {
    slug: 'dbi-circular-04-2025',
    key: { family: 'DBI', issuer: 'DBI', type: 'circular', number: 4, year: 2025 },
    memo_no: 'BB/DBI(RBS)/2025-0415',
    title_en: 'Risk-Based On-Site Inspection Scoring Methodology and Supervisory Rating',
    title_bn: null,
    date_issued: '2025-09-04',
    date_effective: '2025-10-01',
    original_language: 'en',
    addressees: ['Managing Directors/CEOs of All Scheduled Banks'],
    signatory: { name: 'Md. Monirul Islam', designation: 'Director (DBI)' },
    body_en: `Dear Sir/Madam,

**Subject: Risk-Based On-Site Inspection Scoring Methodology and Supervisory Rating.**

1. Building on **DBI-1 Circular No. 01, dated 14 March 2022**, on-site inspection reports shall assign composite CAMELS-aligned risk ratings on a **1** to **5** scale, weighting asset quality at **30%**.

2. Banks rated **4** or **5** must submit monthly turnaround progress briefings to DBI.

Yours faithfully,
**Md. Monirul Islam**
Director (DBI)`,
    body_original: `Dear Sir/Madam,

**Subject: Risk-Based On-Site Inspection Scoring Methodology and Supervisory Rating.**

1. Building on **DBI-1 Circular No. 01, dated 14 March 2022**, on-site inspection reports shall assign composite CAMELS-aligned risk ratings on a **1** to **5** scale, weighting asset quality at **30%**.

2. Banks rated **4** or **5** must submit monthly turnaround progress briefings to DBI.

Yours faithfully,
**Md. Monirul Islam**
Director (DBI)`,
    summary_en: 'Introduces 1-to-5 risk-based supervisory scoring (30% asset quality weight) with monthly turnaround briefings for banks rated 4 or 5.',
    key_points_en: [
      'CAMELS-aligned 1 to 5 risk rating (30% asset quality weight).',
      'Monthly turnaround briefings required for ratings 4 and 5.',
    ],
    annexures: [],
    topics: ['prudential-regulation/corporate-governance'],
    tags: ['CAMELS', 'risk-based supervision', 'DBI'],
    applies_to: ['Scheduled Banks'],
    references: [
      {
        raw_text: 'DBI-1 Circular No. 01, dated 14 March 2022',
        raw_text_en: 'DBI-1 Circular No. 01, dated 14 March 2022',
        relation: 'refers_to',
        target: { issuer: 'DBI-1', type: 'circular', number: 1, year: 2022, date: '2022-03-14' },
        context_en: 'Building on DBI-1 Circular No. 01, dated 14 March 2022, inspections assign 1-5 risk ratings.',
      },
    ],
    original_filename: 'dbi-circular-04-2025-sample.pdf',
  },
  {
    slug: 'dbi-circular-03-2026',
    key: { family: 'DBI', issuer: 'DBI', type: 'circular', number: 3, year: 2026 },
    memo_no: 'BB/DBI(CBS)/2026-0306',
    title_en: 'Continuous Off-Site and On-Site CBS Exception Audit Integration for 2026',
    title_bn: null,
    date_issued: '2026-11-26',
    date_effective: '2026-12-15',
    original_language: 'en',
    addressees: ['Heads of Internal Control and Compliance of All Scheduled Banks'],
    signatory: { name: 'Md. Monirul Islam', designation: 'Director (DBI)' },
    body_en: `Dear Sir/Madam,

**Subject: Continuous Off-Site and On-Site CBS Exception Audit Integration for 2026.**

1. Strengthening audit trail standards under **DBI-2 Circular No. 03, dated 06 May 2024**, banks must grant read-only encrypted supervisory feeds for automated CBS override exceptions above **BDT 1 crore**.

2. Alerts must be logged within **15 minutes** and preserved immutably for **7 years**.

Yours faithfully,
**Md. Monirul Islam**
Director (DBI)`,
    body_original: `Dear Sir/Madam,

**Subject: Continuous Off-Site and On-Site CBS Exception Audit Integration for 2026.**

1. Strengthening audit trail standards under **DBI-2 Circular No. 03, dated 06 May 2024**, banks must grant read-only encrypted supervisory feeds for automated CBS override exceptions above **BDT 1 crore**.

2. Alerts must be logged within **15 minutes** and preserved immutably for **7 years**.

Yours faithfully,
**Md. Monirul Islam**
Director (DBI)`,
    summary_en: 'Requires encrypted read-only supervisory CBS override feeds above BDT 1 crore, 15-minute alert logging, and 7-year immutable retention.',
    key_points_en: [
      'Read-only supervisory feeds for CBS overrides above BDT 1 crore.',
      '15-minute alert logging and 7-year retention.',
    ],
    annexures: [],
    topics: ['prudential-regulation/corporate-governance', 'general-admin/regulatory-returns'],
    tags: ['CBS exception', 'continuous audit', 'DBI', '2026'],
    applies_to: ['Scheduled Banks'],
    references: [
      {
        raw_text: 'DBI-2 Circular No. 03, dated 06 May 2024',
        raw_text_en: 'DBI-2 Circular No. 03, dated 06 May 2024',
        relation: 'refers_to',
        target: { issuer: 'DBI-2', type: 'circular', number: 3, year: 2024, date: '2024-05-06' },
        context_en: 'Strengthening audit trail standards under DBI-2 Circular No. 03, dated 06 May 2024.',
      },
    ],
    original_filename: 'dbi-circular-03-2026-sample.pdf',
  },
];
