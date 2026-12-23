import type { SeedInput } from './types.js';

export const PAYMENTS_AML_TECH_SEEDS: SeedInput[] = [
  {
    slug: 'psd-circular-03-2019',
    key: { family: 'PSD', issuer: 'PSD', type: 'circular', number: 3, year: 2019 },
    memo_no: 'BB/PSD(RTGS)/2019-0311',
    title_en: 'Real-Time Gross Settlement (RTGS) Operating Hours and Settlement Windows',
    title_bn: null,
    date_issued: '2019-05-19',
    date_effective: '2019-06-01',
    original_language: 'en',
    addressees: ['All Scheduled Banks Participating in BD-RTGS'],
    signatory: { name: 'Md. Mezbaul Haque', designation: 'Deputy General Manager (PSD)' },
    body_en: `Dear Sir/Madam,

**Subject: Real-Time Gross Settlement (RTGS) Operating Hours and Settlement Windows.**

1. The Bangladesh Bank RTGS (BD-RTGS) system operates Sunday through Thursday from **10:00 AM** to **4:00 PM** for customer-initiated high-value settlements exceeding **BDT 100,000**.

2. Interbank treasury settlements may continue until **4:30 PM**, ensuring finality and irrevocability upon posting.

Yours faithfully,
**Md. Mezbaul Haque**
Deputy General Manager (PSD)`,
    body_original: `Dear Sir/Madam,

**Subject: Real-Time Gross Settlement (RTGS) Operating Hours and Settlement Windows.**

1. The Bangladesh Bank RTGS (BD-RTGS) system operates Sunday through Thursday from **10:00 AM** to **4:00 PM** for customer-initiated high-value settlements exceeding **BDT 100,000**.

2. Interbank treasury settlements may continue until **4:30 PM**, ensuring finality and irrevocability upon posting.

Yours faithfully,
**Md. Mezbaul Haque**
Deputy General Manager (PSD)`,
    summary_en: 'Sets BD-RTGS customer operating hours (10:00 AM to 4:00 PM) for transfers above BDT 100,000 and interbank settlement cut-off at 4:30 PM.',
    key_points_en: [
      'Customer RTGS threshold BDT 100,000.',
      '10:00 AM to 4:00 PM customer window; 4:30 PM interbank cut-off.',
    ],
    annexures: [],
    topics: ['payments-digital/rtgs-clearing'],
    tags: ['RTGS', 'clearing', 'PSD', 'settlement'],
    applies_to: ['Scheduled Banks'],
    references: [],
    original_filename: 'psd-circular-03-2019-sample.pdf',
  },
  {
    slug: 'psd-circular-02-2023',
    key: { family: 'PSD', issuer: 'PSD', type: 'circular', number: 2, year: 2023 },
    memo_no: 'BB/PSD(BEFTN)/2023-0215',
    title_en: 'Same-Day BEFTN Settlement Cycles and Automated Cheque Clearing (BACPS)',
    title_bn: 'একই দিনে বিইএফটিএন নিষ্পত্তি চক্র ও স্বয়ংক্রিয় চেক ক্লিয়ারিং (বিএসিপিএস) প্রসঙ্গে।',
    date_issued: '2023-03-20',
    date_effective: '2023-04-02',
    original_language: 'bn',
    addressees: ['All Scheduled Banks Participating in BEFTN and BACPS'],
    signatory: { name: 'Md. Mezbaul Haque', designation: 'Director (PSD)' },
    body_en: `Dear Sir/Madam,

**Subject: Same-Day BEFTN Settlement Cycles and Automated Cheque Clearing (BACPS).**

1. Continuing **PSD Circular No. 03, dated 19 May 2019**, BEFTN shall operate **2** daily settlement sessions at **10:30 AM** and **1:30 PM** to enable same-day payroll and vendor transfers.

2. High-value BACPS cheques above **BDT 500,000** must be cleared within **T+0**, while regular cheques settle within **T+1**.

Yours faithfully,
**Md. Mezbaul Haque**
Director (PSD)`,
    body_original: `মহোদয়,

**বিষয়: একই দিনে বিইএফটিএন নিষ্পত্তি চক্র ও স্বয়ংক্রিয় চেক ক্লিয়ারিং (বিএসিপিএস) প্রসঙ্গে।**

১। **পিএসডি সার্কুলার নং-০৩, তারিখ: ১৯ মে ২০১৯**-এর ধারাবাহিকতায় একই দিনে বেতন ও সরবরাহকারী লেনদেন নিষ্পত্তির জন্য বিইএফটিএন প্রতিদিন **২**টি সেশনে সকাল **১০:৩০** ও দুপুর **১:৩০** ঘটিকায় পরিচালিত হবে।

২। **৫০০,০০০ টাকার** অধিক মূল্যের বিএসিপিএস চেক **টি+০** এবং সাধারণ চেক **টি+১** সময়ের মধ্যে নিষ্পত্তি করতে হবে।

বিনীত,
**মো. মেজবাউল হক**
পরিচালক (পিএসডি)`,
    summary_en: 'Adds two daily BEFTN settlement cycles (10:30 AM and 1:30 PM) and sets T+0 clearing for BACPS cheques above BDT 500,000.',
    key_points_en: [
      '2 daily BEFTN settlement sessions (10:30 AM, 1:30 PM).',
      'T+0 high-value BACPS (> BDT 500,000); T+1 regular cheques.',
    ],
    annexures: [],
    topics: ['payments-digital/rtgs-clearing'],
    tags: ['BEFTN', 'BACPS', 'cheque clearing', 'PSD'],
    applies_to: ['Scheduled Banks'],
    references: [
      {
        raw_text: 'পিএসডি সার্কুলার নং-০৩, তারিখ: ১৯ মে ২০১৯',
        raw_text_en: 'PSD Circular No. 03, dated 19 May 2019',
        relation: 'in_continuation_of',
        target: { issuer: 'PSD', type: 'circular', number: 3, year: 2019, date: '2019-05-19' },
        context_en: 'Continuing PSD Circular No. 03, dated 19 May 2019, BEFTN shall operate 2 daily settlement sessions.',
      },
    ],
    original_filename: 'psd-circular-02-2023-sample.pdf',
  },
  {
    slug: 'psd-circular-01-2026',
    key: { family: 'PSD', issuer: 'PSD', type: 'circular', number: 1, year: 2026 },
    memo_no: 'BB/PSD(PSO)/2026-0114',
    title_en: 'Updated Licensing Capital and API Security Standards for PSPs and PSOs',
    title_bn: null,
    date_issued: '2026-01-21',
    date_effective: '2026-02-01',
    original_language: 'en',
    addressees: ['All Licensed PSPs, PSOs, MFS Providers, and Scheduled Banks'],
    signatory: { name: 'Md. Mezbaul Haque', designation: 'Director (PSD)' },
    body_en: `Dear Sir/Madam,

**Subject: Updated Licensing Capital and API Security Standards for PSPs and PSOs.**

1. Supplementing **PSD Circular No. 06, dated 29 September 2025**, newly licensed Payment Service Providers (PSPs) must maintain minimum paid-up capital of **BDT 20 crore**, and Payment System Operators (PSOs) **BDT 15 crore**.

2. Open payment APIs must enforce mutual TLS, OAuth **2.0** token rotation, and independent annual penetration testing.

Yours faithfully,
**Md. Mezbaul Haque**
Director (PSD)`,
    body_original: `Dear Sir/Madam,

**Subject: Updated Licensing Capital and API Security Standards for PSPs and PSOs.**

1. Supplementing **PSD Circular No. 06, dated 29 September 2025**, newly licensed Payment Service Providers (PSPs) must maintain minimum paid-up capital of **BDT 20 crore**, and Payment System Operators (PSOs) **BDT 15 crore**.

2. Open payment APIs must enforce mutual TLS, OAuth **2.0** token rotation, and independent annual penetration testing.

Yours faithfully,
**Md. Mezbaul Haque**
Director (PSD)`,
    summary_en: 'Sets PSP paid-up capital at BDT 20 crore, PSO at BDT 15 crore, and enforces mutual TLS + OAuth 2.0 + annual pentesting for payment APIs.',
    key_points_en: [
      'PSP min capital BDT 20 crore; PSO BDT 15 crore.',
      'Mutual TLS, OAuth 2.0, and annual pentesting required.',
    ],
    annexures: [],
    topics: ['payments-digital/mfs-psp', 'payments-digital/cybersecurity'],
    tags: ['PSP', 'PSO', 'API security', 'OAuth', 'PSD'],
    applies_to: ['PSPs', 'PSOs', 'MFS Providers', 'Scheduled Banks'],
    references: [
      {
        raw_text: 'PSD Circular No. 06, dated 29 September 2025',
        raw_text_en: 'PSD Circular No. 06, dated 29 September 2025',
        relation: 'clarifies',
        target: { issuer: 'PSD', type: 'circular', number: 6, year: 2025, date: '2025-09-29' },
        context_en: 'Supplementing PSD Circular No. 06, dated 29 September 2025, PSPs and PSOs must meet updated capital and API rules.',
      },
    ],
    original_filename: 'psd-circular-01-2026-sample.pdf',
  },
  {
    slug: 'bfiu-circular-21-2022',
    key: { family: 'BFIU', issuer: 'BFIU', type: 'circular', number: 21, year: 2022 },
    memo_no: 'BB/BFIU(UNSCR)/2022-2106',
    title_en: 'Automated Screening of UN Targeted Financial Sanctions Lists',
    title_bn: null,
    date_issued: '2022-09-08',
    date_effective: '2022-10-01',
    original_language: 'en',
    addressees: ['All Reporting Organizations under the Money Laundering Prevention Act'],
    signatory: { name: 'Md. Masud Biswas', designation: 'Head of BFIU' },
    body_en: `Dear Sir/Madam,

**Subject: Automated Screening of UN Targeted Financial Sanctions Lists.**

1. Reporting organizations must screen all customers, beneficial owners, and cross-border trade counterparties against UN Security Council consolidated sanctions lists without delay and freeze matched assets within **24 hours**.

2. Sanctions list updates must sync into core screening engines automatically at least every **12 hours**.

Yours faithfully,
**Md. Masud Biswas**
Head of BFIU`,
    body_original: `Dear Sir/Madam,

**Subject: Automated Screening of UN Targeted Financial Sanctions Lists.**

1. Reporting organizations must screen all customers, beneficial owners, and cross-border trade counterparties against UN Security Council consolidated sanctions lists without delay and freeze matched assets within **24 hours**.

2. Sanctions list updates must sync into core screening engines automatically at least every **12 hours**.

Yours faithfully,
**Md. Masud Biswas**
Head of BFIU`,
    summary_en: 'Requires automated UN sanctions screening across customers and trade counterparties, 12-hour list sync, and freezing of matches within 24 hours.',
    key_points_en: [
      '12-hour automatic sync of UN sanctions lists.',
      'Freeze confirmed matches within 24 hours.',
    ],
    annexures: [],
    topics: ['aml-cft/reporting-sanctions'],
    tags: ['sanctions', 'UNSCR', 'AML', 'BFIU', 'screening'],
    applies_to: ['Scheduled Banks', 'Finance Companies', 'MFS Providers'],
    references: [],
    original_filename: 'bfiu-circular-21-2022-sample.pdf',
  },
  {
    slug: 'bfiu-circular-24-2024',
    key: { family: 'BFIU', issuer: 'BFIU', type: 'circular', number: 24, year: 2024 },
    memo_no: 'BB/BFIU(goAML)/2024-2412',
    title_en: 'Mandatory goAML XML Reporting for Suspicious and Cash Transactions (STR/CTR)',
    title_bn: 'সন্দেহজনক ও নগদ লেনদেন (এসটিআর/সিটিআর) প্রতিবেদনে বাধ্যতামূলক গো-এএমএল এক্সএমএল দাখিল প্রসঙ্গে।',
    date_issued: '2024-07-16',
    date_effective: '2024-08-01',
    original_language: 'bn',
    addressees: ['Chief Anti-Money Laundering Compliance Officers of All Reporting Organizations'],
    signatory: { name: 'Md. Rafiqul Islam', designation: 'Head of BFIU' },
    body_en: `Dear Sir/Madam,

**Subject: Mandatory goAML XML Reporting for Suspicious and Cash Transactions (STR/CTR).**

1. All Suspicious Transaction Reports (STRs) must be transmitted electronically via the goAML portal within **3 working days** of identifying suspicious activity, accompanied by structured XML attachments.

2. Monthly Cash Transaction Reports (CTRs) must be filed by the **21st day** of the subsequent month.

3. Sanctions screening obligations under **BFIU Circular No. 21, dated 08 September 2022** remain fully enforceable.

Yours faithfully,
**Md. Rafiqul Islam**
Head of BFIU`,
    body_original: `মহোদয়,

**বিষয়: সন্দেহজনক ও নগদ লেনদেন (এসটিআর/সিটিআর) প্রতিবেদনে বাধ্যতামূলক গো-এএমএল এক্সএমএল দাখিল প্রসঙ্গে।**

১। সকল সন্দেহজনক লেনদেন প্রতিবেদন (এসটিআর) সন্দেহজনক কার্যক্রম শনাক্ত হওয়ার **৩ কার্যদিবসের** মধ্যে কাঠামোবদ্ধ এক্সএমএল সংযুক্তিসহ গো-এএমএল পোর্টালের মাধ্যমে ইলেকট্রনিকভাবে দাখিল করতে হবে।

২। মাসিক নগদ লেনদেন প্রতিবেদন (সিটিআর) পরবর্তী মাসের **২১ তারিখের** মধ্যে দাখিল করতে হবে।

৩। **বিএফআইইউ সার্কুলার নং-২১, তারিখ: ০৮ সেপ্টেম্বর ২০২২**-এর অধীনে নিষেধাজ্ঞা যাচাইয়ের বাধ্যবাধকতা সম্পূর্ণরূপে বলবৎ থাকবে।

বিনীত,
**মো. রফিকুল ইসলাম**
প্রধান (বিএফআইইউ)`,
    summary_en: 'Mandates goAML XML submission of STRs within 3 working days and monthly CTRs by the 21st day of the following month.',
    key_points_en: [
      'STR submission SLA of 3 working days via goAML XML.',
      'Monthly CTR deadline set to the 21st day of the following month.',
    ],
    annexures: [],
    topics: ['aml-cft/reporting-sanctions'],
    tags: ['goAML', 'STR', 'CTR', 'BFIU', 'XML'],
    applies_to: ['Scheduled Banks', 'Finance Companies', 'MFS Providers'],
    references: [
      {
        raw_text: 'বিএফআইইউ সার্কুলার নং-২১, তারিখ: ০৮ সেপ্টেম্বর ২০২২',
        raw_text_en: 'BFIU Circular No. 21, dated 08 September 2022',
        relation: 'refers_to',
        target: { issuer: 'BFIU', type: 'circular', number: 21, year: 2022, date: '2022-09-08' },
        context_en: 'Sanctions screening obligations under BFIU Circular No. 21, dated 08 September 2022 remain fully enforceable.',
      },
    ],
    original_filename: 'bfiu-circular-24-2024-sample.pdf',
  },
  {
    slug: 'ictd-circular-01-2023',
    key: { family: 'ICTD', issuer: 'ICTD', type: 'circular', number: 1, year: 2023 },
    memo_no: 'BB/ICTD(Sec)/2023-0107',
    title_en: 'Guideline on ICT Security v4.0 for Scheduled Banks and Financial Institutions',
    title_bn: null,
    date_issued: '2023-04-12',
    date_effective: '2023-07-01',
    original_language: 'en',
    addressees: ['Chief Information Security Officers and CEOs of All Scheduled Banks and NBFIs'],
    signatory: { name: 'Md. Abdul Wadud', designation: 'Director (ICTD)' },
    body_en: `Dear Sir/Madam,

**Subject: Guideline on ICT Security v4.0 for Scheduled Banks and Financial Institutions.**

1. Institutions must deploy a **24/7** Security Operations Center (SOC), enforce multi-factor authentication on all privileged accounts, and run bi-annual Vulnerability Assessment and Penetration Testing (VAPT).

2. Critical cyber incidents must be notified to Bangladesh Bank CIRT within **2 hours** of detection, with a full root-cause report within **7 days**.

Yours faithfully,
**Md. Abdul Wadud**
Director (ICTD)`,
    body_original: `Dear Sir/Madam,

**Subject: Guideline on ICT Security v4.0 for Scheduled Banks and Financial Institutions.**

1. Institutions must deploy a **24/7** Security Operations Center (SOC), enforce multi-factor authentication on all privileged accounts, and run bi-annual Vulnerability Assessment and Penetration Testing (VAPT).

2. Critical cyber incidents must be notified to Bangladesh Bank CIRT within **2 hours** of detection, with a full root-cause report within **7 days**.

Yours faithfully,
**Md. Abdul Wadud**
Director (ICTD)`,
    summary_en: 'Establishes ICT Security Guideline v4.0 requiring 24/7 SOC monitoring, privileged MFA, bi-annual VAPT, and 2-hour incident notification to BB CIRT.',
    key_points_en: [
      '24/7 SOC and privileged MFA mandatory.',
      'Bi-annual VAPT assessments.',
      '2-hour cyber incident reporting to BB CIRT.',
    ],
    annexures: [],
    topics: ['payments-digital/cybersecurity'],
    tags: ['ICT security', 'SOC', 'VAPT', 'CIRT', 'ICTD'],
    applies_to: ['Scheduled Banks', 'Finance Companies'],
    references: [],
    original_filename: 'ictd-circular-01-2023-sample.pdf',
  },
  {
    slug: 'ictd-circular-02-2024',
    key: { family: 'ICTD', issuer: 'ICTD', type: 'circular', number: 2, year: 2024 },
    memo_no: 'BB/ICTD(Cloud)/2024-0211',
    title_en: 'Cloud Computing Governance and Data Residency Policy for Banks',
    title_bn: null,
    date_issued: '2024-10-03',
    date_effective: '2024-11-01',
    original_language: 'en',
    addressees: ['All Scheduled Banks and Finance Companies'],
    signatory: { name: 'Md. Abdul Wadud', designation: 'Director (ICTD)' },
    body_en: `Dear Sir/Madam,

**Subject: Cloud Computing Governance and Data Residency Policy for Banks.**

1. Extending **ICTD Circular No. 01, dated 12 April 2023**, primary customer personally identifiable information (PII) and Core Banking System ledgers must reside inside sovereign data centers located within Bangladesh.

2. Non-core analytical workloads hosted on cloud platforms require AES-**256** encryption and documented exit strategies reviewed every **12 months**.

Yours faithfully,
**Md. Abdul Wadud**
Director (ICTD)`,
    body_original: `Dear Sir/Madam,

**Subject: Cloud Computing Governance and Data Residency Policy for Banks.**

1. Extending **ICTD Circular No. 01, dated 12 April 2023**, primary customer personally identifiable information (PII) and Core Banking System ledgers must reside inside sovereign data centers located within Bangladesh.

2. Non-core analytical workloads hosted on cloud platforms require AES-**256** encryption and documented exit strategies reviewed every **12 months**.

Yours faithfully,
**Md. Abdul Wadud**
Director (ICTD)`,
    summary_en: 'Mandates domestic data residency for customer PII and CBS ledgers, AES-256 encryption for cloud workloads, and annual exit strategy reviews.',
    key_points_en: [
      'Customer PII and CBS ledgers must reside inside Bangladesh.',
      'AES-256 encryption and 12-month exit strategy reviews.',
    ],
    annexures: [],
    topics: ['payments-digital/cybersecurity'],
    tags: ['cloud computing', 'data residency', 'AES-256', 'ICTD'],
    applies_to: ['Scheduled Banks', 'Finance Companies'],
    references: [
      {
        raw_text: 'ICTD Circular No. 01, dated 12 April 2023',
        raw_text_en: 'ICTD Circular No. 01, dated 12 April 2023',
        relation: 'in_continuation_of',
        target: { issuer: 'ICTD', type: 'circular', number: 1, year: 2023, date: '2023-04-12' },
        context_en: 'Extending ICTD Circular No. 01, dated 12 April 2023, customer PII and CBS ledgers must reside inside Bangladesh.',
      },
    ],
    original_filename: 'ictd-circular-02-2024-sample.pdf',
  },
  {
    slug: 'ictd-circular-01-2025',
    key: { family: 'ICTD', issuer: 'ICTD', type: 'circular', number: 1, year: 2025 },
    memo_no: 'BB/ICTD(DR)/2025-0119',
    title_en: 'Core Banking Disaster Recovery (DR) Drill and RTO/RPO Targets',
    title_bn: null,
    date_issued: '2025-08-27',
    date_effective: '2025-09-15',
    original_language: 'en',
    addressees: ['All Scheduled Banks and Finance Companies'],
    signatory: { name: 'Md. Abdul Wadud', designation: 'Director (ICTD)' },
    body_en: `Dear Sir/Madam,

**Subject: Core Banking Disaster Recovery (DR) Drill and RTO/RPO Targets.**

1. Critical payment and core banking systems must achieve a maximum Recovery Time Objective (RTO) of **2 hours** and a Recovery Point Objective (RPO) of **15 minutes**.

2. Live switchover Disaster Recovery drills shall be conducted at least **2 times** annually, with compliance attestations linked to **ICTD Circular No. 01, dated 12 April 2023**.

Yours faithfully,
**Md. Abdul Wadud**
Director (ICTD)`,
    body_original: `Dear Sir/Madam,

**Subject: Core Banking Disaster Recovery (DR) Drill and RTO/RPO Targets.**

1. Critical payment and core banking systems must achieve a maximum Recovery Time Objective (RTO) of **2 hours** and a Recovery Point Objective (RPO) of **15 minutes**.

2. Live switchover Disaster Recovery drills shall be conducted at least **2 times** annually, with compliance attestations linked to **ICTD Circular No. 01, dated 12 April 2023**.

Yours faithfully,
**Md. Abdul Wadud**
Director (ICTD)`,
    summary_en: 'Enforces 2-hour RTO, 15-minute RPO, and 2 live Disaster Recovery switchover drills annually for critical banking systems.',
    key_points_en: [
      'RTO <= 2 hours and RPO <= 15 minutes.',
      '2 live DR switchover drills per year.',
    ],
    annexures: [],
    topics: ['payments-digital/cybersecurity'],
    tags: ['disaster recovery', 'RTO', 'RPO', 'ICTD'],
    applies_to: ['Scheduled Banks', 'Finance Companies'],
    references: [
      {
        raw_text: 'ICTD Circular No. 01, dated 12 April 2023',
        raw_text_en: 'ICTD Circular No. 01, dated 12 April 2023',
        relation: 'refers_to',
        target: { issuer: 'ICTD', type: 'circular', number: 1, year: 2023, date: '2023-04-12' },
        context_en: 'Compliance attestations are linked to ICTD Circular No. 01, dated 12 April 2023.',
      },
    ],
    original_filename: 'ictd-circular-01-2025-sample.pdf',
  },
  {
    slug: 'cib-circular-01-2021',
    key: { family: 'CIB', issuer: 'CIB', type: 'circular', number: 1, year: 2021 },
    memo_no: 'BB/CIB/2021-0114',
    title_en: 'Mandatory Online CIB Inquiry Prior to Loan Sanction or Renewal',
    title_bn: null,
    date_issued: '2021-02-22',
    date_effective: '2021-03-01',
    original_language: 'en',
    addressees: ['All Scheduled Banks and Financial Institutions'],
    signatory: { name: 'Md. Anisur Rahman', designation: 'Director (CIB)' },
    body_en: `Dear Sir/Madam,

**Subject: Mandatory Online CIB Inquiry Prior to Loan Sanction or Renewal.**

1. No loan, advance, credit card, or guarantee exceeding **BDT 1,000** shall be sanctioned, renewed, or rescheduled without obtaining a current Credit Information Bureau (CIB) report generated within the preceding **90 days**.

2. Banks must preserve borrower CIB inquiry logs electronically for at least **5 years**.

Yours faithfully,
**Md. Anisur Rahman**
Director (CIB)`,
    body_original: `Dear Sir/Madam,

**Subject: Mandatory Online CIB Inquiry Prior to Loan Sanction or Renewal.**

1. No loan, advance, credit card, or guarantee exceeding **BDT 1,000** shall be sanctioned, renewed, or rescheduled without obtaining a current Credit Information Bureau (CIB) report generated within the preceding **90 days**.

2. Banks must preserve borrower CIB inquiry logs electronically for at least **5 years**.

Yours faithfully,
**Md. Anisur Rahman**
Director (CIB)`,
    summary_en: 'Mandates fresh CIB reports (max 90 days old) before approving or renewing any credit facility above BDT 1,000, with 5-year log retention.',
    key_points_en: [
      'CIB report valid for 90 days prior to loan decision.',
      '5-year electronic retention of CIB inquiry logs.',
    ],
    annexures: [],
    topics: ['general-admin/regulatory-returns'],
    tags: ['CIB', 'credit bureau', 'loan sanction'],
    applies_to: ['Scheduled Banks', 'Finance Companies'],
    references: [],
    original_filename: 'cib-circular-01-2021-sample.pdf',
  },
  {
    slug: 'cib-circular-02-2024',
    key: { family: 'CIB', issuer: 'CIB', type: 'circular', number: 2, year: 2024 },
    memo_no: 'BB/CIB(Data)/2024-0220',
    title_en: 'Monthly Borrower Credit Data Upload Deadline and Error Correction SLA',
    title_bn: 'মাসিক ঋণগ্রহীতার তথ্য আপলোডের সময়সীমা ও ত্রুটি সংশোধন নীতিমালা প্রসঙ্গে।',
    date_issued: '2024-04-15',
    date_effective: '2024-05-01',
    original_language: 'bn',
    addressees: ['All Scheduled Banks and Finance Companies'],
    signatory: { name: 'Md. Anisur Rahman', designation: 'Director (CIB)' },
    body_en: `Dear Sir/Madam,

**Subject: Monthly Borrower Credit Data Upload Deadline and Error Correction SLA.**

1. Banks and finance companies must upload complete monthly borrower repayment and classification records to the CIB portal by the **15th day** of the following month.

2. Confirmed borrower data reporting errors must be corrected within **3 working days** after verification with supporting documentation.

Yours faithfully,
**Md. Anisur Rahman**
Director (CIB)`,
    body_original: `মহোদয়,

**বিষয়: মাসিক ঋণগ্রহীতার তথ্য আপলোডের সময়সীমা ও ত্রুটি সংশোধন নীতিমালা প্রসঙ্গে।**

১। ব্যাংক ও ফাইন্যান্স কোম্পানিসমূহকে পরবর্তী মাসের **১৫ তারিখের** মধ্যে সিআইবি পোর্টালে সম্পূর্ণ মাসিক ঋণ পরিশোধ ও শ্রেণিকরণ তথ্য আপলোড করতে হবে।

২। নিশ্চিতকৃত তথ্যগত ত্রুটিসমূহ সহায়ক নথিপত্র যাচাইয়ের পর **৩ কার্যদিবসের** মধ্যে সংশোধন করতে হবে।

বিনীত,
**মো. আনিসুর রহমান**
পরিচালক (সিআইবি)`,
    summary_en: 'Sets the monthly CIB borrower upload deadline at the 15th day of the next month and mandates error correction within 3 working days.',
    key_points_en: [
      'Monthly upload due by the 15th of the next month.',
      '3 working days SLA for verified error corrections.',
    ],
    annexures: [],
    topics: ['general-admin/regulatory-returns'],
    tags: ['CIB', 'borrower data', 'error correction'],
    applies_to: ['Scheduled Banks', 'Finance Companies'],
    references: [],
    original_filename: 'cib-circular-02-2024-sample.pdf',
  },
  {
    slug: 'cib-circular-01-2026',
    key: { family: 'CIB', issuer: 'CIB', type: 'circular', number: 1, year: 2026 },
    memo_no: 'BB/CIB(API)/2026-0118',
    title_en: 'Real-Time API Synchronization of Defaulted Borrower Status Updates',
    title_bn: null,
    date_issued: '2026-03-11',
    date_effective: '2026-04-01',
    original_language: 'en',
    addressees: ['All Scheduled Banks and Finance Companies'],
    signatory: { name: 'Md. Anisur Rahman', designation: 'Director (CIB)' },
    body_en: `Dear Sir/Madam,

**Subject: Real-Time API Synchronization of Defaulted Borrower Status Updates.**

1. Continuing **CIB Circular No. 02, dated 15 April 2024**, institutions must integrate real-time APIs to reflect full loan settlements and status upgrades within **24 hours**.

2. Director fitness verification remains aligned with **BRPD Circular No. 03, dated 11 February 2024**.

Yours faithfully,
**Md. Anisur Rahman**
Director (CIB)`,
    body_original: `Dear Sir/Madam,

**Subject: Real-Time API Synchronization of Defaulted Borrower Status Updates.**

1. Continuing **CIB Circular No. 02, dated 15 April 2024**, institutions must integrate real-time APIs to reflect full loan settlements and status upgrades within **24 hours**.

2. Director fitness verification remains aligned with **BRPD Circular No. 03, dated 11 February 2024**.

Yours faithfully,
**Md. Anisur Rahman**
Director (CIB)`,
    summary_en: 'Mandates real-time API updates to CIB within 24 hours of loan settlement or upgrade, referencing BRPD Circular No. 03 (2024).',
    key_points_en: [
      '24-hour API sync for loan settlements and upgrades.',
      'Links to CIB Circular No. 02 (2024) and BRPD Circular No. 03 (2024).',
    ],
    annexures: [],
    topics: ['general-admin/regulatory-returns'],
    tags: ['CIB', 'API', 'real-time credit data'],
    applies_to: ['Scheduled Banks', 'Finance Companies'],
    references: [
      {
        raw_text: 'CIB Circular No. 02, dated 15 April 2024',
        raw_text_en: 'CIB Circular No. 02, dated 15 April 2024',
        relation: 'in_continuation_of',
        target: { issuer: 'CIB', type: 'circular', number: 2, year: 2024, date: '2024-04-15' },
        context_en: 'Continuing CIB Circular No. 02, dated 15 April 2024, institutions must sync loan settlements within 24 hours via API.',
      },
      {
        raw_text: 'BRPD Circular No. 03, dated 11 February 2024',
        raw_text_en: 'BRPD Circular No. 03, dated 11 February 2024',
        relation: 'refers_to',
        target: { issuer: 'BRPD', type: 'circular', number: 3, year: 2024, date: '2024-02-11' },
        context_en: 'Director fitness verification remains aligned with BRPD Circular No. 03, dated 11 February 2024.',
      },
    ],
    original_filename: 'cib-circular-01-2026-sample.pdf',
  },
];
