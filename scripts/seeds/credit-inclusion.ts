import type { SeedInput } from './types.js';

export const CREDIT_INCLUSION_SEEDS: SeedInput[] = [
  {
    slug: 'smespd-circular-04-2021',
    key: { family: 'SMESPD', issuer: 'SMESPD', type: 'circular', number: 4, year: 2021 },
    memo_no: 'BB/SMESPD(Startup)/2021-0412',
    title_en: 'Startup Refinance Fund of BDT 500 Crore for Early-Stage Tech Ventures',
    title_bn: null,
    date_issued: '2021-03-29',
    date_effective: '2021-04-01',
    original_language: 'en',
    addressees: ['All Scheduled Banks in Bangladesh'],
    signatory: { name: 'Rokeya Sultana', designation: 'Deputy General Manager (SMESPD)' },
    body_en: `Dear Sir/Madam,

**Subject: Startup Refinance Fund of BDT 500 Crore for Early-Stage Tech Ventures.**

1. Bangladesh Bank has formed a **BDT 500 crore** refinance fund to support innovative startups aged under **12 years**, disbursed at a maximum **4%** interest rate to end-borrowers with collateral-free terms up to **BDT 1 crore**.

2. Banks must contribute **1%** of their annual net profit toward their own dedicated startup fund.

Yours faithfully,
**Rokeya Sultana**
Deputy General Manager (SMESPD)`,
    body_original: `Dear Sir/Madam,

**Subject: Startup Refinance Fund of BDT 500 Crore for Early-Stage Tech Ventures.**

1. Bangladesh Bank has formed a **BDT 500 crore** refinance fund to support innovative startups aged under **12 years**, disbursed at a maximum **4%** interest rate to end-borrowers with collateral-free terms up to **BDT 1 crore**.

2. Banks must contribute **1%** of their annual net profit toward their own dedicated startup fund.

Yours faithfully,
**Rokeya Sultana**
Deputy General Manager (SMESPD)`,
    summary_en: 'Creates a BDT 500 crore startup refinance fund offering 4% loans up to BDT 1 crore without collateral, funded alongside 1% bank net profit allocations.',
    key_points_en: [
      'BDT 500 crore refinance fund for startups under 12 years old.',
      '4% max borrower interest rate; collateral-free up to BDT 1 crore.',
      'Banks allocate 1% of annual net profit to startup funds.',
    ],
    annexures: [],
    topics: ['credit-refinance/cmsme'],
    tags: ['startup fund', 'SMESPD', 'refinance', 'collateral-free'],
    applies_to: ['Scheduled Banks'],
    references: [],
    original_filename: 'smespd-circular-04-2021-sample.pdf',
  },
  {
    slug: 'smespd-circular-01-2024',
    key: { family: 'SMESPD', issuer: 'SMESPD', type: 'circular', number: 1, year: 2024 },
    memo_no: 'BB/SMESPD(Cluster)/2024-0115',
    title_en: 'CMSME Cluster Financing and Credit Guarantee Scheme Expansion',
    title_bn: 'সিএমএসএমই ক্লাস্টার অর্থায়ন ও ক্রেডিট গ্যারান্টি স্কিম সম্প্রসারণ প্রসঙ্গে।',
    date_issued: '2024-04-08',
    date_effective: '2024-05-01',
    original_language: 'bn',
    addressees: ['All Scheduled Banks and Finance Companies'],
    signatory: { name: 'Rokeya Sultana', designation: 'Director (SMESPD)' },
    body_en: `Dear Sir/Madam,

**Subject: CMSME Cluster Financing and Credit Guarantee Scheme Expansion.**

1. Supporting **SMESPD Circular No. 02, dated 18 May 2023**, banks shall direct at least **12%** of CMSME disbursements to recognized geographical clusters such as light engineering, handloom, and agro-processing.

2. Eligible cluster borrowers without immovable collateral may receive up to **80%** principal coverage under the Credit Guarantee Scheme.

Yours faithfully,
**Rokeya Sultana**
Director (SMESPD)`,
    body_original: `মহোদয়,

**বিষয়: সিএমএসএমই ক্লাস্টার অর্থায়ন ও ক্রেডিট গ্যারান্টি স্কিম সম্প্রসারণ প্রসঙ্গে।**

১। **এসএমইএসপিডি সার্কুলার নং-০২, তারিখ: ১৮ মে ২০২৩**-এর সহায়তায় ব্যাংকসমূহকে হালকা প্রকৌশল, তাঁত এবং কৃষি-প্রক্রিয়াজাতকরণের মতো স্বীকৃত ভৌগোলিক ক্লাস্টারে সিএমএসএমই বিতরণের ন্যূনতম **১২%** বরাদ্দ করতে হবে।

২। স্থাবর জামানতবিহীন যোগ্য ক্লাস্টার ঋণগ্রহীতাগণ ক্রেডিট গ্যারান্টি স্কিমের অধীনে মূল আসলের সর্বোচ্চ **৮০%** গ্যারান্টি সুবিধা পাবেন।

বিনীত,
**রোকেয়া সুলতানা**
পরিচালক (এসএমইএসপিডি)`,
    summary_en: 'Directs 12% of CMSME lending toward recognized clusters with 80% Credit Guarantee Scheme coverage for collateral-free borrowers.',
    key_points_en: [
      '12% minimum CMSME allocation for geographical clusters.',
      'Up to 80% principal coverage via Credit Guarantee Scheme.',
    ],
    annexures: [],
    topics: ['credit-refinance/cmsme'],
    tags: ['cluster financing', 'credit guarantee', 'CMSME', 'SMESPD'],
    applies_to: ['Scheduled Banks', 'Finance Companies'],
    references: [
      {
        raw_text: 'এসএমইএসপিডি সার্কুলার নং-০২, তারিখ: ১৮ মে ২০২৩',
        raw_text_en: 'SMESPD Circular No. 02, dated 18 May 2023',
        relation: 'refers_to',
        target: { issuer: 'SMESPD', type: 'circular', number: 2, year: 2023, date: '2023-05-18' },
        context_en: 'Supporting SMESPD Circular No. 02, dated 18 May 2023, banks shall direct 12% of CMSME disbursements to clusters.',
      },
    ],
    original_filename: 'smespd-circular-01-2024-sample.pdf',
  },
  {
    slug: 'acd-circular-02-2023',
    key: { family: 'ACD', issuer: 'ACD', type: 'circular', number: 2, year: 2023 },
    memo_no: 'BB/ACD(Fisheries)/2023-0211',
    title_en: 'Concessional Refinance Scheme for Livestock, Dairy, and Fisheries Sectors',
    title_bn: null,
    date_issued: '2023-07-24',
    date_effective: '2023-08-01',
    original_language: 'en',
    addressees: ['All Scheduled Banks in Bangladesh'],
    signatory: { name: 'Md. Golam Moula', designation: 'Director (ACD)' },
    body_en: `Dear Sir/Madam,

**Subject: Concessional Refinance Scheme for Livestock, Dairy, and Fisheries Sectors.**

1. Under this **BDT 1,000 crore** facility, small dairy farms and inland fisheries cooperatives may obtain working capital and asset loans at a capped **4%** end-borrower interest rate, with bank refinance cost fixed at **1%**.

2. Individual loans up to **BDT 5 lakh** may be sanctioned without immovable property collateral.

Yours faithfully,
**Md. Golam Moula**
Director (ACD)`,
    body_original: `Dear Sir/Madam,

**Subject: Concessional Refinance Scheme for Livestock, Dairy, and Fisheries Sectors.**

1. Under this **BDT 1,000 crore** facility, small dairy farms and inland fisheries cooperatives may obtain working capital and asset loans at a capped **4%** end-borrower interest rate, with bank refinance cost fixed at **1%**.

2. Individual loans up to **BDT 5 lakh** may be sanctioned without immovable property collateral.

Yours faithfully,
**Md. Golam Moula**
Director (ACD)`,
    summary_en: 'Launches a BDT 1,000 crore refinance facility for dairy, livestock, and fisheries at 4% borrower rate (1% bank cost) with collateral-free loans up to BDT 5 lakh.',
    key_points_en: [
      'BDT 1,000 crore refinance pool for livestock, dairy, and fisheries.',
      '1% refinance rate; 4% max end-borrower rate.',
      'Collateral-free up to BDT 5 lakh.',
    ],
    annexures: [],
    topics: ['credit-refinance/agricultural-credit'],
    tags: ['livestock', 'dairy', 'fisheries', 'ACD', 'refinance'],
    applies_to: ['Scheduled Banks'],
    references: [],
    original_filename: 'acd-circular-02-2023-sample.pdf',
  },
  {
    slug: 'acd-circular-01-2024',
    key: { family: 'ACD', issuer: 'ACD', type: 'circular', number: 1, year: 2024 },
    memo_no: 'BB/ACD(Policy)/2024-0108',
    title_en: 'Annual Agricultural and Rural Credit Policy Target for FY 2024-25',
    title_bn: null,
    date_issued: '2024-08-18',
    date_effective: '2024-08-18',
    original_language: 'en',
    addressees: ['Managing Directors/CEOs of All Scheduled Banks'],
    signatory: { name: 'Md. Golam Moula', designation: 'Director (ACD)' },
    body_en: `Dear Sir/Madam,

**Subject: Annual Agricultural and Rural Credit Policy Target for FY 2024-25.**

1. The aggregate agricultural and rural credit disbursement target for FY **2024-25** is set at **BDT 38,000 crore**, with at least **60%** reserved for crop cultivation.

2. Banks must continue providing concessional dairy and fisheries support outlined in **ACD Circular No. 02, dated 24 July 2023**.

Yours faithfully,
**Md. Golam Moula**
Director (ACD)`,
    body_original: `Dear Sir/Madam,

**Subject: Annual Agricultural and Rural Credit Policy Target for FY 2024-25.**

1. The aggregate agricultural and rural credit disbursement target for FY **2024-25** is set at **BDT 38,000 crore**, with at least **60%** reserved for crop cultivation.

2. Banks must continue providing concessional dairy and fisheries support outlined in **ACD Circular No. 02, dated 24 July 2023**.

Yours faithfully,
**Md. Golam Moula**
Director (ACD)`,
    summary_en: 'Fixes the FY 2024-25 farm credit target at BDT 38,000 crore (60% crops), continuing livestock and fisheries refinancing under ACD Circular No. 02 (2023).',
    key_points_en: [
      'BDT 38,000 crore agricultural target for FY 2024-25.',
      '60% minimum crop share.',
      'References ACD Circular No. 02 (2023).',
    ],
    annexures: [],
    topics: ['credit-refinance/agricultural-credit'],
    tags: ['agricultural credit', 'FY 2024-25', 'ACD', 'crop loan'],
    applies_to: ['Scheduled Banks'],
    references: [
      {
        raw_text: 'ACD Circular No. 02, dated 24 July 2023',
        raw_text_en: 'ACD Circular No. 02, dated 24 July 2023',
        relation: 'refers_to',
        target: { issuer: 'ACD', type: 'circular', number: 2, year: 2023, date: '2023-07-24' },
        context_en: 'Banks must continue concessional dairy and fisheries support outlined in ACD Circular No. 02, dated 24 July 2023.',
      },
    ],
    original_filename: 'acd-circular-01-2024-sample.pdf',
  },
  {
    slug: 'gbcsrd-circular-02-2016',
    key: { family: 'SFD', issuer: 'GBCSRD', type: 'circular', number: 2, year: 2016 },
    memo_no: 'BB/GBCSRD/2016-0218',
    title_en: 'Green Banking Policy Targets and Climate Risk Fund Allocations',
    title_bn: null,
    date_issued: '2016-02-28',
    date_effective: '2016-03-01',
    original_language: 'en',
    addressees: ['All Scheduled Banks and Financial Institutions'],
    signatory: { name: 'Manoj Kumar Biswas', designation: 'General Manager (GBCSRD)' },
    body_en: `Dear Sir/Madam,

**Subject: Green Banking Policy Targets and Climate Risk Fund Allocations.**

1. Every scheduled bank and financial institution shall allocate at least **5%** of total annual funded loan disbursements to green finance products and maintain a dedicated Climate Risk Fund equal to **10%** of its annual CSR budget.

2. Sustainable finance returns shall be submitted quarterly to the Green Banking and CSR Department.

Yours faithfully,
**Manoj Kumar Biswas**
General Manager (GBCSRD)`,
    body_original: `Dear Sir/Madam,

**Subject: Green Banking Policy Targets and Climate Risk Fund Allocations.**

1. Every scheduled bank and financial institution shall allocate at least **5%** of total annual funded loan disbursements to green finance products and maintain a dedicated Climate Risk Fund equal to **10%** of its annual CSR budget.

2. Sustainable finance returns shall be submitted quarterly to the Green Banking and CSR Department.

Yours faithfully,
**Manoj Kumar Biswas**
General Manager (GBCSRD)`,
    summary_en: 'Historical GBCSRD (now SFD) circular setting a 5% annual green finance loan target and 10% CSR Climate Risk Fund allocation.',
    key_points_en: [
      'Issued under historical GBCSRD alias (normalizes to SFD).',
      '5% annual green finance target; 10% CSR Climate Risk Fund.',
    ],
    annexures: [],
    topics: ['credit-refinance/sustainable-finance'],
    tags: ['green banking', 'GBCSRD', 'climate risk', 'CSR'],
    applies_to: ['Scheduled Banks', 'Finance Companies'],
    references: [],
    original_filename: 'gbcsrd-circular-02-2016-sample.pdf',
  },
  {
    slug: 'sfd-circular-01-2022',
    key: { family: 'SFD', issuer: 'SFD', type: 'circular', number: 1, year: 2022 },
    memo_no: 'BB/SFD(ESRM)/2022-0126',
    title_en: 'Updated Environmental and Social Risk Management (ESRM) Rating Guidelines',
    title_bn: null,
    date_issued: '2022-06-26',
    date_effective: '2022-07-01',
    original_language: 'en',
    addressees: ['All Scheduled Banks and Finance Companies'],
    signatory: { name: 'Chowdhury Liakat Ali', designation: 'Director (SFD)' },
    body_en: `Dear Sir/Madam,

**Subject: Updated Environmental and Social Risk Management (ESRM) Rating Guidelines.**

1. Updating **GBCSRD Circular No. 02, dated 28 February 2016**, all corporate and industrial loan proposals exceeding **BDT 10 crore** must undergo quantitative ESRM risk rating prior to credit committee approval.

2. Sustainable finance lending targets are harmonized at **5%** of term loan disbursements and **20%** of total funded green portfolios.

Yours faithfully,
**Chowdhury Liakat Ali**
Director (SFD)`,
    body_original: `Dear Sir/Madam,

**Subject: Updated Environmental and Social Risk Management (ESRM) Rating Guidelines.**

1. Updating **GBCSRD Circular No. 02, dated 28 February 2016**, all corporate and industrial loan proposals exceeding **BDT 10 crore** must undergo quantitative ESRM risk rating prior to credit committee approval.

2. Sustainable finance lending targets are harmonized at **5%** of term loan disbursements and **20%** of total funded green portfolios.

Yours faithfully,
**Chowdhury Liakat Ali**
Director (SFD)`,
    summary_en: 'Updates historical GBCSRD Circular No. 02 (2016) to mandate quantitative ESRM ratings on corporate loans above BDT 10 crore.',
    key_points_en: [
      'Cross-alias link: SFD updates historical GBCSRD Circular No. 02 (2016).',
      'Mandatory ESRM scoring for industrial loans above BDT 10 crore.',
    ],
    annexures: [],
    topics: ['credit-refinance/sustainable-finance'],
    tags: ['ESRM', 'SFD', 'GBCSRD', 'sustainable finance'],
    applies_to: ['Scheduled Banks', 'Finance Companies'],
    references: [
      {
        raw_text: 'GBCSRD Circular No. 02, dated 28 February 2016',
        raw_text_en: 'GBCSRD Circular No. 02, dated 28 February 2016',
        relation: 'amends',
        target: { issuer: 'GBCSRD', type: 'circular', number: 2, year: 2016, date: '2016-02-28' },
        context_en: 'Updating GBCSRD Circular No. 02, dated 28 February 2016, industrial loan proposals above BDT 10 crore must undergo ESRM rating.',
      },
    ],
    original_filename: 'sfd-circular-01-2022-sample.pdf',
  },
  {
    slug: 'fid-circular-01-2020',
    key: { family: 'FID', issuer: 'FID', type: 'circular', number: 1, year: 2020 },
    memo_no: 'BB/FID(NoFrill)/2020-0109',
    title_en: 'BDT 10 No-Frill Bank Accounts for Farmers, Garment Workers, and Underserved Groups',
    title_bn: 'কৃষক, পোশাক শ্রমিক ও সুবিধাবঞ্চিত জনগোষ্ঠীর জন্য ১০ টাকার ব্যাংক হিসাব প্রসঙ্গে।',
    date_issued: '2020-02-12',
    date_effective: '2020-02-12',
    original_language: 'bn',
    addressees: ['All Scheduled Banks in Bangladesh'],
    signatory: { name: 'Md. Abul Kalam', designation: 'Director (FID)' },
    body_en: `Dear Sir/Madam,

**Subject: BDT 10 No-Frill Bank Accounts for Farmers, Garment Workers, and Underserved Groups.**

1. Scheduled banks shall maintain zero-fee, no-frill deposit accounts opened with an initial deposit of **BDT 10**, **BDT 50**, or **BDT 100** for marginal farmers, freedom fighters, garment workers, and social safety-net beneficiaries.

2. No minimum balance penalty or annual account maintenance charge (**0%**) may be levied on these accounts.

Yours faithfully,
**Md. Abul Kalam**
Director (FID)`,
    body_original: `মহোদয়,

**বিষয়: কৃষক, পোশাক শ্রমিক ও সুবিধাবঞ্চিত জনগোষ্ঠীর জন্য ১০ টাকার ব্যাংক হিসাব প্রসঙ্গে।**

১। প্রান্তিক কৃষক, মুক্তিযোদ্ধা, পোশাক শ্রমিক এবং সামাজিক নিরাপত্তা বেষ্টনীর সুবিধাভোগীদের জন্য **১০ টাকা**, **৫০ টাকা** বা **১০০ টাকা** প্রারম্ভিক আমানতে খোলা মাশুলবিহীন ব্যাংক হিসাব পরিচালনা করতে হবে।

২। এসব হিসাবে কোনো ন্যূনতম স্থিতি জরিমানা বা বার্ষিক রক্ষণাবেক্ষণ চার্জ (**০%**) আরোপ করা যাবে না।

বিনীত,
**মো. আবুল কালাম**
পরিচালক (এফআইডি)`,
    summary_en: 'Mandates zero-fee BDT 10, 50, and 100 no-frill deposit accounts with 0% maintenance charges for underserved groups.',
    key_points_en: [
      'BDT 10 / 50 / 100 initial deposit no-frill accounts.',
      'Zero maintenance charges or minimum balance penalties.',
    ],
    annexures: [],
    topics: ['credit-refinance/agricultural-credit', 'aml-cft/kyc-cdd'],
    tags: ['no-frill account', 'financial inclusion', 'FID', 'BDT 10'],
    applies_to: ['Scheduled Banks'],
    references: [],
    original_filename: 'fid-circular-01-2020-sample.pdf',
  },
  {
    slug: 'fid-circular-03-2023',
    key: { family: 'FID', issuer: 'FID', type: 'circular', number: 3, year: 2023 },
    memo_no: 'BB/FID(Agent)/2023-0315',
    title_en: 'Prudential Operational Guidelines for Agent Banking Outlets and Women Agents',
    title_bn: null,
    date_issued: '2023-10-16',
    date_effective: '2023-11-01',
    original_language: 'en',
    addressees: ['All Scheduled Banks Operating Agent Banking'],
    signatory: { name: 'Md. Abul Kalam', designation: 'Director (FID)' },
    body_en: `Dear Sir/Madam,

**Subject: Prudential Operational Guidelines for Agent Banking Outlets and Women Agents.**

1. Banks operating agent banking networks shall ensure biometric verification for every cash withdrawal and target at least **50%** female representation among newly onboarded rural agents over **3 years**.

2. Real-time settlement of agent cash deposits must occur within **24 hours**, and daily cash handling limits must be insured **100%** by the parent bank.

Yours faithfully,
**Md. Abul Kalam**
Director (FID)`,
    body_original: `Dear Sir/Madam,

**Subject: Prudential Operational Guidelines for Agent Banking Outlets and Women Agents.**

1. Banks operating agent banking networks shall ensure biometric verification for every cash withdrawal and target at least **50%** female representation among newly onboarded rural agents over **3 years**.

2. Real-time settlement of agent cash deposits must occur within **24 hours**, and daily cash handling limits must be insured **100%** by the parent bank.

Yours faithfully,
**Md. Abul Kalam**
Director (FID)`,
    summary_en: 'Sets biometric verification, 50% rural female agent onboarding target over 3 years, 24-hour settlement, and 100% cash insurance for agent banking.',
    key_points_en: [
      'Biometric authentication on all cash withdrawals.',
      '50% female rural agent onboarding target over 3 years.',
      '100% parent bank insurance on daily agent cash limits.',
    ],
    annexures: [],
    topics: ['payments-digital/mfs-psp'],
    tags: ['agent banking', 'financial inclusion', 'FID', 'women agents'],
    applies_to: ['Scheduled Banks'],
    references: [],
    original_filename: 'fid-circular-03-2023-sample.pdf',
  },
  {
    slug: 'fid-circular-02-2025',
    key: { family: 'FID', issuer: 'FID', type: 'circular', number: 2, year: 2025 },
    memo_no: 'BB/FID(School)/2025-0218',
    title_en: 'Digital School Banking Accounts and National Financial Literacy Campaign',
    title_bn: null,
    date_issued: '2025-03-04',
    date_effective: '2025-04-01',
    original_language: 'en',
    addressees: ['All Scheduled Banks in Bangladesh'],
    signatory: { name: 'Md. Abul Kalam', designation: 'Director (FID)' },
    body_en: `Dear Sir/Madam,

**Subject: Digital School Banking Accounts and National Financial Literacy Campaign.**

1. Expanding on **FID Circular No. 01, dated 12 February 2020**, banks shall offer school banking savings accounts for students aged **11 to 17 years** with an opening deposit of **BDT 100** and zero annual service fees.

2. Each bank must organize at least **12** financial literacy workshops per year across rural secondary schools.

Yours faithfully,
**Md. Abul Kalam**
Director (FID)`,
    body_original: `Dear Sir/Madam,

**Subject: Digital School Banking Accounts and National Financial Literacy Campaign.**

1. Expanding on **FID Circular No. 01, dated 12 February 2020**, banks shall offer school banking savings accounts for students aged **11 to 17 years** with an opening deposit of **BDT 100** and zero annual service fees.

2. Each bank must organize at least **12** financial literacy workshops per year across rural secondary schools.

Yours faithfully,
**Md. Abul Kalam**
Director (FID)`,
    summary_en: 'Extends FID Circular No. 01 (2020) to school banking accounts (ages 11-17, BDT 100 opening deposit, zero fees) and mandates 12 literacy workshops annually per bank.',
    key_points_en: [
      'Ages 11 to 17 eligible with BDT 100 opening deposit.',
      '12 annual rural school financial literacy workshops per bank.',
    ],
    annexures: [],
    topics: ['general-admin/operations-holidays'],
    tags: ['school banking', 'financial literacy', 'FID'],
    applies_to: ['Scheduled Banks'],
    references: [
      {
        raw_text: 'FID Circular No. 01, dated 12 February 2020',
        raw_text_en: 'FID Circular No. 01, dated 12 February 2020',
        relation: 'in_continuation_of',
        target: { issuer: 'FID', type: 'circular', number: 1, year: 2020, date: '2020-02-12' },
        context_en: 'Expanding on FID Circular No. 01, dated 12 February 2020, banks shall offer school banking accounts for students aged 11 to 17.',
      },
    ],
    original_filename: 'fid-circular-02-2025-sample.pdf',
  },
];
