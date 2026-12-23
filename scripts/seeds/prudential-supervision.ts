import type { SeedInput } from './types.js';

export const PRUDENTIAL_SUPERVISION_SEEDS: SeedInput[] = [
  {
    slug: 'brpd-circular-18-2014',
    key: { family: 'BRPD', issuer: 'BRPD', type: 'circular', number: 18, year: 2014 },
    memo_no: 'BB/BRPD(BFIS)/2014-1821',
    title_en: 'Guidelines on Risk Based Capital Adequacy (Revised Regulatory Capital Framework under Basel III)',
    title_bn: null,
    date_issued: '2014-12-21',
    date_effective: '2015-01-01',
    original_language: 'en',
    addressees: ['Managing Directors/CEOs of All Scheduled Banks in Bangladesh'],
    signatory: { name: 'Md. Shah Alam', designation: 'General Manager (BRPD)' },
    body_en: `Dear Sir/Madam,

**Subject: Guidelines on Risk Based Capital Adequacy (Basel III Framework).**

1. Scheduled banks in Bangladesh shall maintain a minimum Capital to Risk-Weighted Assets Ratio (CRAR) of **10.00%** of total Risk-Weighted Assets (RWA), plus a Capital Conservation Buffer (CCB) of **2.50%**, bringing total minimum capital to **12.50%**.

2. Common Equity Tier 1 (CET1) capital shall not fall below **4.50%** of RWA, and total Tier 1 capital shall remain at least **6.00%**.

3. Minimum Leverage Ratio is fixed at **3.00%** on Tier 1 capital relative to total exposure.

Yours faithfully,
**Md. Shah Alam**
General Manager (BRPD)`,
    body_original: `Dear Sir/Madam,

**Subject: Guidelines on Risk Based Capital Adequacy (Basel III Framework).**

1. Scheduled banks in Bangladesh shall maintain a minimum Capital to Risk-Weighted Assets Ratio (CRAR) of **10.00%** of total Risk-Weighted Assets (RWA), plus a Capital Conservation Buffer (CCB) of **2.50%**, bringing total minimum capital to **12.50%**.

2. Common Equity Tier 1 (CET1) capital shall not fall below **4.50%** of RWA, and total Tier 1 capital shall remain at least **6.00%**.

3. Minimum Leverage Ratio is fixed at **3.00%** on Tier 1 capital relative to total exposure.

Yours faithfully,
**Md. Shah Alam**
General Manager (BRPD)`,
    summary_en: 'Establishes Basel III capital adequacy thresholds: 10.00% CRAR, 2.50% CCB (12.50% total), 4.50% CET1, 6.00% Tier 1, and 3.00% leverage ratio.',
    key_points_en: [
      '10.00% CRAR plus 2.50% Capital Conservation Buffer (12.50% total).',
      'Minimum CET1 at 4.50% and Tier 1 at 6.00%.',
      'Minimum Leverage Ratio fixed at 3.00%.',
    ],
    annexures: [],
    topics: ['prudential-regulation/capital-adequacy'],
    tags: ['Basel III', 'CRAR', 'CET1', 'capital adequacy'],
    applies_to: ['Scheduled Banks'],
    references: [],
    original_filename: 'brpd-circular-18-2014-sample.pdf',
  },
  {
    slug: 'brpd-circular-08-2019',
    key: { family: 'BRPD', issuer: 'BRPD', type: 'circular', number: 8, year: 2019 },
    memo_no: 'BB/BRPD(P-1)/2019-0802',
    title_en: 'Temporary Relaxation of Past-Due Thresholds for Loan Classification',
    title_bn: null,
    date_issued: '2019-04-21',
    date_effective: '2019-04-21',
    original_language: 'en',
    addressees: ['Managing Directors/CEOs of All Scheduled Banks in Bangladesh'],
    signatory: { name: 'Abu Farah Md. Nasser', designation: 'General Manager (BRPD)' },
    body_en: `Dear Sir/Madam,

**Subject: Temporary Relaxation of Past-Due Thresholds for Loan Classification.**

1. Partially amending **BRPD Circular No. 14, dated 23 September 2012**, the past-due counting period for term loans shall commence after **6 months** from the due installment date rather than 3 months.

2. All specific provisioning percentages for Sub-standard (20%), Doubtful (50%), and Bad/Loss (100%) categories remain unchanged.

Yours faithfully,
**Abu Farah Md. Nasser**
General Manager (BRPD)`,
    body_original: `Dear Sir/Madam,

**Subject: Temporary Relaxation of Past-Due Thresholds for Loan Classification.**

1. Partially amending **BRPD Circular No. 14, dated 23 September 2012**, the past-due counting period for term loans shall commence after **6 months** from the due installment date rather than 3 months.

2. All specific provisioning percentages for Sub-standard (20%), Doubtful (50%), and Bad/Loss (100%) categories remain unchanged.

Yours faithfully,
**Abu Farah Md. Nasser**
General Manager (BRPD)`,
    summary_en: 'Temporarily extended past-due counting for term loans to 6 months, partially amending BRPD Circular No. 14 (2012) while keeping 20%/50%/100% provisioning.',
    key_points_en: [
      'Partially amends BRPD Circular No. 14 (2012).',
      'Shifted term loan past-due start from 3 to 6 months.',
      'Provisioning rates kept at 20%, 50%, and 100%.',
    ],
    annexures: [],
    topics: ['prudential-regulation/loan-classification'],
    tags: ['NPL', 'past-due', 'loan classification', 'BRPD'],
    applies_to: ['Scheduled Banks'],
    references: [
      {
        raw_text: 'BRPD Circular No. 14, dated 23 September 2012',
        raw_text_en: 'BRPD Circular No. 14, dated 23 September 2012',
        relation: 'partially_amends',
        target: { issuer: 'BRPD', type: 'circular', number: 14, year: 2012, date: '2012-09-23' },
        context_en: 'Partially amending BRPD Circular No. 14, dated 23 September 2012, the past-due counting period for term loans shall commence after 6 months.',
      },
    ],
    original_filename: 'brpd-circular-08-2019-sample.pdf',
  },
  {
    slug: 'brpd-circular-03-2024',
    key: { family: 'BRPD', issuer: 'BRPD', type: 'circular', number: 3, year: 2024 },
    memo_no: 'BB/BRPD(CG)/2024-0311',
    title_en: 'Corporate Governance, Board Size, and Fit-and-Proper Criteria for Bank Directors',
    title_bn: 'ব্যাংক পরিচালকদের কর্পোরেট সুশাসন, পর্ষদের আকার এবং ফিট অ্যান্ড প্রপার মানদণ্ড প্রসঙ্গে।',
    date_issued: '2024-02-11',
    date_effective: '2024-02-11',
    original_language: 'bn',
    addressees: ['Chairmen and Managing Directors of All Scheduled Banks'],
    signatory: { name: 'Mohammad Shahriar Siddiqui', designation: 'Director (BRPD)' },
    body_en: `Dear Sir/Madam,

**Subject: Corporate Governance, Board Size, and Fit-and-Proper Criteria for Bank Directors.**

1. The Board of Directors of a scheduled bank shall consist of no more than **20** directors, including at least **3** independent directors, with maximum **3** members from any single family.

2. Nominee and sponsor directors must possess at least **10 years** of relevant management or professional experience and clean Credit Information Bureau (CIB) records.

3. Chief Executive Officer appointments require prior Bangladesh Bank approval and minimum **15 years** of banking experience.

Yours faithfully,
**Mohammad Shahriar Siddiqui**
Director (BRPD)`,
    body_original: `মহোদয়,

**বিষয়: ব্যাংক পরিচালকদের কর্পোরেট সুশাসন, পর্ষদের আকার এবং ফিট অ্যান্ড প্রপার মানদণ্ড প্রসঙ্গে।**

১। তফসিলি ব্যাংকের পরিচালনা পর্ষদে সর্বোচ্চ **২০** জন পরিচালক থাকবেন, যার মধ্যে ন্যূনতম **৩** জন স্বতন্ত্র পরিচালক এবং একক পরিবার হতে সর্বোচ্চ **৩** জন সদস্য থাকতে পারবেন।

২। মনোনীত ও উদ্যোক্তা পরিচালকদের ন্যূনতম **১০ বছরের** প্রাসঙ্গিক ব্যবস্থাপনা বা পেশাগত অভিজ্ঞতা এবং পরিচ্ছন্ন ক্রেডিট ইনফরমেশন ব্যুরো (সিআইবি) রেকর্ড থাকতে হবে।

৩। প্রধান নির্বাহী কর্মকর্তা নিয়োগের ক্ষেত্রে বাংলাদেশ ব্যাংকের পূর্বানুমোদন এবং ন্যূনতম **১৫ বছরের** ব্যাংকিং অভিজ্ঞতা আবশ্যক।

বিনীত,
**মোহাম্মদ শাহরিয়ার সিদ্দিকী**
পরিচালক (বিআরপিডি)`,
    summary_en: 'Caps scheduled bank boards at 20 directors (min 3 independent, max 3 per family), requires 10 years experience and clean CIB for directors, and 15 years for CEOs.',
    key_points_en: [
      'Max 20 board members, min 3 independent directors, max 3 per family.',
      '10 years experience and clean CIB record required for directors.',
      '15 years banking experience and BB approval required for CEOs.',
    ],
    annexures: [],
    topics: ['prudential-regulation/corporate-governance'],
    tags: ['corporate governance', 'board of directors', 'fit and proper', 'CEO'],
    applies_to: ['Scheduled Banks'],
    references: [],
    original_filename: 'brpd-circular-03-2024-sample.pdf',
  },
  {
    slug: 'brpd-circular-11-2025',
    key: { family: 'BRPD', issuer: 'BRPD', type: 'circular', number: 11, year: 2025 },
    memo_no: 'BB/BRPD(Rates)/2025-1104',
    title_en: 'Transparency in Interest Rate Disclosure and Schedule of Banking Charges',
    title_bn: null,
    date_issued: '2025-05-26',
    date_effective: '2025-07-01',
    original_language: 'en',
    addressees: ['Managing Directors/CEOs of All Scheduled Banks'],
    signatory: { name: 'Mohammad Shahriar Siddiqui', designation: 'Director (BRPD)' },
    body_en: `Dear Sir/Madam,

**Subject: Transparency in Interest Rate Disclosure and Schedule of Banking Charges.**

1. All scheduled banks must publish updated lending rates, deposit rates, and complete Schedule of Charges prominently on their public websites and branch notice boards, notifying customers at least **30 days** prior to upward fee revisions.

2. Early settlement fees on cottage, micro, and small enterprise loans shall be waived entirely (**0%**).

3. Banks must align benchmark deposit and lending pricing with the monetary policy stance under **MPD Circular No. 02, dated 18 February 2025**.

Yours faithfully,
**Mohammad Shahriar Siddiqui**
Director (BRPD)`,
    body_original: `Dear Sir/Madam,

**Subject: Transparency in Interest Rate Disclosure and Schedule of Banking Charges.**

1. All scheduled banks must publish updated lending rates, deposit rates, and complete Schedule of Charges prominently on their public websites and branch notice boards, notifying customers at least **30 days** prior to upward fee revisions.

2. Early settlement fees on cottage, micro, and small enterprise loans shall be waived entirely (**0%**).

3. Banks must align benchmark deposit and lending pricing with the monetary policy stance under **MPD Circular No. 02, dated 18 February 2025**.

Yours faithfully,
**Mohammad Shahriar Siddiqui**
Director (BRPD)`,
    summary_en: 'Requires public disclosure of interest rates and charges with 30 days advance notice for fee increases, 0% early settlement fee on CMSME loans, and alignment with MPD Circular No. 02 (2025).',
    key_points_en: [
      '30-day advance customer notice before fee revisions.',
      '0% early settlement fee on CMSME loans.',
      'References MPD Circular No. 02 (2025).',
    ],
    annexures: [],
    topics: ['prudential-regulation/interest-rate'],
    tags: ['interest rate', 'schedule of charges', 'consumer protection'],
    applies_to: ['Scheduled Banks'],
    references: [
      {
        raw_text: 'MPD Circular No. 02, dated 18 February 2025',
        raw_text_en: 'MPD Circular No. 02, dated 18 February 2025',
        relation: 'refers_to',
        target: { issuer: 'MPD', type: 'circular', number: 2, year: 2025, date: '2025-02-18' },
        context_en: 'Banks must align benchmark deposit and lending pricing with MPD Circular No. 02, dated 18 February 2025.',
      },
    ],
    original_filename: 'brpd-circular-11-2025-sample.pdf',
  },
  {
    slug: 'dos-circular-02-2018',
    key: { family: 'DOS', issuer: 'DOS', type: 'circular', number: 2, year: 2018 },
    memo_no: 'BB/DOS(ADR)/2018-0215',
    title_en: 'Revised Advance-to-Deposit Ratio (ADR) and Investment-to-Deposit Ratio (IDR) Limits',
    title_bn: null,
    date_issued: '2018-01-30',
    date_effective: '2018-06-30',
    original_language: 'en',
    addressees: ['Managing Directors/CEOs of All Scheduled Banks'],
    signatory: { name: 'Shamsul Arafin', designation: 'Deputy General Manager (DOS)' },
    body_en: `Dear Sir/Madam,

**Subject: Revised Advance-to-Deposit Ratio (ADR) and Investment-to-Deposit Ratio (IDR) Limits.**

1. To prevent excessive credit expansion and maintain balance sheet liquidity, the maximum Advance-to-Deposit Ratio (ADR) for conventional banks is refixed at **83.50%**, and the Investment-to-Deposit Ratio (IDR) for Islamic banks is refixed at **89.00%**.

2. Banks exceeding these ceilings must submit a quarterly time-bound reduction plan to the Department of Off-Site Supervision.

Yours faithfully,
**Shamsul Arafin**
Deputy General Manager (DOS)`,
    body_original: `Dear Sir/Madam,

**Subject: Revised Advance-to-Deposit Ratio (ADR) and Investment-to-Deposit Ratio (IDR) Limits.**

1. To prevent excessive credit expansion and maintain balance sheet liquidity, the maximum Advance-to-Deposit Ratio (ADR) for conventional banks is refixed at **83.50%**, and the Investment-to-Deposit Ratio (IDR) for Islamic banks is refixed at **89.00%**.

2. Banks exceeding these ceilings must submit a quarterly time-bound reduction plan to the Department of Off-Site Supervision.

Yours faithfully,
**Shamsul Arafin**
Deputy General Manager (DOS)`,
    summary_en: 'Sets ADR cap at 83.50% for conventional banks and IDR cap at 89.00% for Islamic banks, requiring reduction plans for breaches.',
    key_points_en: [
      'ADR cap 83.50% for conventional banks.',
      'IDR cap 89.00% for Shariah-based Islamic banks.',
      'Quarterly reduction plan required if exceeded.',
    ],
    annexures: [],
    topics: ['prudential-regulation/liquidity-crr-slr'],
    tags: ['ADR', 'IDR', 'liquidity', 'DOS'],
    applies_to: ['Scheduled Banks'],
    references: [],
    original_filename: 'dos-circular-02-2018-sample.pdf',
  },
  {
    slug: 'dos-circular-01-2023',
    key: { family: 'DOS', issuer: 'DOS', type: 'circular', number: 1, year: 2023 },
    memo_no: 'BB/DOS(LCR)/2023-0122',
    title_en: 'Liquidity Coverage Ratio (LCR) and Net Stable Funding Ratio (NSFR) Compliance',
    title_bn: null,
    date_issued: '2023-02-19',
    date_effective: '2023-03-01',
    original_language: 'en',
    addressees: ['Managing Directors/CEOs of All Scheduled Banks'],
    signatory: { name: 'Shamsul Arafin', designation: 'Director (DOS)' },
    body_en: `Dear Sir/Madam,

**Subject: Liquidity Coverage Ratio (LCR) and Net Stable Funding Ratio (NSFR) Compliance.**

1. In continuation of **DOS Circular No. 02, dated 30 January 2018**, all scheduled banks shall maintain a minimum Liquidity Coverage Ratio (LCR) of **100%** and a Net Stable Funding Ratio (NSFR) exceeding **100%** at all times.

2. High-Quality Liquid Assets (HQLA) eligible for LCR must be unencumbered and reported monthly within **15 days** after month end.

Yours faithfully,
**Shamsul Arafin**
Director (DOS)`,
    body_original: `Dear Sir/Madam,

**Subject: Liquidity Coverage Ratio (LCR) and Net Stable Funding Ratio (NSFR) Compliance.**

1. In continuation of **DOS Circular No. 02, dated 30 January 2018**, all scheduled banks shall maintain a minimum Liquidity Coverage Ratio (LCR) of **100%** and a Net Stable Funding Ratio (NSFR) exceeding **100%** at all times.

2. High-Quality Liquid Assets (HQLA) eligible for LCR must be unencumbered and reported monthly within **15 days** after month end.

Yours faithfully,
**Shamsul Arafin**
Director (DOS)`,
    summary_en: 'Continues DOS Circular No. 02 (2018), mandating LCR >= 100%, NSFR > 100%, and monthly HQLA reporting within 15 days.',
    key_points_en: [
      'LCR minimum 100% and NSFR above 100%.',
      'Monthly HQLA reporting within 15 days.',
      'Continues DOS Circular No. 02 (2018).',
    ],
    annexures: [],
    topics: ['prudential-regulation/liquidity-crr-slr'],
    tags: ['LCR', 'NSFR', 'HQLA', 'Basel III', 'liquidity'],
    applies_to: ['Scheduled Banks'],
    references: [
      {
        raw_text: 'DOS Circular No. 02, dated 30 January 2018',
        raw_text_en: 'DOS Circular No. 02, dated 30 January 2018',
        relation: 'in_continuation_of',
        target: { issuer: 'DOS', type: 'circular', number: 2, year: 2018, date: '2018-01-30' },
        context_en: 'In continuation of DOS Circular No. 02, dated 30 January 2018, banks shall maintain LCR of 100% and NSFR exceeding 100%.',
      },
    ],
    original_filename: 'dos-circular-01-2023-sample.pdf',
  },
  {
    slug: 'dos-circular-06-2024',
    key: { family: 'DOS', issuer: 'DOS', type: 'circular', number: 6, year: 2024 },
    memo_no: 'BB/DOS(EDW)/2024-0617',
    title_en: 'Enterprise Data Warehouse (EDW) Validation Rules for Statutory Banking Returns',
    title_bn: 'সংবিধিবদ্ধ ব্যাংকিং বিবরণীর জন্য এন্টারপ্রাইজ ডেটা ওয়্যারহাউস (ইডিডব্লিউ) যাচাইকরণ বিধি প্রসঙ্গে।',
    date_issued: '2024-08-19',
    date_effective: '2024-09-01',
    original_language: 'bn',
    addressees: ['All Scheduled Banks in Bangladesh'],
    signatory: { name: 'Shamsul Arafin', designation: 'Director (DOS)' },
    body_en: `Dear Sir/Madam,

**Subject: Enterprise Data Warehouse (EDW) Validation Rules for Statutory Banking Returns.**

1. Scheduled banks must validate automated Statement of Affairs and weekly position templates prior to upload to the EDW portal, ensuring zero reconciliation variance exceeding **0.01%**.

2. Revised templates must be signed off digitally by the Chief Financial Officer and Head of Internal Control within **24 hours** of submission.

Yours faithfully,
**Shamsul Arafin**
Director (DOS)`,
    body_original: `মহোদয়,

**বিষয়: সংবিধিবদ্ধ ব্যাংকিং বিবরণীর জন্য এন্টারপ্রাইজ ডেটা ওয়্যারহাউস (ইডিডব্লিউ) যাচাইকরণ বিধি প্রসঙ্গে।**

১। তফসিলি ব্যাংকসমূহকে ইডিডব্লিউ পোর্টালে আপলোডের পূর্বে স্বয়ংক্রিয় স্টেটমেন্ট অব অ্যাফেয়ার্স এবং সাপ্তাহিক পজিশন টেমপ্লেট যাচাই করতে হবে, যাতে সমন্বয় পার্থক্য **০.০১%**-এর বেশি না হয়।

২। সংশোধিত টেমপ্লেটসমূহ দাখিলের **২৪ ঘণ্টার** মধ্যে প্রধান আর্থিক কর্মকর্তা এবং অভ্যন্তরীণ নিয়ন্ত্রণ প্রধান কর্তৃক ডিজিটালভাবে অনুমোদিত হতে হবে।

বিনীত,
**শামসুল আরেফীন**
পরিচালক (ডিওএস)`,
    summary_en: 'Sets a 0.01% variance ceiling on automated EDW statutory returns and mandates CFO/ICC sign-off within 24 hours.',
    key_points_en: [
      '0.01% max reconciliation variance on EDW uploads.',
      'CFO and ICC digital sign-off required within 24 hours.',
    ],
    annexures: [],
    topics: ['general-admin/regulatory-returns'],
    tags: ['EDW', 'statutory returns', 'DOS', 'reconciliation'],
    applies_to: ['Scheduled Banks'],
    references: [],
    original_filename: 'dos-circular-06-2024-sample.pdf',
  },
  {
    slug: 'dfim-circular-01-2022',
    key: { family: 'DFIM', issuer: 'DFIM', type: 'circular', number: 1, year: 2022 },
    memo_no: 'BB/DFIM/2022-0109',
    title_en: 'Minimum Paid-Up Capital and CAR Norms for Finance Companies (NBFIs)',
    title_bn: null,
    date_issued: '2022-01-17',
    date_effective: '2022-02-01',
    original_language: 'en',
    addressees: ['Managing Directors/CEOs of All Non-Bank Financial Institutions'],
    signatory: { name: 'Md. Zulkar Nayn', designation: 'Director (DFIM)' },
    body_en: `Dear Sir/Madam,

**Subject: Minimum Paid-Up Capital and CAR Norms for Finance Companies (NBFIs).**

1. All licensed finance companies shall maintain minimum paid-up capital of **BDT 100 crore** and a Capital Adequacy Ratio (CAR) of at least **10.00%** of Risk-Weighted Assets.

2. Single borrower exposure shall not exceed **15%** of total regulatory capital without prior Bangladesh Bank consent.

Yours faithfully,
**Md. Zulkar Nayn**
Director (DFIM)`,
    body_original: `Dear Sir/Madam,

**Subject: Minimum Paid-Up Capital and CAR Norms for Finance Companies (NBFIs).**

1. All licensed finance companies shall maintain minimum paid-up capital of **BDT 100 crore** and a Capital Adequacy Ratio (CAR) of at least **10.00%** of Risk-Weighted Assets.

2. Single borrower exposure shall not exceed **15%** of total regulatory capital without prior Bangladesh Bank consent.

Yours faithfully,
**Md. Zulkar Nayn**
Director (DFIM)`,
    summary_en: 'Requires finance companies (NBFIs) to hold BDT 100 crore minimum paid-up capital, 10.00% CAR, and a 15% single borrower exposure limit.',
    key_points_en: [
      'BDT 100 crore minimum paid-up capital for NBFIs.',
      '10.00% minimum CAR.',
      '15% single borrower exposure cap.',
    ],
    annexures: [],
    topics: ['prudential-regulation/capital-adequacy'],
    tags: ['NBFI', 'finance company', 'DFIM', 'CAR'],
    applies_to: ['Finance Companies', 'NBFIs'],
    references: [],
    original_filename: 'dfim-circular-01-2022-sample.pdf',
  },
  {
    slug: 'dfim-circular-04-2024',
    key: { family: 'DFIM', issuer: 'DFIM', type: 'circular', number: 4, year: 2024 },
    memo_no: 'BB/DFIM(CL)/2024-0428',
    title_en: 'Loan and Lease Classification Standards for Finance Companies',
    title_bn: null,
    date_issued: '2024-12-18',
    date_effective: '2025-04-01',
    original_language: 'en',
    addressees: ['Managing Directors/CEOs of All Finance Companies'],
    signatory: { name: 'Md. Zulkar Nayn', designation: 'Director (DFIM)' },
    body_en: `Dear Sir/Madam,

**Subject: Loan and Lease Classification Standards for Finance Companies.**

1. Harmonizing with **BRPD Master Circular No. 15, dated 27 November 2024**, finance companies shall classify overdue leases and term loans as Sub-standard at **3 months**, Doubtful at **6 months**, and Bad/Loss at **12 months**.

2. Baseline capital rules under **DFIM Circular No. 01, dated 17 January 2022** remain applicable.

Yours faithfully,
**Md. Zulkar Nayn**
Director (DFIM)`,
    body_original: `Dear Sir/Madam,

**Subject: Loan and Lease Classification Standards for Finance Companies.**

1. Harmonizing with **BRPD Master Circular No. 15, dated 27 November 2024**, finance companies shall classify overdue leases and term loans as Sub-standard at **3 months**, Doubtful at **6 months**, and Bad/Loss at **12 months**.

2. Baseline capital rules under **DFIM Circular No. 01, dated 17 January 2022** remain applicable.

Yours faithfully,
**Md. Zulkar Nayn**
Director (DFIM)`,
    summary_en: 'Aligns NBFI lease and loan classification timelines (3/6/12 months) with BRPD Master Circular No. 15 (2024) while retaining DFIM Circular No. 01 (2022).',
    key_points_en: [
      'Harmonizes NBFI NPL buckets to 3 / 6 / 12 months.',
      'References BRPD Master Circular No. 15 (2024) and DFIM Circular No. 01 (2022).',
    ],
    annexures: [],
    topics: ['prudential-regulation/loan-classification'],
    tags: ['NBFI', 'lease classification', 'NPL', 'DFIM'],
    applies_to: ['Finance Companies', 'NBFIs'],
    references: [
      {
        raw_text: 'BRPD Master Circular No. 15, dated 27 November 2024',
        raw_text_en: 'BRPD Master Circular No. 15, dated 27 November 2024',
        relation: 'refers_to',
        target: { issuer: 'BRPD', type: 'master-circular', number: 15, year: 2024, date: '2024-11-27' },
        context_en: 'Harmonizing with BRPD Master Circular No. 15, dated 27 November 2024, finance companies shall classify overdue leases at 3, 6, and 12 months.',
      },
      {
        raw_text: 'DFIM Circular No. 01, dated 17 January 2022',
        raw_text_en: 'DFIM Circular No. 01, dated 17 January 2022',
        relation: 'refers_to',
        target: { issuer: 'DFIM', type: 'circular', number: 1, year: 2022, date: '2022-01-17' },
        context_en: 'Baseline capital rules under DFIM Circular No. 01, dated 17 January 2022 remain applicable.',
      },
    ],
    original_filename: 'dfim-circular-04-2024-sample.pdf',
  },
  {
    slug: 'dfim-circular-02-2025',
    key: { family: 'DFIM', issuer: 'DFIM', type: 'circular', number: 2, year: 2025 },
    memo_no: 'BB/DFIM(CG)/2025-0203',
    title_en: 'Board Governance and Related-Party Lending Limits for Finance Companies',
    title_bn: 'ফাইন্যান্স কোম্পানির পর্ষদ সুশাসন ও সংশ্লিষ্ট পক্ষীয় ঋণ সীমা প্রসঙ্গে।',
    date_issued: '2025-02-05',
    date_effective: '2025-03-01',
    original_language: 'bn',
    addressees: ['Chairmen and Managing Directors of All Finance Companies'],
    signatory: { name: 'Md. Zulkar Nayn', designation: 'Director (DFIM)' },
    body_en: `Dear Sir/Madam,

**Subject: Board Governance and Related-Party Lending Limits for Finance Companies.**

1. Under the Finance Company Act, 2023, total board size shall not exceed **15** directors, including at least **2** independent directors.

2. Aggregate lending to directors and related parties shall remain capped at **10%** of paid-up capital and requires unanimous board audit committee disclosure.

Yours faithfully,
**Md. Zulkar Nayn**
Director (DFIM)`,
    body_original: `মহোদয়,

**বিষয়: ফাইন্যান্স কোম্পানির পর্ষদ সুশাসন ও সংশ্লিষ্ট পক্ষীয় ঋণ সীমা প্রসঙ্গে।**

১। ফাইন্যান্স কোম্পানি আইন, ২০২৩-এর অধীনে পরিচালনা পর্ষদের মোট সদস্য সংখ্যা **১৫** জনের বেশি হবে না, যার মধ্যে ন্যূনতম **২** জন স্বতন্ত্র পরিচালক থাকবেন।

২। পরিচালক ও সংশ্লিষ্ট পক্ষের অনুকূলে মোট ঋণ পরিশোধিত মূলধনের **১০%**-এর মধ্যে সীমাবদ্ধ থাকবে এবং অডিট কমিটির সর্বসম্মত প্রকাশ আবশ্যক হবে।

বিনীত,
**মো. জুলকার নাইন**
পরিচালক (ডিএফআইএম)`,
    summary_en: 'Caps NBFI boards at 15 directors (min 2 independent) and limits related-party lending to 10% of paid-up capital under the Finance Company Act, 2023.',
    key_points_en: [
      'Max 15 directors including 2 independent directors.',
      'Related-party lending capped at 10% of paid-up capital.',
    ],
    annexures: [],
    topics: ['prudential-regulation/corporate-governance'],
    tags: ['NBFI', 'corporate governance', 'related-party lending', 'DFIM'],
    applies_to: ['Finance Companies', 'NBFIs'],
    references: [],
    original_filename: 'dfim-circular-02-2025-sample.pdf',
  },
  {
    slug: 'fsd-circular-01-2021',
    key: { family: 'FSD', issuer: 'FSD', type: 'circular', number: 1, year: 2021 },
    memo_no: 'BB/FSD(ST)/2021-0112',
    title_en: 'Revised Macroprudential Stress Testing Guidelines for Scheduled Banks',
    title_bn: null,
    date_issued: '2021-06-14',
    date_effective: '2021-07-01',
    original_language: 'en',
    addressees: ['Managing Directors/CEOs and Chief Risk Officers of All Scheduled Banks'],
    signatory: { name: 'A. K. M. Fazlul Haque', designation: 'Director (FSD)' },
    body_en: `Dear Sir/Madam,

**Subject: Revised Macroprudential Stress Testing Guidelines for Scheduled Banks.**

1. Scheduled banks must conduct quarterly credit, market, and liquidity shock stress tests simulating **3%**, **9%**, and **15%** increases in non-performing loans against their **10.00%** CRAR floor.

2. Results must be approved by the Board Risk Management Committee and filed with FSD within **30 days** of quarter end.

Yours faithfully,
**A. K. M. Fazlul Haque**
Director (FSD)`,
    body_original: `Dear Sir/Madam,

**Subject: Revised Macroprudential Stress Testing Guidelines for Scheduled Banks.**

1. Scheduled banks must conduct quarterly credit, market, and liquidity shock stress tests simulating **3%**, **9%**, and **15%** increases in non-performing loans against their **10.00%** CRAR floor.

2. Results must be approved by the Board Risk Management Committee and filed with FSD within **30 days** of quarter end.

Yours faithfully,
**A. K. M. Fazlul Haque**
Director (FSD)`,
    summary_en: 'Mandates quarterly stress tests covering 3%, 9%, and 15% NPL shocks against the 10.00% CRAR floor with filing within 30 days.',
    key_points_en: [
      'Quarterly NPL shock scenarios of 3%, 9%, and 15%.',
      'Board Risk Management Committee sign-off and 30-day filing.',
    ],
    annexures: [],
    topics: ['prudential-regulation/capital-adequacy', 'general-admin/regulatory-returns'],
    tags: ['stress testing', 'macroprudential', 'FSD', 'risk management'],
    applies_to: ['Scheduled Banks'],
    references: [],
    original_filename: 'fsd-circular-01-2021-sample.pdf',
  },
  {
    slug: 'fsd-circular-02-2023',
    key: { family: 'FSD', issuer: 'FSD', type: 'circular', number: 2, year: 2023 },
    memo_no: 'BB/FSD(DSIB)/2023-0210',
    title_en: 'Domestic Systemically Important Banks (D-SIBs) Capital Surcharge Framework',
    title_bn: null,
    date_issued: '2023-09-18',
    date_effective: '2024-01-01',
    original_language: 'en',
    addressees: ['Chief Executive Officers of Designated D-SIB Scheduled Banks'],
    signatory: { name: 'A. K. M. Fazlul Haque', designation: 'Director (FSD)' },
    body_en: `Dear Sir/Madam,

**Subject: Domestic Systemically Important Banks (D-SIBs) Capital Surcharge Framework.**

1. Building on **BRPD Circular No. 18, dated 21 December 2014**, banks designated as D-SIBs shall hold an additional CET1 capital surcharge ranging from **0.50%** to **1.50%** based on systemic importance scores.

2. Assessment metrics cover size, interconnectedness, substitutability, and complexity weighted equally at **25%**.

Yours faithfully,
**A. K. M. Fazlul Haque**
Director (FSD)`,
    body_original: `Dear Sir/Madam,

**Subject: Domestic Systemically Important Banks (D-SIBs) Capital Surcharge Framework.**

1. Building on **BRPD Circular No. 18, dated 21 December 2014**, banks designated as D-SIBs shall hold an additional CET1 capital surcharge ranging from **0.50%** to **1.50%** based on systemic importance scores.

2. Assessment metrics cover size, interconnectedness, substitutability, and complexity weighted equally at **25%**.

Yours faithfully,
**A. K. M. Fazlul Haque**
Director (FSD)`,
    summary_en: 'Adds a 0.50% to 1.50% CET1 surcharge for D-SIB banks using four equally weighted systemic metrics, building on BRPD Circular No. 18 (2014).',
    key_points_en: [
      '0.50% to 1.50% additional CET1 surcharge for D-SIBs.',
      'Four equally weighted (25%) systemic importance indicators.',
      'References BRPD Circular No. 18 (2014).',
    ],
    annexures: [],
    topics: ['prudential-regulation/capital-adequacy'],
    tags: ['D-SIB', 'systemic risk', 'CET1', 'FSD'],
    applies_to: ['Scheduled Banks'],
    references: [
      {
        raw_text: 'BRPD Circular No. 18, dated 21 December 2014',
        raw_text_en: 'BRPD Circular No. 18, dated 21 December 2014',
        relation: 'refers_to',
        target: { issuer: 'BRPD', type: 'circular', number: 18, year: 2014, date: '2014-12-21' },
        context_en: 'Building on BRPD Circular No. 18, dated 21 December 2014, D-SIBs shall hold an additional CET1 surcharge of 0.50% to 1.50%.',
      },
    ],
    original_filename: 'fsd-circular-02-2023-sample.pdf',
  },
  {
    slug: 'fsd-circular-01-2025',
    key: { family: 'FSD', issuer: 'FSD', type: 'circular', number: 1, year: 2025 },
    memo_no: 'BB/FSD(FSR)/2025-0105',
    title_en: 'Quarterly Financial Stability Risk Dashboard Submission Protocol',
    title_bn: null,
    date_issued: '2025-01-26',
    date_effective: '2025-02-01',
    original_language: 'en',
    addressees: ['All Scheduled Banks and Finance Companies'],
    signatory: { name: 'A. K. M. Fazlul Haque', designation: 'Director (FSD)' },
    body_en: `Dear Sir/Madam,

**Subject: Quarterly Financial Stability Risk Dashboard Submission Protocol.**

1. Continuing **FSD Circular No. 01, dated 14 June 2021**, banks and finance companies shall submit interbank contagion exposure and sovereign bond mark-to-market templates quarterly within **20 days** of quarter close.

2. Data accuracy must be reconciled directly against EDW statutory submissions.

Yours faithfully,
**A. K. M. Fazlul Haque**
Director (FSD)`,
    body_original: `Dear Sir/Madam,

**Subject: Quarterly Financial Stability Risk Dashboard Submission Protocol.**

1. Continuing **FSD Circular No. 01, dated 14 June 2021**, banks and finance companies shall submit interbank contagion exposure and sovereign bond mark-to-market templates quarterly within **20 days** of quarter close.

2. Data accuracy must be reconciled directly against EDW statutory submissions.

Yours faithfully,
**A. K. M. Fazlul Haque**
Director (FSD)`,
    summary_en: 'Continues FSD Circular No. 01 (2021), requiring quarterly contagion exposure and bond mark-to-market returns within 20 days.',
    key_points_en: [
      'Quarterly stability risk templates due within 20 days.',
      'Reconciles directly against EDW returns.',
    ],
    annexures: [],
    topics: ['general-admin/regulatory-returns'],
    tags: ['financial stability', 'contagion', 'FSD', 'returns'],
    applies_to: ['Scheduled Banks', 'Finance Companies'],
    references: [
      {
        raw_text: 'FSD Circular No. 01, dated 14 June 2021',
        raw_text_en: 'FSD Circular No. 01, dated 14 June 2021',
        relation: 'in_continuation_of',
        target: { issuer: 'FSD', type: 'circular', number: 1, year: 2021, date: '2021-06-14' },
        context_en: 'Continuing FSD Circular No. 01, dated 14 June 2021, banks shall submit quarterly risk templates within 20 days.',
      },
    ],
    original_filename: 'fsd-circular-01-2025-sample.pdf',
  },
  {
    slug: 'dbi-circular-01-2022',
    key: { family: 'DBI', issuer: 'DBI-1', type: 'circular', number: 1, year: 2022 },
    memo_no: 'BB/DBI-1/2022-0118',
    title_en: 'Time-Bound Rectification of On-Site Inspection Compliance Observations',
    title_bn: null,
    date_issued: '2022-03-14',
    date_effective: '2022-04-01',
    original_language: 'en',
    addressees: ['Managing Directors/CEOs of All Scheduled Banks'],
    signatory: { name: 'Md. Monirul Islam', designation: 'Director (DBI-1)' },
    body_en: `Dear Sir/Madam,

**Subject: Time-Bound Rectification of On-Site Inspection Compliance Observations.**

1. Scheduled banks must submit board-reviewed rectification reports covering all high-risk on-site inspection observations within **45 days** of receiving the inspection report.

2. Unresolved irregular loan accounts exceeding **BDT 10 crore** must include individual recovery action plans with named executive accountability.

Yours faithfully,
**Md. Monirul Islam**
Director (DBI-1)`,
    body_original: `Dear Sir/Madam,

**Subject: Time-Bound Rectification of On-Site Inspection Compliance Observations.**

1. Scheduled banks must submit board-reviewed rectification reports covering all high-risk on-site inspection observations within **45 days** of receiving the inspection report.

2. Unresolved irregular loan accounts exceeding **BDT 10 crore** must include individual recovery action plans with named executive accountability.

Yours faithfully,
**Md. Monirul Islam**
Director (DBI-1)`,
    summary_en: 'Mandates board-reviewed rectification of high-risk on-site inspection findings within 45 days and named recovery plans for irregular loans above BDT 10 crore.',
    key_points_en: [
      '45-day rectification report SLA for high-risk findings.',
      'Individual recovery plans required above BDT 10 crore.',
    ],
    annexures: [],
    topics: ['prudential-regulation/corporate-governance', 'general-admin/regulatory-returns'],
    tags: ['on-site inspection', 'DBI', 'rectification', 'audit'],
    applies_to: ['Scheduled Banks'],
    references: [],
    original_filename: 'dbi-circular-01-2022-sample.pdf',
  },
  {
    slug: 'dbi-circular-03-2024',
    key: { family: 'DBI', issuer: 'DBI-2', type: 'circular', number: 3, year: 2024 },
    memo_no: 'BB/DBI-2/2024-0327',
    title_en: 'Audit Trail Integrity and Core Banking System Exception Review Standards',
    title_bn: null,
    date_issued: '2024-05-06',
    date_effective: '2024-06-01',
    original_language: 'en',
    addressees: ['Heads of Internal Control and Compliance of All Scheduled Banks'],
    signatory: { name: 'Md. Monirul Islam', designation: 'Director (DBI-2)' },
    body_en: `Dear Sir/Madam,

**Subject: Audit Trail Integrity and Core Banking System Exception Review Standards.**

1. Banks must preserve immutable maker-checker audit logs inside Core Banking Systems (CBS) for at least **7 years** and generate daily exception reports for manual ledger overrides.

2. Surprise branch vault and cash balance verifications must occur at least **2 times** per calendar year for every branch.

Yours faithfully,
**Md. Monirul Islam**
Director (DBI-2)`,
    body_original: `Dear Sir/Madam,

**Subject: Audit Trail Integrity and Core Banking System Exception Review Standards.**

1. Banks must preserve immutable maker-checker audit logs inside Core Banking Systems (CBS) for at least **7 years** and generate daily exception reports for manual ledger overrides.

2. Surprise branch vault and cash balance verifications must occur at least **2 times** per calendar year for every branch.

Yours faithfully,
**Md. Monirul Islam**
Director (DBI-2)`,
    summary_en: 'Requires 7-year immutable CBS maker-checker logs, daily override reviews, and at least 2 surprise branch vault inspections annually.',
    key_points_en: [
      '7-year immutable CBS audit log retention.',
      '2 surprise branch cash inspections per year.',
    ],
    annexures: [],
    topics: ['prudential-regulation/corporate-governance'],
    tags: ['CBS', 'audit trail', 'DBI', 'internal control'],
    applies_to: ['Scheduled Banks'],
    references: [],
    original_filename: 'dbi-circular-03-2024-sample.pdf',
  },
  {
    slug: 'dbi-circular-02-2025',
    key: { family: 'DBI', issuer: 'DBI', type: 'circular', number: 2, year: 2025 },
    memo_no: 'BB/DBI/2025-0214',
    title_en: 'Digital Inspection Evidence Submission Portal for Scheduled Banks',
    title_bn: 'তফসিলি ব্যাংকের জন্য ডিজিটাল পরিদর্শন প্রমাণপত্র দাখিল পোর্টাল প্রসঙ্গে।',
    date_issued: '2025-04-22',
    date_effective: '2025-05-01',
    original_language: 'bn',
    addressees: ['Managing Directors/CEOs of All Scheduled Banks'],
    signatory: { name: 'Md. Monirul Islam', designation: 'Director (DBI)' },
    body_en: `Dear Sir/Madam,

**Subject: Digital Inspection Evidence Submission Portal for Scheduled Banks.**

1. Continuing **DBI-1 Circular No. 01, dated 14 March 2022**, all rectification evidence packages must be uploaded digitally to the DBI Supervisory Portal within **30 days** of board sign-off.

2. Paper-only compliance binders shall be phased out starting **01 July 2025**.

Yours faithfully,
**Md. Monirul Islam**
Director (DBI)`,
    body_original: `মহোদয়,

**বিষয়: তফসিলি ব্যাংকের জন্য ডিজিটাল পরিদর্শন প্রমাণপত্র দাখিল পোর্টাল প্রসঙ্গে।**

১। **ডিবিআই-১ সার্কুলার নং-০১, তারিখ: ১৪ মার্চ ২০২২**-এর ধারাবাহিকতায় পর্ষদের অনুমোদনের **৩০ দিনের** মধ্যে সকল সংশোধনী প্রমাণপত্র ডিবিআই সুপারভাইজরি পোর্টালে ডিজিটালভাবে আপলোড করতে হবে।

২। **০১ জুলাই ২০২৫** তারিখ হতে শুধুমাত্র কাগজভিত্তিক কমপ্লায়েন্স ফাইল পর্যায়ক্রমে বন্ধ করা হবে।

বিনীত,
**মো. মনিরুল ইসলাম**
পরিচালক (ডিবিআই)`,
    summary_en: 'Continues DBI-1 Circular No. 01 (2022), transitioning inspection rectification submissions to a digital portal within 30 days of board sign-off.',
    key_points_en: [
      '30-day upload window after board sign-off.',
      'Paper-only compliance binders phased out from 01 July 2025.',
    ],
    annexures: [],
    topics: ['general-admin/regulatory-returns'],
    tags: ['digital inspection', 'DBI', 'supervisory portal'],
    applies_to: ['Scheduled Banks'],
    references: [
      {
        raw_text: 'ডিবিআই-১ সার্কুলার নং-০১, তারিখ: ১৪ মার্চ ২০২২',
        raw_text_en: 'DBI-1 Circular No. 01, dated 14 March 2022',
        relation: 'in_continuation_of',
        target: { issuer: 'DBI-1', type: 'circular', number: 1, year: 2022, date: '2022-03-14' },
        context_en: 'Continuing DBI-1 Circular No. 01, dated 14 March 2022, rectification evidence must be uploaded digitally within 30 days.',
      },
    ],
    original_filename: 'dbi-circular-02-2025-sample.pdf',
  },
];
