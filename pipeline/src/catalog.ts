import fs from 'node:fs';
import path from 'node:path';
import {
  buildSlug,
  canonicalCircularKey,
  formatCircularLabel,
  formatIssuerSlug,
  isValidDateParts,
  normalizeDepartment,
  normalizeType,
  parseCitationText,
  parseDateString,
} from './citation.js';
import { countPdfPages } from './gemini.js';
import {
  getValidTopicIds,
  loadDepartments,
  loadTaxonomy,
  readJsonFile,
  sha256Buffer,
  writeJsonFile,
  type PipelinePaths,
} from './ingest.js';
import {
  CircularSchema,
  type Circular,
  type CircularType,
  type DepartmentDef,
  type ManifestEntry,
  type Reference,
  type RelationType,
  type TopicCategoryDef,
} from './schema.js';

export const BB_BASE_URL = 'https://www.bb.org.bd';
export const BB_PORTAL_URL = 'https://www.bb.org.bd/en/index.php/mediaroom/circular';
export const BB_FLAGSHIP_PDF_URLS = [
  'https://www.bb.org.bd/mediaroom/circulars/fepd/dec012026fepd-144.pdf',
  'https://www.bb.org.bd/mediaroom/circulars/fepd/feb082018fepd03.pdf',
];
export const BFIU_BASE_URL = 'https://www.bfiu.org.bd';
export const BFIU_CIRCULARS_URL = `${BFIU_BASE_URL}/index.php/legislation/circular`;
export const BFIU_LETTERS_URL = `${BFIU_BASE_URL}/index.php/legislation/circularLetter`;
export const BFIU_ROBOTS_URL = `${BFIU_BASE_URL}/robots.txt`;

export const CATALOG_USER_AGENT =
  'BangladeshBankCircularArchive/1.0 (+https://santohasibbup-lab.github.io)';

const WAF_PATTERN = /Request Rejected|Access Denied|verify you are human|captcha|cloudflare|turnstile|\/TSPD\/|bobcmn/i;
const MAX_BFIU_PDF_BYTES = 1_500_000; // 1.5 MB per PDF
const MAX_TOTAL_BFIU_PDF_BYTES = 20_000_000; // 20 MB total vaulted BFIU budget
const MAX_BB_FLAGSHIP_PDF_BYTES = 5_000_000; // 5 MB safety cap for flagship BB PDFs
const DEFAULT_POLITE_DELAY_MS = 3_000;

const MONTH_ABBR: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
};

export interface MitCatalogRawItem {
  date: string;
  title: string;
  english_pdf: string | null;
  bangla_pdf: string | null;
}

export interface CatalogImportResult {
  totalRaw: number;
  importedCount: number;
  enrichedExisting: number;
  skippedInvalid: number;
  catalogPath: string;
  noticePath: string;
}

export interface BfiuSyncResult {
  status: 'ok' | 'blocked' | 'error';
  reason: string | null;
  totalListed: number;
  addedCount: number;
  updatedCount: number;
  enrichedExisting: number;
  pdfsVaulted: number;
  vaultedBytes: number;
  dedupedFromBb: number;
  catalogPath: string;
}

export interface BbSyncResult {
  status: 'ok' | 'blocked' | 'error';
  reason: string | null;
  totalListed: number;
  addedCount: number;
  updatedCount: number;
  enrichedExisting: number;
  skippedDuplicateUrls: number;
  dedupedFromBfiu: number;
  skippedInvalid: number;
  pdfsVaulted: number;
  vaultedBytes: number;
  latestDateIssued: string | null;
  catalogPath: string;
  noticePath: string;
}

export function getCatalogDir(paths: PipelinePaths): string {
  return path.join(paths.dataDir, 'catalog');
}

export function getBbCatalogPath(paths: PipelinePaths): string {
  return path.join(getCatalogDir(paths), 'bb-official-catalog.json');
}

export function getBfiuCatalogPath(paths: PipelinePaths): string {
  return path.join(getCatalogDir(paths), 'bfiu-official-catalog.json');
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

function decodeHtmlEntities(raw: string): string {
  return raw
    .replace(/&#8203;|&#x200b;|\u200b|\ufeff/gi, '')
    .replace(/&#8208;|&#x2010;/gi, '-')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const cp = parseInt(hex, 16);
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : '';
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const cp = parseInt(dec, 10);
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : '';
    })
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/&ndash;/gi, '-')
    .replace(/&mdash;/gi, '-')
    .replace(/&rsquo;|&lsquo;/gi, "'")
    .replace(/&rdquo;|&ldquo;/gi, '"');
}

export function normalizeBbUrl(raw: string | null | undefined, base = `${BB_BASE_URL}/`): string | null {
  if (!raw) return null;
  const trimmed = decodeHtmlEntities(raw).trim();
  if (!trimmed) return null;
  try {
    const resolved = new URL(trimmed, base).toString().replace(/^http:\/\//i, 'https://');
    if (!/^https:\/\//i.test(resolved)) return null;
    return resolved;
  } catch {
    return null;
  }
}

function safeUrl(raw: string | null | undefined): string | null {
  return normalizeBbUrl(raw);
}

function basenameFromUrl(url: string | null | undefined, fallback: string): string {
  if (!url) return fallback;
  try {
    const decodedPath = decodeURIComponent(new URL(url).pathname);
    const base = path.posix.basename(decodedPath);
    return base && base.includes('.') ? base : fallback;
  } catch {
    return fallback;
  }
}

function normalizedBasename(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const decoded = decodeURIComponent(path.posix.basename(new URL(url).pathname));
    return decoded ? decoded.toLowerCase().trim() : null;
  } catch {
    return null;
  }
}

function parseDdMmYy(raw: string | null | undefined): { iso: string | null; year: number | null } {
  if (!raw) return { iso: null, year: null };
  const s = raw.trim();
  const m = s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})$/);
  if (m) {
    const day = Number(m[1]);
    const month = Number(m[2]);
    let year = Number(m[3]);
    if (year < 100) year += year >= 70 ? 1900 : 2000;
    if (isValidDateParts(year, month, day)) {
      return { iso: `${year}-${pad2(month)}-${pad2(day)}`, year };
    }
  }
  return parseDateString(s);
}

function parseDateFromPdfUrl(url: string | null | undefined): { iso: string | null; year: number | null } {
  if (!url) return { iso: null, year: null };
  const base = basenameFromUrl(url, '').toLowerCase();
  const m4 = base.match(/^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)(\d{2})((?:19|20)\d{2})/);
  if (m4) {
    const mo = MONTH_ABBR[m4[1]];
    const d = Number(m4[2]);
    const y = Number(m4[3]);
    if (isValidDateParts(y, mo, d)) return { iso: `${y}-${pad2(mo)}-${pad2(d)}`, year: y };
  }
  const m2 = base.match(/^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)(\d{2})(\d{2})/);
  if (m2) {
    const mo = MONTH_ABBR[m2[1]];
    const d = Number(m2[2]);
    let y = Number(m2[3]);
    y += y >= 70 ? 1900 : 2000;
    if (isValidDateParts(y, mo, d)) return { iso: `${y}-${pad2(mo)}-${pad2(d)}`, year: y };
  }
  const my = base.match(/(?:^|[^0-9])((?:19|20)\d{2})(?:[^0-9]|$)/);
  if (my) return { iso: null, year: Number(my[1]) };
  return { iso: null, year: null };
}

function extractFolderFromUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const m = url.match(/\/circulars\/([^/]+)\//i);
  if (!m) return null;
  const folder = m[1].toLowerCase().trim();
  if (!folder || folder === '..' || folder === '.') return null;
  return folder;
}

const FOLDER_TO_FAMILY: Record<string, { family: string; issuer: string }> = {
  fepd: { family: 'FEPD', issuer: 'FEPD' },
  'fepd-2': { family: 'FEPD', issuer: 'FEPD-2' },
  feid: { family: 'FEID', issuer: 'FEID' },
  feod: { family: 'FEOD', issuer: 'FEOD' },
  'feod-1': { family: 'FEOD', issuer: 'FEOD-1' },
  brpd: { family: 'BRPD', issuer: 'BRPD' },
  'brpd-2': { family: 'BRPD', issuer: 'BRPD-2' },
  'brpd-3': { family: 'BRPD', issuer: 'BRPD-3' },
  dos: { family: 'DOS', issuer: 'DOS' },
  fid: { family: 'DFIM', issuer: 'DFIM' }, // BB's server stores historical DFIM/FID circulars under /circulars/fid/
  dfim: { family: 'DFIM', issuer: 'DFIM' },
  fcrpd: { family: 'DFIM', issuer: 'FCRPD' },
  finincld: { family: 'FID', issuer: 'FID' }, // Financial Inclusion Dept folder on BB server
  psd: { family: 'PSD', issuer: 'PSD' },
  'psd-2': { family: 'PSD', issuer: 'PSD-2' },
  pssd: { family: 'PSD', issuer: 'PSSD' },
  dmd: { family: 'DMD', issuer: 'DMD' },
  smespd: { family: 'SMESPD', issuer: 'SMESPD' },
  'smedp-2': { family: 'SPCD', issuer: 'SMEDP-2' },
  gbcrd: { family: 'SFD', issuer: 'SFD' },
  gbsrd: { family: 'SFD', issuer: 'SFD' },
  sfd: { family: 'SFD', issuer: 'SFD' },
  acd: { family: 'ACD', issuer: 'ACD' },
  'acd-1': { family: 'ACD', issuer: 'ACD-1' },
  'acd-2': { family: 'ACD', issuer: 'ACD-2' },
  acspd: { family: 'ACD', issuer: 'ACSPD' },
  acpd: { family: 'ACD', issuer: 'ACPD' },
  icd: { family: 'ACD', issuer: 'ICD' },
  aml: { family: 'BFIU', issuer: 'BFIU' },
  amld: { family: 'BFIU', issuer: 'AMLD' },
  bfiu: { family: 'BFIU', issuer: 'BFIU' },
  dcmps: { family: 'DCM', issuer: 'DCMPS' },
  dcm: { family: 'DCM', issuer: 'DCM' },
  frtmd: { family: 'FRTMD', issuer: 'FRTMD' },
  sd: { family: 'SD', issuer: 'SD' },
  std: { family: 'SD', issuer: 'STD' },
  sdad: { family: 'SDAD', issuer: 'SDAD' },
  ibrpd: { family: 'IBRPD', issuer: 'IBRPD' },
  scd: { family: 'SCD', issuer: 'SCD' },
  mpd: { family: 'MPD', issuer: 'MPD' },
  eef: { family: 'EEF', issuer: 'EEF' },
  cib: { family: 'CIB', issuer: 'CIB' },
  fsd: { family: 'FSD', issuer: 'FSD' },
  did: { family: 'DID', issuer: 'DID' },
  cgd: { family: 'CGD', issuer: 'CGD' },
  ismd: { family: 'ISMD', issuer: 'ISMD' },
  ismc: { family: 'ISMD', issuer: 'ISMC' },
  ficsd: { family: 'FICSD', issuer: 'FICSD' },
  trds: { family: 'ICTD', issuer: 'TRDS' },
  dbi2: { family: 'DBI', issuer: 'DBI-2' },
  'dbi-3': { family: 'DBI', issuer: 'DBI-3' },
  dbi: { family: 'DBI', issuer: 'DBI' },
  brd: { family: 'BRD', issuer: 'BRD' },
  brru: { family: 'BRD', issuer: 'BRRU' },
  dfei: { family: 'SPCD', issuer: 'DFEI' },
  spcd: { family: 'SPCD', issuer: 'SPCD' },
  fdipp: { family: 'SPCD', issuer: 'FDIPP' },
  spa: { family: 'SPCD', issuer: 'SPA' },
  feivd: { family: 'SPCD', issuer: 'FEIVD' },
  ipff: { family: 'SPCD', issuer: 'IPFF' },
  ipffii: { family: 'SPCD', issuer: 'IPFFII' },
  abd: { family: 'SPCD', issuer: 'ABD' },
  fssspd: { family: 'SPCD', issuer: 'FSSSPD' },
  go: { family: 'SPCD', issuer: 'GO' },
  dcp: { family: 'SPCD', issuer: 'DCP' },
  law: { family: 'SPCD', issuer: 'LAW' },
  cmad: { family: 'SPCD', issuer: 'CMAD' },
};

const FAMILY_DEFAULT_TOPIC: Record<string, string> = {
  FEPD: 'foreign-exchange/trade-transactions',
  FEID: 'foreign-exchange/fdi-external-borrowing',
  FEOD: 'foreign-exchange/trade-transactions',
  BRPD: 'prudential-regulation/corporate-governance',
  DOS: 'prudential-regulation/liquidity-crr-slr',
  DFIM: 'prudential-regulation/corporate-governance',
  SMESPD: 'credit-refinance/cmsme',
  ACD: 'credit-refinance/agricultural-credit',
  MPD: 'debt-monetary/policy-rates',
  PSD: 'payments-digital/rtgs-clearing',
  BFIU: 'aml-cft/reporting-sanctions',
  DMD: 'debt-monetary/govt-securities',
  SFD: 'credit-refinance/sustainable-finance',
  FID: 'credit-refinance/cmsme',
  DCM: 'general-admin/operations-holidays',
  FSD: 'prudential-regulation/capital-adequacy',
  CIB: 'general-admin/regulatory-returns',
  ICTD: 'payments-digital/cybersecurity',
  DBI: 'general-admin/regulatory-returns',
  FRTMD: 'foreign-exchange/fc-accounts',
  SD: 'general-admin/regulatory-returns',
  SDAD: 'general-admin/regulatory-returns',
  IBRPD: 'prudential-regulation/corporate-governance',
  SCD: 'general-admin/operations-holidays',
  EEF: 'credit-refinance/cmsme',
  DID: 'prudential-regulation/corporate-governance',
  CGD: 'credit-refinance/cmsme',
  FICSD: 'general-admin/operations-holidays',
  ISMD: 'general-admin/regulatory-returns',
  BRD: 'prudential-regulation/corporate-governance',
  SPCD: 'prudential-regulation/corporate-governance',
};

const TOPIC_RULES: Array<{ re: RegExp; topic: string }> = [
  { re: /cash\s+incentive|export\s+subsidy|cash\s+assistance|subsidy\s+against\s+export/i, topic: 'export/cash-incentive' },
  { re: /repatriation|export\s+proceeds|\bprc\b|opgsp|retention\s+quota|erq\b/i, topic: 'export/export-proceeds' },
  { re: /export\s+policy|back-to-back\s+export|\bexp\s+form\b|export\s+of\s+/i, topic: 'export/export-policy' },
  { re: /letter\s+of\s+credit|\bl\/c\b|\blc\b|margin\s+for\s+import|import\s+lc/i, topic: 'import/lc' },
  { re: /supplier'?s?\s+credit|buyer'?s?\s+credit|\bedf\b|export\s+development\s+fund|\bupas\b|import\s+financ/i, topic: 'import/import-financing' },
  { re: /wage\s+earner|inward\s+remittance|remittance\s+incentive|foreign\s+remittance/i, topic: 'remittance/inward' },
  { re: /travel\s+quota|outward\s+remittance|medical\s+treatment|tuition|royalty|international\s+card|air\s+ticket|passport\s+endors/i, topic: 'remittance/outward' },
  { re: /\brfcd\b|\bnfcd\b|\berq\b|foreign\s+currency\s+account|resident\s+foreign\s+currency/i, topic: 'foreign-exchange/fc-accounts' },
  { re: /\bfdi\b|foreign\s+direct\s+investment|dividend|external\s+borrowing|foreign\s+loan|non-resident/i, topic: 'foreign-exchange/fdi-external-borrowing' },
  { re: /foreign\s+exchange|authorized\s+dealer|\bad\s+bank|crypto|virtual\s+asset|forex|exchange\s+rate/i, topic: 'foreign-exchange/trade-transactions' },
  { re: /classification|provisioning|write[\s-]?off|reschedul|default|willful\s+defaulter|\bnpl\b|loan\s+recovery/i, topic: 'prudential-regulation/loan-classification' },
  { re: /basel|capital\s+adequacy|\bcrar\b|\bcet1\b|tier[\s-]?1|tier[\s-]?2|conservation\s+buffer|capital\s+requirement/i, topic: 'prudential-regulation/capital-adequacy' },
  { re: /\bcrr\b|\bslr\b|\blcr\b|\bnsfr\b|\badr\b|\bidr\b|liquidity|cash\s+reserve|statutory\s+liquidity/i, topic: 'prudential-regulation/liquidity-crr-slr' },
  { re: /corporate\s+governance|board\s+of\s+directors|\bmd\/ceo\b|managing\s+director|independent\s+director|fit\s+and\s+proper|internal\s+control|audit\s+committee|bank[\s-]?company/i, topic: 'prudential-regulation/corporate-governance' },
  { re: /interest\s+rate|schedule\s+of\s+charges|service\s+charge|deposit\s+rate|lending\s+rate|\bsmart\b/i, topic: 'prudential-regulation/interest-rate' },
  { re: /cmsme|smes?\b|cottage|micro,?\s+small|women\s+entrepreneur|startup|credit\s+guarantee|cluster\s+financ|refinance\s+scheme/i, topic: 'credit-refinance/cmsme' },
  { re: /agricult|rural\s+credit|crop\b|livestock|fisheries|poultry|agro[\s-]?process|farm\s+credit/i, topic: 'credit-refinance/agricultural-credit' },
  { re: /green\s+banking|sustainable|climate|\besrm\b|\bcsr\b|environment|green\s+transform|refinance.*green/i, topic: 'credit-refinance/sustainable-finance' },
  { re: /\bmfs\b|mobile\s+financial|\bpsp\b|\bpso\b|wallet|bangla\s*qr|qr\s+code|merchant|interoperab|digital\s+bank|card\s+settlement|payment\s+service/i, topic: 'payments-digital/mfs-psp' },
  { re: /\brtgs\b|\bbeftn\b|\bbacps\b|\bnpsb\b|clearing|cheque|settlement|electronic\s+fund|pay\s+order/i, topic: 'payments-digital/rtgs-clearing' },
  { re: /cyber|information\s+security|core\s+banking|intermission|migration|cloud|it\s+security|atm\b|card\s+security|guideline.*ict/i, topic: 'payments-digital/cybersecurity' },
  { re: /e-?kyc|\bkyc\b|customer\s+due\s+diligence|\bcdd\b|beneficial\s+owner|account\s+opening|no[\s-]?frill/i, topic: 'aml-cft/kyc-cdd' },
  { re: /money\s+launder|terrorist\s+financ|proliferation|\bstr\b|\bctr\b|cash\s+transaction\s+report|suspicious|sanction|freezing\s+order|proscription|\btbml\b|\bcamlco\b|aml|cft/i, topic: 'aml-cft/reporting-sanctions' },
  { re: /treasury\s+bill|treasury\s+bond|\bbgtb\b|\bsukuk\b|primary\s+dealer|government\s+securit|auction|debt\s+management/i, topic: 'debt-monetary/govt-securities' },
  { re: /\brepo\b|reverse\s+repo|bank\s+rate|monetary\s+policy|\bslf\b|\bsdf\b|corridor|policy\s+rate/i, topic: 'debt-monetary/policy-rates' },
  { re: /holiday|ramadan|banking\s+hour|office\s+hour|working\s+hour|schedule.*time|bank\s+note|soiled|mutilated|counterfeit|currency/i, topic: 'general-admin/operations-holidays' },
  { re: /\bcib\b|return|statement|reporting|submission|statistical|rit\b|edw\b|online\s+report/i, topic: 'general-admin/regulatory-returns' },
];

export function classifyCircularTopics(
  title: string,
  family: string,
  taxonomy: TopicCategoryDef[]
): string[] {
  const validIds = getValidTopicIds(taxonomy);
  const picked: string[] = [];

  for (const rule of TOPIC_RULES) {
    if (rule.re.test(title) && validIds.has(rule.topic) && !picked.includes(rule.topic)) {
      picked.push(rule.topic);
      if (picked.length >= 3) break;
    }
  }

  if (picked.length === 0) {
    const fallback = FAMILY_DEFAULT_TOPIC[family] ?? 'general-admin/regulatory-returns';
    if (validIds.has(fallback)) picked.push(fallback);
    else if (taxonomy[0]?.subtopics[0]) picked.push(taxonomy[0].subtopics[0].id);
  }

  return picked;
}

function detectRelationFromTitle(title: string): RelationType {
  if (/\b(?:cancel(?:l?ation|ed)?|repeal(?:ed)?|withdraw(?:n|al)?|rescind(?:ed)?)\b/i.test(title)) {
    return 'repeals';
  }
  if (/\b(?:supersed(?:e|ed|ing)|replac(?:e|ed|ing))\b/i.test(title)) {
    return 'supersedes';
  }
  if (/\bpartial(?:ly)?\s+(?:amend|modif|revis)/i.test(title)) {
    return 'partially_amends';
  }
  if (/\b(?:amend(?:ment|ed|ing)?|modif(?:y|ication|ied)|revis(?:e|ed|ion))\b/i.test(title)) {
    return 'amends';
  }
  if (/\b(?:in\s+continuation\s+of|continuation|exten(?:sion|d|ded))\b/i.test(title)) {
    return 'in_continuation_of';
  }
  if (/\b(?:clarif(?:y|ication|ied))\b/i.test(title)) {
    return 'clarifies';
  }
  if (/\b(?:consolidat(?:e|ed|ion))\b/i.test(title)) {
    return 'consolidates';
  }
  return 'refers_to';
}

const COLONLESS_REF_RE =
  /^(?:cancel(?:l?ation|ed)?|amend(?:ment|ed|ing)?|continuation|in\s+continuation|clarif(?:y|ication)|modif(?:y|ication)|revis(?:e|ion)|repeal(?:ed)?|withdraw(?:n|al)?|supersed(?:e|ed|ing))\b/i;

export function extractTitleReferences(
  title: string,
  selfKey: { family: string; issuer: string; type: CircularType; number: number; year: number },
  departments: DepartmentDef[]
): Reference[] {
  // Scan subject after first colon; also scan full title for colon-less cancellation/amendment headers
  const colonIdx = title.indexOf(':');
  const subjectPart =
    colonIdx !== -1
      ? title.slice(colonIdx + 1).trim()
      : COLONLESS_REF_RE.test(title.trim())
        ? title.trim()
        : '';
  if (!subjectPart) return [];

  const mentionRe =
    /\b(?:FEPD(?:-?[12])?|FEID|FE|F\.E\.|BRPD(?:-?[123])?|BCD|DOS|DBOD|DFIM|FCRPD|SMESPD|ACD(?:-?[12])?|ACFID|ACSPD|ACPD|ICD|MPD|PSD(?:-?[12])?|PSSD|BFIU|AMLD|AML|DMD|SFD|GBCSRD|GBCRD|GBSRD|FEOD(?:-?1)?|FID|DCMPS|DCM|FSD|CIB|ICTD|TRDS|DBI(?:-?[1-4])?|FRTMD|SDAD|STD|SD|IBRPD|FDIPP|SPCD|BRD|SCD|EEF|DID|CGD|FICSD|ISMD)\s+(?:Master\s+)?Circular(?:\s+Letter)?\s*(?:No\.?|Number)?\s*[:\-]?\s*(\d{1,5})(?:\s*\/\s*((?:19|20)\d{2}))?(?:\s*[,;]?\s*(?:dated|date|dt\.?)\s*[:;]?\s*(?:[A-Za-z]+\s+\d{1,2}(?:st|nd|rd|th)?,?\s*(?:19|20)\d{2}|\d{1,2}(?:st|nd|rd|th)?\s+[A-Za-z]+,?\s*(?:19|20)\d{2}|\d{1,2}[./-]\d{1,2}[./-](?:19|20)\d{2}|(?:19|20)\d{2}-\d{1,2}-\d{1,2}))?/gi;

  const matches = [...subjectPart.matchAll(mentionRe)];
  if (matches.length === 0) return [];

  const relation = detectRelationFromTitle(subjectPart);
  const refs: Reference[] = [];
  const seen = new Set<string>();

  for (const m of matches) {
    const raw = m[0].trim();
    const parsed = parseCitationText(raw, departments);
    if (!parsed.number || !parsed.family) continue;
    const isSelf =
      parsed.family === selfKey.family &&
      parsed.type === selfKey.type &&
      parsed.number === selfKey.number &&
      (parsed.year === null || parsed.year === selfKey.year);
    if (isSelf) continue;

    const dedupeKey = `${parsed.family}:${parsed.issuer}:${parsed.type}:${parsed.number}:${parsed.year ?? 'any'}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    refs.push({
      raw_text: raw,
      raw_text_en: raw,
      relation,
      target: {
        family: parsed.family,
        issuer: parsed.issuer !== 'UNKNOWN' ? parsed.issuer : parsed.family,
        type: parsed.type,
        number: parsed.number,
        year: parsed.year,
        date: parsed.date,
      },
      context_en: subjectPart,
      resolved_slug: null,
    });
  }

  return refs;
}

function splitTitleHeadAndSubject(title: string): { head: string; subject: string } {
  const colonIdx = title.indexOf(':');
  if (colonIdx !== -1) {
    return { head: title.slice(0, colonIdx).trim(), subject: title.slice(colonIdx + 1).trim() };
  }
  const dashMatch = title.match(/\s+[-–—]\s+/);
  if (dashMatch && dashMatch.index !== undefined) {
    return {
      head: title.slice(0, dashMatch.index).trim(),
      subject: title.slice(dashMatch.index + dashMatch[0].length).trim(),
    };
  }
  const wideDash = title.match(/[–—]/);
  if (wideDash && wideDash.index !== undefined) {
    return {
      head: title.slice(0, wideDash.index).trim(),
      subject: title.slice(wideDash.index + 1).trim(),
    };
  }
  return { head: title.trim(), subject: '' };
}

const KNOWN_ISSUER_KEYS = new Set(Object.keys(FOLDER_TO_FAMILY));

function extractIssuerTypeNumberFromFilename(url: string | null | undefined): {
  issuer: string | null;
  type: CircularType | null;
  number: number | null;
} {
  if (!url) return { issuer: null, type: null, number: null };
  const base = basenameFromUrl(url, '').replace(/\.(?:pdf|html?)$/i, '').toLowerCase();
  // Strip leading date prefix like feb262026, oct2305, etc.
  const rest = base.replace(/^(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\d{2}(?:(?:19|20)\d{2}|\d{2})/i, '');
  const m = rest.match(/^([a-z]+(?:-[1-4])?)(\d{1,5})[a-z_]*$/i);
  if (m) {
    let rawIssuer = m[1].toUpperCase();
    let isLetter = false;
    // Detect circular-letter 'l' suffix only when the prefix without 'l' is a known BB issuer/folder
    if (rawIssuer.endsWith('L') && rawIssuer.length > 2) {
      const stem = rawIssuer.slice(0, -1).toLowerCase();
      if (KNOWN_ISSUER_KEYS.has(stem) && !KNOWN_ISSUER_KEYS.has(rawIssuer.toLowerCase())) {
        rawIssuer = rawIssuer.slice(0, -1);
        isLetter = true;
      }
    }
    const n = Number(m[2]);
    return {
      issuer: rawIssuer,
      type: isLetter ? 'circular-letter' : 'circular',
      number: Number.isInteger(n) && n > 0 ? n : null,
    };
  }
  const numOnly = base.match(/(\d{1,5})[a-z_]*$/i);
  const num = numOnly ? Number(numOnly[1]) : null;
  return {
    issuer: null,
    type: null,
    number: num && Number.isInteger(num) && num > 0 ? num : null,
  };
}

function parseIssuerAndTypeFromTitle(
  title: string,
  fallbackFolder: string | null,
  departments: DepartmentDef[],
  primaryUrl?: string | null
): { family: string; issuer: string; type: CircularType; number: number | null; yearInTitle: number | null } {
  const { head, subject } = splitTitleHeadAndSubject(title);
  const isCancellationHeader = COLONLESS_REF_RE.test(title.trim()) && title.indexOf(':') === -1;
  const fromFile = extractIssuerTypeNumberFromFilename(primaryUrl);

  // Determine circular type ONLY from head (never accidentally promote circular-letter to master-circular)
  let type: CircularType = normalizeType(head);
  if (type === 'circular' && (/^\s*Master\s+Circular[:\s]/i.test(subject) || /\bMaster\b/i.test(head))) {
    type = 'master-circular';
  }
  if (isCancellationHeader && fromFile.type) {
    type = fromFile.type;
  }

  // Explicit regex for issuer prefix at start of title (supports intra-word hyphens like BRPD-1/2/3, FEPD-1/2, PSD-1/2, ACD-1/2)
  const prefixMatch = isCancellationHeader
    ? null
    : head.match(
        /^\s*(F\.?E\.?P\.?D\.?(?:\s*-\s*[12])?|F\.?E\.?I\.?D\.?|F\.?E\.?O\.?D\.?(?:\s*-\s*1)?|F\.?E\.?|B\.?R\.?P\.?D\.?(?:\s*-\s*[123])?|B\.?C\.?D\.?|D\.?B\.?O\.?D\.?|D\.?O\.?S\.?|D\.?F\.?I\.?M\.?|F\.?C\.?R\.?P\.?D\.?|S\.?M\.?E\.?S\.?P\.?D\.?|S\.?M\.?E\.?D\.?P\.?(?:\s*-\s*2)?|S\.?M\.?E\.?|A\.?C\.?S\.?P\.?D\.?|A\.?C\.?F\.?I\.?D\.?|A\.?C\.?P\.?D\.?|A\.?C\.?D\.?(?:\s*-\s*[12])?|I\.?C\.?D\.?|M\.?P\.?D\.?|P\.?S\.?S\.?D\.?|P\.?S\.?D\.?(?:\s*-\s*[12])?|B\.?F\.?I\.?U\.?|A\.?M\.?L\.?D\.?|A\.?M\.?L\.?|D\.?M\.?D\.?|S\.?F\.?D\.?|G\.?B\.?C\.?S\.?R\.?D\.?|G\.?B\.?C\.?R\.?D\.?|G\.?B\.?S\.?R\.?D\.?|F\.?I\.?N\.?I\.?N\.?C\.?L\.?D\.?|F\.?I\.?D\.?|D\.?C\.?M\.?P\.?S\.?|D\.?C\.?M\.?|F\.?S\.?D\.?|C\.?I\.?B\.?|I\.?C\.?T\.?D\.?|I\.?S\.?D\.?D\.?|T\.?R\.?D\.?S\.?|D\.?B\.?I\.?(?:\s*-\s*[1-4])?|F\.?R\.?T\.?M\.?D\.?|S\.?D\.?A\.?D\.?|S\.?T\.?D\.?|I\.?B\.?R\.?P\.?D\.?|F\.?D\.?I\.?P\.?P\.?|S\.?P\.?C\.?D\.?|S\.?P\.?A\.?|F\.?S\.?S\.?S\.?P\.?D\.?|I\.?P\.?F\.?F\.?(?:\s*II)?|B\.?R\.?R\.?U\.?|B\.?R\.?D\.?|S\.?C\.?D\.?|E\.?E\.?F\.?|D\.?I\.?D\.?|C\.?G\.?D\.?|F\.?I\.?C\.?S\.?D\.?|I\.?S\.?M\.?D\.?|I\.?S\.?M\.?C\.?|S\.?D\.?|A\.?B\.?D\.?|D\.?F\.?E\.?I\.?|C\.?M\.?A\.?D\.?|D\.?C\.?P\.?|L\.?A\.?W\.?|G\.?O\.?)(?=\s|\.|,|circular|master|letter|notice|order|no|$)/i
      );

  let family: string | null = null;
  let issuer: string | null = null;
  const folder = fallbackFolder?.toLowerCase() ?? null;

  if (prefixMatch) {
    const rawIssuer = prefixMatch[1].replace(/\s+/g, '').replace(/\./g, '').toUpperCase();

    // Folder-aware routing for historical colliding prefixes
    if (rawIssuer === 'FID' && folder === 'fid') {
      family = 'DFIM';
      issuer = 'FID';
    } else if (rawIssuer === 'SD' && folder === 'scd') {
      family = 'SCD';
      issuer = 'SCD';
    } else {
      const norm = normalizeDepartment(rawIssuer, departments);
      if (norm) {
        family = norm.family;
        issuer = rawIssuer;
      } else if (FOLDER_TO_FAMILY[rawIssuer.toLowerCase()]) {
        family = FOLDER_TO_FAMILY[rawIssuer.toLowerCase()].family;
        issuer = rawIssuer;
      }
    }
  }

  if (!family && isCancellationHeader && fromFile.issuer) {
    const normFile = normalizeDepartment(fromFile.issuer, departments);
    if (normFile) {
      family = normFile.family;
      issuer = fromFile.issuer;
    }
  }

  if (!family && folder && FOLDER_TO_FAMILY[folder]) {
    family = FOLDER_TO_FAMILY[folder].family;
    issuer = FOLDER_TO_FAMILY[folder].issuer;
  }

  if (!family) {
    const parsed = parseCitationText(head, departments);
    if (parsed.family) {
      family = parsed.family;
      issuer = parsed.issuer !== 'UNKNOWN' ? parsed.issuer : parsed.family;
    }
  }

  if (!family) {
    family = 'SPCD';
    issuer = folder ? folder.toUpperCase() : 'BB';
  }
  if (!issuer) issuer = family;

  // Number extraction (use filename for cancellation headers so referenced circular number is not mistaken as self)
  let number: number | null = null;
  let yearInTitle: number | null = null;
  if (isCancellationHeader && fromFile.number) {
    number = fromFile.number;
  } else {
    // Handle year-first formats like "DCM Circular No. 2012/04" or "FEPD Circular Letter No. 2022-4706"
    const yearFirstMatch = head.match(
      /(?:No\.?|Number|#)\s*[:\-–—.]?\s*((?:19|20)\d{2})\s*[\/\-]\s*(\d{1,5})(?!\d)/i
    );
    if (yearFirstMatch) {
      const y = Number(yearFirstMatch[1]);
      const n = Number(yearFirstMatch[2]);
      if (Number.isInteger(y) && y >= 1971 && y <= 2100) yearInTitle = y;
      if (Number.isInteger(n) && n > 0) number = n;
    } else {
      const numMatch =
        head.match(/(?:No\.?|Number|#)\s*[:\-–—.]?\s*(\d{1,5})(?:\s*\/\s*((?:19|20)\d{2}))?/i) ??
        head.match(/(?:Circular\s+Letter|Master\s+Circular|Circular|Notice|Order)\s*(?:No\.?|Number|#)?\s*[:\-–—.]?\s*(\d{1,5})(?:\s*\/\s*((?:19|20)\d{2}))?/i);
      if (numMatch) {
        const n = Number(numMatch[1]);
        if (Number.isInteger(n) && n > 0) number = n;
        if (numMatch[2]) yearInTitle = Number(numMatch[2]);
      }
    }
  }

  return { family, issuer, type, number, yearInTitle };
}

function extractNumberFromFilename(url: string | null | undefined): number | null {
  return extractIssuerTypeNumberFromFilename(url).number;
}

function cleanTitle(raw: string): string {
  return decodeHtmlEntities(raw)
    .replace(/\s+/g, ' ')
    .replace(/\s*:\s*/g, ': ')
    .replace(/:\s*$/, '')
    .trim();
}

function buildPortalBodyMarkdown(args: {
  label: string;
  title: string;
  dateIssued: string;
  family: string;
  englishPdf: string | null;
  banglaPdf: string | null;
  portalPage: string;
  slug: string;
  sourceLabel: string;
}): string {
  const lines = [
    `**${args.label}** (issued ${args.dateIssued}, department family \`${args.family}\`).`,
    '',
    `**Official subject:** ${args.title}`,
    '',
    '**Direct official PDF source(s):**',
  ];
  if (args.englishPdf) lines.push(`- English PDF: ${args.englishPdf}`);
  if (args.banglaPdf) lines.push(`- Bangla PDF: ${args.banglaPdf}`);
  lines.push(`- Official portal: ${args.portalPage}`);
  lines.push(
    '',
    `Indexed from ${args.sourceLabel}. Full text extraction and literal Bangla-to-English translation are generated once the authentic PDF is downloaded and attached locally via \`npm.cmd run attach:pdf -- ${args.slug} "path/to/official.pdf"\`.`
  );
  return lines.join('\n');
}

function loadIndividualCircularFiles(paths: PipelinePaths): Map<string, { file: string; circular: Circular }> {
  const map = new Map<string, { file: string; circular: Circular }>();
  if (!fs.existsSync(paths.circularsDir)) return map;
  for (const file of fs.readdirSync(paths.circularsDir).filter((f) => f.endsWith('.json')).sort()) {
    const full = path.join(paths.circularsDir, file);
    try {
      const c = CircularSchema.parse(JSON.parse(fs.readFileSync(full, 'utf-8')));
      map.set(c.slug, { file: full, circular: c });
    } catch {
      // skip invalid file
    }
  }
  return map;
}

function keyTuple(c: { key: { family: string; issuer?: string; type: string; number: number; year: number } }): string {
  return canonicalCircularKey(c.key);
}

export const MIT_CATALOG_NOTICE = `# Official Circular Catalog Sources & Attribution

## 1. Live Official Bangladesh Bank Portal (2000-2026)
- **Source:** Bangladesh Bank (\`https://www.bb.org.bd/en/index.php/mediaroom/circular\`)
- **Access:** Single polite GET request respecting WAF/anti-bot boundaries (never bypassing any challenge). Graceful \`blocked\` fallback preserves the existing catalog untouched.
- **Contents:** All listed official Bangladesh Bank circulars and circular letters (2000 to latest issue date), including legacy \`.html\` circulars and direct English/Bangla PDF links.
- **Vaulting:** Flagship official PDFs are vaulted byte-for-byte with SHA-256 verification and polite spacing; other entries link directly to their official \`bb.org.bd\` PDF or HTML source.

## 2. Historical Seed Fallback: MIT Bangladesh Bank Catalog (2000-2025)
- **Source:** \`NayemHasanLoLMan/Download-and-Read-Scripts\` (\`bb_circulars.json\`)
- **License:** MIT License
- **Copyright:** Copyright (c) 2025 Hasan Mahmood
- **Contents:** Historical baseline metadata entries (2000 to 2025-11-19) retained only as an offline seed fallback when live \`bb.org.bd\` access is unavailable.

\`\`\`text
MIT License

Copyright (c) 2025 Hasan Mahmood

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
\`\`\`

## 3. Live Official BFIU Portal (2002-2026)
- **Source:** Bangladesh Financial Intelligence Unit (\`https://www.bfiu.org.bd/\`)
- **Pages:** \`/index.php/legislation/circular\` and \`/index.php/legislation/circularLetter\`
- **Access:** Publicly open (\`robots.txt\`: \`Disallow:\` empty, HTTP 200 direct PDF access).
- **Vaulting:** Compact official PDFs (up to 1.5 MB each, 20 MB vault budget) are stored byte-for-byte with SHA-256 verification. Larger official PDFs link directly to \`bfiu.org.bd\`.
`;

export function importMitBbCatalog(
  paths: PipelinePaths,
  rawItems: MitCatalogRawItem[],
  options: { now?: Date } = {}
): CatalogImportResult {
  const now = options.now ?? new Date();
  const departments = loadDepartments(paths);
  const taxonomy = loadTaxonomy(paths);
  const catalogDir = getCatalogDir(paths);
  fs.mkdirSync(catalogDir, { recursive: true });

  const individualBySlug = loadIndividualCircularFiles(paths);
  const individualByKey = new Map<string, { file: string; circular: Circular }>();
  for (const item of individualBySlug.values()) {
    individualByKey.set(keyTuple(item.circular), item);
  }

  // Also check existing BFIU catalog so BB catalog never duplicates live BFIU records
  const bfiuCatalog = readJsonFile<Circular[]>(getBfiuCatalogPath(paths), []);
  const bfiuKeys = new Set(bfiuCatalog.map(keyTuple));
  const bfiuSlugs = new Set(bfiuCatalog.map((c) => c.slug));

  const usedSlugs = new Set<string>([...individualBySlug.keys(), ...bfiuSlugs]);
  const usedKeys = new Set<string>([...individualByKey.keys(), ...bfiuKeys]);
  const fallbackSerials = new Map<string, number>();

  const imported: Circular[] = [];
  let enrichedExisting = 0;
  let skippedInvalid = 0;
  const enrichedSlugs = new Set<string>();

  for (const raw of rawItems) {
    const englishPdf = safeUrl(raw.english_pdf);
    const banglaPdf = safeUrl(raw.bangla_pdf);
    const title = cleanTitle(raw.title || '');
    if (!title || (!englishPdf && !banglaPdf)) {
      skippedInvalid++;
      continue;
    }

    const primaryUrl = englishPdf ?? banglaPdf!;
    const folder = extractFolderFromUrl(primaryUrl);
    const parsedDate = parseDdMmYy(raw.date);
    const urlDate = !parsedDate.iso ? parseDateFromPdfUrl(primaryUrl) : { iso: null, year: null };
    const { family, issuer, type, number: parsedNum, yearInTitle } = parseIssuerAndTypeFromTitle(
      title,
      folder,
      departments,
      primaryUrl
    );

    const year = parsedDate.year ?? urlDate.year ?? yearInTitle;
    if (!year || year < 1971 || year > 2100) {
      skippedInvalid++;
      continue;
    }
    const dateIssued = parsedDate.iso ?? urlDate.iso ?? `${year}-01-01`;

    let number = parsedNum ?? extractNumberFromFilename(primaryUrl);
    if (!number || number <= 0) {
      const serKey = `${family}:${type}:${year}`;
      const next = (fallbackSerials.get(serKey) ?? 900) + 1;
      fallbackSerials.set(serKey, next);
      number = next;
    }

    const candidateKey = canonicalCircularKey({ family, issuer, type, number, year });

    // Match against existing rich individual circular -> enrich its official_pdf_urls, do not duplicate
    const altType = type === 'master-circular' ? 'circular' : type === 'circular' ? 'master-circular' : null;
    const existingInd =
      individualByKey.get(candidateKey) ??
      (altType ? individualByKey.get(canonicalCircularKey({ family, issuer, type: altType, number, year })) : undefined);
    if (existingInd) {
      if (!enrichedSlugs.has(existingInd.circular.slug)) {
        const prevUrls = existingInd.circular.source.official_pdf_urls ?? {};
        const updated: Circular = {
          ...existingInd.circular,
          source: {
            ...existingInd.circular.source,
            official_pdf_urls: {
              english: prevUrls.english ?? englishPdf,
              bangla: prevUrls.bangla ?? banglaPdf,
              portal_page: prevUrls.portal_page ?? BB_PORTAL_URL,
            },
            provenance_tier:
              existingInd.circular.source.provenance_tier ??
              (existingInd.circular.pipeline.model === 'sample-fixture'
                ? 'bilingual-specimen'
                : 'official-pdf-vaulted'),
            catalog_source:
              existingInd.circular.source.catalog_source ??
              'Bangladesh Bank Official Circular Catalog (MIT: NayemHasanLoLMan/Download-and-Read-Scripts)',
          },
        };
        writeJsonFile(existingInd.file, updated);
        existingInd.circular = updated;
        enrichedSlugs.add(updated.slug);
        enrichedExisting++;
      }
      continue;
    }

    // Skip if already present in live BFIU catalog
    if (bfiuKeys.has(candidateKey)) {
      continue;
    }

    // Ensure unique slug across the entire corpus
    let slug = buildSlug(issuer, type, number, year);
    if (usedSlugs.has(slug)) {
      const dateSuffix = dateIssued.replace(/-/g, '');
      slug = `${slug}-${dateSuffix}`;
    }
    let seq = 2;
    while (usedSlugs.has(slug)) {
      slug = `${buildSlug(issuer, type, number, year)}-${seq++}`;
    }
    usedSlugs.add(slug);
    usedKeys.add(candidateKey);

    const originalLanguage = englishPdf && banglaPdf ? 'mixed' : englishPdf ? 'en' : 'bn';
    const label = formatCircularLabel(issuer, type, number, year);
    const topics = classifyCircularTopics(title, family, taxonomy);
    const refs = extractTitleReferences(title, { family, issuer, type, number, year }, departments);
    const body = buildPortalBodyMarkdown({
      label,
      title,
      dateIssued,
      family,
      englishPdf,
      banglaPdf,
      portalPage: BB_PORTAL_URL,
      slug,
      sourceLabel: 'the MIT-licensed Bangladesh Bank Official Circular Catalog (2000 to 2025)',
    });

    const circular = CircularSchema.parse({
      slug,
      key: { family, issuer, type, number, year },
      memo_no: null,
      title_en: title,
      title_bn: null,
      date_issued: dateIssued,
      date_effective: null,
      original_language: originalLanguage,
      addressees: ['Scheduled Banks and Financial Institutions in Bangladesh'],
      signatory: null,
      body_en: body,
      body_original: body,
      summary_en: `Official ${label} issued on ${dateIssued} by ${family}. ${title}. Direct official PDF link(s) provided from bb.org.bd.`,
      key_points_en: [
        `Official portal links: ${[englishPdf ? 'English PDF' : null, banglaPdf ? 'Bangla PDF' : null].filter(Boolean).join(' and ')}.`,
        `Department family: ${family} (issuer ${issuer}).`,
      ],
      annexures: [],
      topics,
      tags: [
        family.toLowerCase(),
        type,
        String(year),
        'official-catalog',
        ...(englishPdf ? ['english-pdf'] : []),
        ...(banglaPdf ? ['bangla-pdf'] : []),
      ],
      applies_to: ['Scheduled banks', 'Financial institutions'],
      references: refs,
      status: 'active',
      source: {
        sha256: '',
        pdf_path: '',
        original_filename: basenameFromUrl(primaryUrl, `${slug}.pdf`),
        pages: 0,
        official_pdf_urls: {
          english: englishPdf,
          bangla: banglaPdf,
          portal_page: BB_PORTAL_URL,
        },
        provenance_tier: 'official-portal-linked',
        catalog_source:
          'Bangladesh Bank Official Circular Catalog (MIT: NayemHasanLoLMan/Download-and-Read-Scripts)',
      },
      pipeline: {
        model: 'official-bb-catalog',
        prompt_version: 'catalog-v1',
        extracted_at: now.toISOString(),
        qa_warnings: [],
        human_reviewed: false,
      },
    });

    imported.push(circular);
  }

  imported.sort(
    (a, b) =>
      b.date_issued.localeCompare(a.date_issued) ||
      b.key.year - a.key.year ||
      b.key.number - a.key.number ||
      a.slug.localeCompare(b.slug)
  );

  const catalogPath = getBbCatalogPath(paths);
  const noticePath = path.join(catalogDir, 'NOTICE.md');
  writeJsonFile(catalogPath, imported);
  fs.writeFileSync(noticePath, MIT_CATALOG_NOTICE, 'utf-8');

  return {
    totalRaw: rawItems.length,
    importedCount: imported.length,
    enrichedExisting,
    skippedInvalid,
    catalogPath,
    noticePath,
  };
}

export interface ParsedBbRow {
  date: string;
  title: string;
  englishPdf: string | null;
  banglaPdf: string | null;
}

interface ParsedBfiuRow {
  date: string;
  title: string;
  englishPdf: string | null;
  banglaPdf: string | null;
  defaultType: CircularType;
  portalPage: string;
}

function stripTags(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function extractDocumentLink(cellHtml: string, baseUrl: string, allowHtml: boolean): string | null {
  const re = allowHtml
    ? /href=["']([^"']+\.(?:pdf|html?))["']/i
    : /href=["']([^"']+\.pdf)["']/i;
  const m = cellHtml.match(re);
  if (!m) return null;
  return normalizeBbUrl(m[1], baseUrl);
}

function extractPdfLink(cellHtml: string): string | null {
  return extractDocumentLink(cellHtml, BFIU_BASE_URL, false);
}

export function parseBbListingHtml(html: string): { rows: ParsedBbRow[]; duplicateUrlCount: number } {
  const tbody = html.match(/<tbody[^>]*>([\s\S]*?)<\/tbody>/i)?.[1] ?? html;
  const rowMatches = [...tbody.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)];
  const byPrimaryUrl = new Map<string, ParsedBbRow>();
  let duplicateUrlCount = 0;

  for (const rm of rowMatches) {
    const cells = [...rm[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((m) => m[1]);
    if (cells.length < 4) continue;
    const date = stripTags(cells[0]);
    const title = cleanTitle(stripTags(cells[1]));
    const englishPdf = extractDocumentLink(cells[2], BB_PORTAL_URL, true);
    const banglaPdf = extractDocumentLink(cells[3], BB_PORTAL_URL, true);
    if (!title || (!englishPdf && !banglaPdf)) continue;

    const primaryUrl = englishPdf ?? banglaPdf!;
    const existing = byPrimaryUrl.get(primaryUrl);
    if (existing) {
      duplicateUrlCount++;
      // Prefer richer (longer) title and merge alternate language URL if present
      if (title.length > existing.title.length) {
        existing.title = title;
      }
      if (!existing.englishPdf && englishPdf) existing.englishPdf = englishPdf;
      if (!existing.banglaPdf && banglaPdf) existing.banglaPdf = banglaPdf;
      continue;
    }

    byPrimaryUrl.set(primaryUrl, { date, title, englishPdf, banglaPdf });
  }

  return { rows: [...byPrimaryUrl.values()], duplicateUrlCount };
}

export interface BbSyncOptions {
  fetchImpl?: typeof fetch;
  htmlFile?: string | null;
  vaultPdfs?: boolean;
  vaultUrls?: string[];
  politeDelayMs?: number;
  maxPdfBytes?: number;
  now?: Date;
}

function sleep(ms: number): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function syncLiveBbPortal(
  paths: PipelinePaths,
  options: BbSyncOptions = {}
): Promise<BbSyncResult> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const vaultPdfs = options.vaultPdfs !== false;
  const vaultUrlSet = new Set(
    (options.vaultUrls ?? BB_FLAGSHIP_PDF_URLS).map((u) => normalizeBbUrl(u) ?? u)
  );
  const politeDelayMs = options.politeDelayMs ?? DEFAULT_POLITE_DELAY_MS;
  const maxPdfBytes = options.maxPdfBytes ?? MAX_BB_FLAGSHIP_PDF_BYTES;
  const now = options.now ?? new Date();
  const catalogDir = getCatalogDir(paths);
  const catalogPath = getBbCatalogPath(paths);
  const noticePath = path.join(catalogDir, 'NOTICE.md');
  const departments = loadDepartments(paths);
  const taxonomy = loadTaxonomy(paths);
  fs.mkdirSync(catalogDir, { recursive: true });

  const headers = { 'User-Agent': CATALOG_USER_AGENT };
  let html = '';

  if (options.htmlFile) {
    try {
      html = fs.readFileSync(path.resolve(options.htmlFile), 'utf-8');
    } catch (err) {
      return {
        status: 'error',
        reason: `Failed to read --bb-html file (${options.htmlFile}): ${err instanceof Error ? err.message : String(err)}`,
        totalListed: 0,
        addedCount: 0,
        updatedCount: 0,
        enrichedExisting: 0,
        skippedDuplicateUrls: 0,
        dedupedFromBfiu: 0,
        skippedInvalid: 0,
        pdfsVaulted: 0,
        vaultedBytes: 0,
        latestDateIssued: null,
        catalogPath,
        noticePath,
      };
    }
  } else {
    try {
      // Do NOT check bb.org.bd/robots.txt (BB returns F5 rejection there); fetch singular listing once politely.
      const res = await fetchImpl(BB_PORTAL_URL, { headers });
      html = await res.text();
      if (res.status === 403 || res.status === 429 || WAF_PATTERN.test(html)) {
        return {
          status: 'blocked',
          reason: `BB portal blocked listing fetch (${BB_PORTAL_URL}, HTTP ${res.status}). Existing catalog preserved.`,
          totalListed: 0,
          addedCount: 0,
          updatedCount: 0,
          enrichedExisting: 0,
          skippedDuplicateUrls: 0,
          dedupedFromBfiu: 0,
          skippedInvalid: 0,
          pdfsVaulted: 0,
          vaultedBytes: 0,
          latestDateIssued: null,
          catalogPath,
          noticePath,
        };
      }
      if (!res.ok) {
        return {
          status: 'error',
          reason: `BB portal returned HTTP ${res.status} for ${BB_PORTAL_URL}. Existing catalog preserved.`,
          totalListed: 0,
          addedCount: 0,
          updatedCount: 0,
          enrichedExisting: 0,
          skippedDuplicateUrls: 0,
          dedupedFromBfiu: 0,
          skippedInvalid: 0,
          pdfsVaulted: 0,
          vaultedBytes: 0,
          latestDateIssued: null,
          catalogPath,
          noticePath,
        };
      }
    } catch (err) {
      return {
        status: 'error',
        reason: `BB portal fetch error: ${err instanceof Error ? err.message : String(err)}. Existing catalog preserved.`,
        totalListed: 0,
        addedCount: 0,
        updatedCount: 0,
        enrichedExisting: 0,
        skippedDuplicateUrls: 0,
        dedupedFromBfiu: 0,
        skippedInvalid: 0,
        pdfsVaulted: 0,
        vaultedBytes: 0,
        latestDateIssued: null,
        catalogPath,
        noticePath,
      };
    }
  }

  if (WAF_PATTERN.test(html)) {
    return {
      status: 'blocked',
      reason: 'BB portal HTML contained WAF/anti-bot challenge. Existing catalog preserved.',
      totalListed: 0,
      addedCount: 0,
      updatedCount: 0,
      enrichedExisting: 0,
      skippedDuplicateUrls: 0,
      dedupedFromBfiu: 0,
      skippedInvalid: 0,
      pdfsVaulted: 0,
      vaultedBytes: 0,
      latestDateIssued: null,
      catalogPath,
      noticePath,
    };
  }

  const parsedListing = parseBbListingHtml(html);
  const existingCatalog = readJsonFile<Circular[]>(catalogPath, []);
  const existingByPrimaryUrl = new Map<string, Circular>();
  const existingByKey = new Map<string, Circular>();
  for (const prev of existingCatalog) {
    const prevPrimary = prev.source.official_pdf_urls?.english ?? prev.source.official_pdf_urls?.bangla;
    if (prevPrimary) existingByPrimaryUrl.set(normalizeBbUrl(prevPrimary) ?? prevPrimary, prev);
    existingByKey.set(keyTuple(prev), prev);
  }

  const individualBySlug = loadIndividualCircularFiles(paths);
  const individualByKey = new Map<string, { file: string; circular: Circular }>();
  for (const item of individualBySlug.values()) {
    individualByKey.set(keyTuple(item.circular), item);
  }

  const bfiuCatalog = readJsonFile<Circular[]>(getBfiuCatalogPath(paths), []);
  const bfiuKeys = new Set(bfiuCatalog.map(keyTuple));
  const bfiuSlugs = new Set(bfiuCatalog.map((c) => c.slug));
  const bfiuBasenames = new Set<string>();
  for (const c of bfiuCatalog) {
    const enBase = normalizedBasename(c.source.official_pdf_urls?.english);
    const bnBase = normalizedBasename(c.source.official_pdf_urls?.bangla);
    const origBase = c.source.original_filename ? c.source.original_filename.toLowerCase().trim() : null;
    if (enBase) bfiuBasenames.add(enBase);
    if (bnBase) bfiuBasenames.add(bnBase);
    if (origBase) bfiuBasenames.add(origBase);
  }

  const manifest = readJsonFile<Record<string, ManifestEntry>>(paths.manifestPath, {});
  const vaultPdfsDir = path.join(paths.root, 'storage', 'vault', 'pdfs');
  fs.mkdirSync(paths.publicPdfsDir, { recursive: true });
  fs.mkdirSync(vaultPdfsDir, { recursive: true });

  let pdfsVaulted = 0;
  let vaultedBytes = 0;
  let didRemotePdfFetch = false;

  const tryVaultFlagshipPdf = async (
    pdfUrl: string,
    slug: string,
    existingCircular?: Circular
  ): Promise<{ sha256: string; pdfPath: string; pages: number; filename: string } | null> => {
    const prevSha = existingCircular?.source.sha256;
    if (prevSha) {
      const pubFile = path.join(paths.publicPdfsDir, `${prevSha}.pdf`);
      if (fs.existsSync(pubFile)) {
        const vaultFile = path.join(vaultPdfsDir, `${prevSha}.pdf`);
        if (!fs.existsSync(vaultFile)) fs.copyFileSync(pubFile, vaultFile);
        const buf = fs.readFileSync(pubFile);
        vaultedBytes += buf.byteLength;
        const pages = existingCircular.source.pages || (await countPdfPages(buf).catch(() => 1));
        return {
          sha256: prevSha,
          pdfPath: `/pdfs/${prevSha}.pdf`,
          pages,
          filename: basenameFromUrl(pdfUrl, `${slug}.pdf`),
        };
      }
    }

    if (!vaultPdfs || !vaultUrlSet.has(pdfUrl) || !/\.pdf$/i.test(new URL(pdfUrl).pathname)) {
      return null;
    }

    if (didRemotePdfFetch && politeDelayMs > 0) {
      await sleep(politeDelayMs);
    }
    didRemotePdfFetch = true;

    try {
      const res = await fetchImpl(pdfUrl, { headers });
      if (!res.ok) return null;
      const contentLen = Number(res.headers.get('content-length') || '0');
      if (contentLen > maxPdfBytes) return null;
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.byteLength === 0 || buf.byteLength > maxPdfBytes) return null;
      if (!buf.subarray(0, 5).toString('ascii').startsWith('%PDF-')) return null;

      const sha256 = sha256Buffer(buf);
      const pubFile = path.join(paths.publicPdfsDir, `${sha256}.pdf`);
      const vaultFile = path.join(vaultPdfsDir, `${sha256}.pdf`);
      if (!fs.existsSync(pubFile)) fs.writeFileSync(pubFile, buf);
      if (!fs.existsSync(vaultFile)) fs.copyFileSync(pubFile, vaultFile);
      vaultedBytes += buf.byteLength;

      const pages = await countPdfPages(buf).catch(() => 1);
      const filename = basenameFromUrl(pdfUrl, `${slug}.pdf`);
      manifest[sha256] = {
        sha256,
        slug,
        original_filename: filename,
        pdf_path: `/pdfs/${sha256}.pdf`,
        pages,
        processed_at: now.toISOString(),
        model: 'official-bb-portal',
      };
      pdfsVaulted++;
      return { sha256, pdfPath: `/pdfs/${sha256}.pdf`, pages, filename };
    } catch {
      return null;
    }
  };

  const usedSlugs = new Set<string>([...individualBySlug.keys(), ...bfiuSlugs]);
  const fallbackSerials = new Map<string, number>();
  const enrichedSlugs = new Set<string>();
  const nextCatalog: Circular[] = [];
  let addedCount = 0;
  let updatedCount = 0;
  let enrichedExisting = 0;
  let dedupedFromBfiu = 0;
  let skippedInvalid = 0;

  for (const row of parsedListing.rows) {
    const englishPdf = safeUrl(row.englishPdf);
    const banglaPdf = safeUrl(row.banglaPdf);
    const title = cleanTitle(row.title || '');
    if (!title || (!englishPdf && !banglaPdf)) {
      skippedInvalid++;
      continue;
    }

    const primaryUrl = englishPdf ?? banglaPdf!;
    const folder = extractFolderFromUrl(primaryUrl);
    const parsedDate = parseDdMmYy(row.date);
    const urlDate = !parsedDate.iso ? parseDateFromPdfUrl(primaryUrl) : { iso: null, year: null };
    const { family, issuer, type, number: parsedNum, yearInTitle } = parseIssuerAndTypeFromTitle(
      title,
      folder,
      departments,
      primaryUrl
    );

    const year = parsedDate.year ?? urlDate.year ?? yearInTitle;
    if (!year || year < 1971 || year > 2100) {
      skippedInvalid++;
      continue;
    }
    const dateIssued = parsedDate.iso ?? urlDate.iso ?? `${year}-01-01`;

    let number = parsedNum ?? extractNumberFromFilename(primaryUrl);
    if (!number || number <= 0) {
      const serKey = `${family}:${type}:${year}`;
      const next = (fallbackSerials.get(serKey) ?? 900) + 1;
      fallbackSerials.set(serKey, next);
      number = next;
    }

    const candidateKey = canonicalCircularKey({ family, issuer, type, number, year });
    const altType = type === 'master-circular' ? 'circular' : type === 'circular' ? 'master-circular' : null;
    const altKey = altType ? canonicalCircularKey({ family, issuer, type: altType, number, year }) : null;

    // Enrich matching individual rich record without duplicating
    const existingInd = individualByKey.get(candidateKey) ?? (altKey ? individualByKey.get(altKey) : undefined);
    if (existingInd) {
      if (!enrichedSlugs.has(existingInd.circular.slug)) {
        const prevUrls = existingInd.circular.source.official_pdf_urls ?? {};
        const updated: Circular = {
          ...existingInd.circular,
          source: {
            ...existingInd.circular.source,
            official_pdf_urls: {
              english: prevUrls.english ?? englishPdf,
              bangla: prevUrls.bangla ?? banglaPdf,
              portal_page: prevUrls.portal_page ?? BB_PORTAL_URL,
            },
            provenance_tier:
              existingInd.circular.source.provenance_tier ??
              (existingInd.circular.pipeline.model === 'sample-fixture'
                ? 'bilingual-specimen'
                : 'official-pdf-vaulted'),
          },
        };
        writeJsonFile(existingInd.file, updated);
        existingInd.circular = updated;
        enrichedSlugs.add(updated.slug);
        enrichedExisting++;
      }
      continue;
    }

    // Deduplicate vs authoritative live BFIU catalog by BOTH canonical key AND PDF basename
    const enBase = normalizedBasename(englishPdf);
    const bnBase = normalizedBasename(banglaPdf);
    const matchesBfiu =
      bfiuKeys.has(candidateKey) ||
      (altKey !== null && bfiuKeys.has(altKey)) ||
      (enBase !== null && bfiuBasenames.has(enBase)) ||
      (bnBase !== null && bfiuBasenames.has(bnBase));
    if (matchesBfiu) {
      dedupedFromBfiu++;
      continue;
    }

    const prev = existingByPrimaryUrl.get(primaryUrl) ?? existingByKey.get(candidateKey);
    const prevKeyMatches =
      prev !== undefined &&
      prev.key.family === family &&
      prev.key.type === type &&
      prev.key.number === number &&
      prev.key.year === year &&
      formatIssuerSlug(prev.key.issuer) === formatIssuerSlug(issuer);
    const baseSlug = buildSlug(issuer, type, number, year);
    const prevSlugMatches =
      prev !== undefined && (prev.slug === baseSlug || prev.slug.startsWith(`${baseSlug}-`));
    let slug = prevKeyMatches && prevSlugMatches ? prev.slug : baseSlug;
    if (usedSlugs.has(slug)) {
      const dateSuffix = dateIssued.replace(/-/g, '');
      slug = `${slug}-${dateSuffix}`;
    }
    let seq = 2;
    while (usedSlugs.has(slug)) {
      slug = `${baseSlug}-${seq++}`;
    }
    usedSlugs.add(slug);

    const targetVaultUrl =
      (englishPdf && vaultUrlSet.has(englishPdf) ? englishPdf : null) ??
      (banglaPdf && vaultUrlSet.has(banglaPdf) ? banglaPdf : null) ??
      primaryUrl;
    const vaulted = await tryVaultFlagshipPdf(targetVaultUrl, slug, prev);

    const isLegacyHtml = /\.html?$/i.test(new URL(primaryUrl).pathname);
    const originalLanguage = englishPdf && banglaPdf ? 'mixed' : englishPdf ? 'en' : 'bn';
    const label = formatCircularLabel(issuer, type, number, year);
    const topics = classifyCircularTopics(title, family, taxonomy);
    const refs = extractTitleReferences(title, { family, issuer, type, number, year }, departments);
    const body = buildPortalBodyMarkdown({
      label,
      title,
      dateIssued,
      family,
      englishPdf,
      banglaPdf,
      portalPage: BB_PORTAL_URL,
      slug,
      sourceLabel: 'the live official Bangladesh Bank portal (bb.org.bd/en/index.php/mediaroom/circular)',
    });

    const preserveExtracted =
      prev?.pipeline.model === 'local-pdf-extract' ||
      prev?.pipeline.model === 'local-pdf-extract-bn' ||
      prev?.pipeline.model === 'verified-literal-translation' ||
      prev?.pipeline.model === 'official-pdf-attached' ||
      Boolean(prev?.pipeline.model?.startsWith('gemini')) ||
      prev?.pipeline.prompt_version === 'pdf-text-v1' ||
      prev?.pipeline.prompt_version === 'pdf-text-v2';
    const preserveTitle =
      prev?.pipeline.model === 'verified-literal-translation' ||
      Boolean(prev?.pipeline.model?.startsWith('gemini'));

    const circular = CircularSchema.parse({
      slug,
      key: { family, issuer, type, number, year },
      memo_no: preserveExtracted ? prev!.memo_no : null,
      title_en: preserveTitle ? prev!.title_en : title,
      title_bn: preserveExtracted ? prev!.title_bn : null,
      date_issued: dateIssued,
      date_effective: preserveExtracted ? prev!.date_effective : null,
      original_language: originalLanguage,
      addressees: preserveExtracted
        ? prev!.addressees
        : ['Scheduled Banks and Financial Institutions in Bangladesh'],
      signatory: preserveExtracted ? prev!.signatory : null,
      body_en: preserveExtracted ? prev!.body_en : body,
      body_original: preserveExtracted ? prev!.body_original : body,
      summary_en: preserveExtracted
        ? prev!.summary_en
        : vaulted
          ? `Official ${label} issued on ${dateIssued} by ${family}. ${title}. Authentic official PDF vaulted locally (${vaulted.pages} page(s), SHA-256 verified).`
          : `Official ${label} issued on ${dateIssued} by ${family}. ${title}. Direct official ${isLegacyHtml ? 'HTML notice' : 'PDF'} link provided from bb.org.bd.`,
      key_points_en: preserveExtracted
        ? prev!.key_points_en
        : [
            vaulted
              ? `Authentic official PDF vaulted locally (${vaulted.pages} page(s), SHA-256 verified).`
              : `Official portal links: ${[englishPdf ? 'English' : null, banglaPdf ? 'Bangla' : null].filter(Boolean).join(' and ')} ${isLegacyHtml ? 'legacy HTML' : 'PDF'}.`,
            `Department family: ${family} (issuer ${issuer}).`,
          ],
      annexures: preserveExtracted ? prev!.annexures : [],
      topics,
      tags: [
        family.toLowerCase(),
        type,
        String(year),
        vaulted ? 'official-vaulted-pdf' : 'official-catalog',
        ...(preserveExtracted ? ['full-text'] : []),
        ...(englishPdf ? ['english-pdf'] : []),
        ...(banglaPdf ? ['bangla-pdf'] : []),
        ...(isLegacyHtml ? ['legacy-html'] : []),
      ],
      applies_to: ['Scheduled banks', 'Financial institutions'],
      references: preserveExtracted ? prev!.references : refs,
      status: 'active',
      source: {
        sha256: vaulted?.sha256 ?? '',
        pdf_path: vaulted?.pdfPath ?? '',
        original_filename: vaulted?.filename ?? basenameFromUrl(primaryUrl, `${slug}.pdf`),
        pages: vaulted?.pages ?? (preserveExtracted ? prev!.source.pages : 0),
        official_pdf_urls: {
          english: englishPdf,
          bangla: banglaPdf,
          portal_page: BB_PORTAL_URL,
        },
        provenance_tier: vaulted ? 'official-pdf-vaulted' : 'official-portal-linked',
        catalog_source: 'Official Bangladesh Bank Portal (bb.org.bd)',
      },
      pipeline: {
        model: preserveExtracted
          ? prev!.pipeline.model
          : vaulted
            ? 'official-bb-portal'
            : 'official-bb-catalog',
        prompt_version: preserveExtracted ? prev!.pipeline.prompt_version : 'bb-live-v1',
        extracted_at: prev?.pipeline.extracted_at ?? now.toISOString(),
        qa_warnings: [],
        human_reviewed: preserveExtracted ? prev!.pipeline.human_reviewed : false,
      },
    });

    if (!prev) addedCount++;
    else if (
      prev.slug !== circular.slug ||
      prev.title_en !== circular.title_en ||
      prev.source.sha256 !== circular.source.sha256 ||
      prev.key.family !== circular.key.family ||
      prev.key.issuer !== circular.key.issuer ||
      prev.key.type !== circular.key.type ||
      prev.key.number !== circular.key.number
    ) {
      updatedCount++;
    }

    nextCatalog.push(circular);
  }

  nextCatalog.sort(
    (a, b) =>
      b.date_issued.localeCompare(a.date_issued) ||
      b.key.year - a.key.year ||
      b.key.number - a.key.number ||
      a.slug.localeCompare(b.slug)
  );

  writeJsonFile(catalogPath, nextCatalog);
  writeJsonFile(paths.manifestPath, manifest);
  fs.writeFileSync(noticePath, MIT_CATALOG_NOTICE, 'utf-8');

  return {
    status: 'ok',
    reason: null,
    totalListed: parsedListing.rows.length,
    addedCount,
    updatedCount,
    enrichedExisting,
    skippedDuplicateUrls: parsedListing.duplicateUrlCount,
    dedupedFromBfiu,
    skippedInvalid,
    pdfsVaulted,
    vaultedBytes,
    latestDateIssued: nextCatalog[0]?.date_issued ?? null,
    catalogPath,
    noticePath,
  };
}

export function parseBfiuListingHtml(
  html: string,
  defaultType: CircularType,
  portalPage: string
): ParsedBfiuRow[] {
  const tbody = html.match(/<tbody[^>]*>([\s\S]*?)<\/tbody>/i)?.[1] ?? html;
  const rowMatches = [...tbody.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)];
  const rows: ParsedBfiuRow[] = [];

  for (const rm of rowMatches) {
    const cells = [...rm[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((m) => m[1]);
    if (cells.length < 4) continue;
    const date = stripTags(cells[0]);
    const title = cleanTitle(stripTags(cells[1]));
    const englishPdf = extractPdfLink(cells[2]);
    const banglaPdf = extractPdfLink(cells[3]);
    if (!title || (!englishPdf && !banglaPdf)) continue;
    rows.push({ date, title, englishPdf, banglaPdf, defaultType, portalPage });
  }

  return rows;
}

function robotsAllows(robotsTxt: string, targetPath: string): boolean {
  let inStar = false;
  for (const rawLine of robotsTxt.split(/\r?\n/)) {
    const line = rawLine.split('#')[0].trim();
    if (!line) continue;
    const mAgent = line.match(/^user-agent\s*:\s*(.+)$/i);
    if (mAgent) {
      inStar = mAgent[1].trim() === '*';
      continue;
    }
    if (!inStar) continue;
    const mDisallow = line.match(/^disallow\s*:\s*(.*)$/i);
    if (mDisallow) {
      const rule = mDisallow[1].trim();
      if (!rule) continue;
      if (targetPath.startsWith(rule)) return false;
    }
  }
  return true;
}

export interface BfiuSyncOptions {
  fetchImpl?: typeof fetch;
  vaultPdfs?: boolean;
  maxPdfBytes?: number;
  maxTotalBytes?: number;
  now?: Date;
}

export async function syncLiveBfiuPortal(
  paths: PipelinePaths,
  options: BfiuSyncOptions = {}
): Promise<BfiuSyncResult> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const vaultPdfs = options.vaultPdfs !== false;
  const maxPdfBytes = options.maxPdfBytes ?? MAX_BFIU_PDF_BYTES;
  const maxTotalBytes = options.maxTotalBytes ?? MAX_TOTAL_BFIU_PDF_BYTES;
  const now = options.now ?? new Date();
  const catalogPath = getBfiuCatalogPath(paths);
  const departments = loadDepartments(paths);
  const taxonomy = loadTaxonomy(paths);

  fs.mkdirSync(getCatalogDir(paths), { recursive: true });
  const headers = { 'User-Agent': CATALOG_USER_AGENT };

  // 1. Respect robots.txt
  try {
    const robotsRes = await fetchImpl(BFIU_ROBOTS_URL, { headers });
    if (robotsRes.status === 403 || robotsRes.status === 429) {
      return {
        status: 'blocked',
        reason: `BFIU robots.txt returned HTTP ${robotsRes.status}.`,
        totalListed: 0,
        addedCount: 0,
        updatedCount: 0,
        enrichedExisting: 0,
        pdfsVaulted: 0,
        vaultedBytes: 0,
        dedupedFromBb: 0,
        catalogPath,
      };
    }
    if (robotsRes.ok) {
      const robotsTxt = await robotsRes.text();
      if (WAF_PATTERN.test(robotsTxt)) {
        return {
          status: 'blocked',
          reason: 'BFIU returned WAF/anti-bot response on robots.txt.',
          totalListed: 0,
          addedCount: 0,
          updatedCount: 0,
          enrichedExisting: 0,
          pdfsVaulted: 0,
          vaultedBytes: 0,
          dedupedFromBb: 0,
          catalogPath,
        };
      }
      if (!robotsAllows(robotsTxt, '/index.php/legislation/circular') || !robotsAllows(robotsTxt, '/index.php/legislation/circularLetter')) {
        return {
          status: 'blocked',
          reason: 'BFIU robots.txt disallows legislation circular paths.',
          totalListed: 0,
          addedCount: 0,
          updatedCount: 0,
          enrichedExisting: 0,
          pdfsVaulted: 0,
          vaultedBytes: 0,
          dedupedFromBb: 0,
          catalogPath,
        };
      }
    }
  } catch (err) {
    return {
      status: 'error',
      reason: `Failed to reach BFIU robots.txt: ${err instanceof Error ? err.message : String(err)}`,
      totalListed: 0,
      addedCount: 0,
      updatedCount: 0,
      enrichedExisting: 0,
      pdfsVaulted: 0,
      vaultedBytes: 0,
      dedupedFromBb: 0,
      catalogPath,
    };
  }

  // 2. Fetch live circular and circular letter listings
  const allRows: ParsedBfiuRow[] = [];
  for (const [defType, url] of [
    ['circular', BFIU_CIRCULARS_URL] as const,
    ['circular-letter', BFIU_LETTERS_URL] as const,
  ]) {
    try {
      const res = await fetchImpl(url, { headers });
      const body = await res.text();
      if (res.status === 403 || res.status === 429 || WAF_PATTERN.test(body)) {
        return {
          status: 'blocked',
          reason: `BFIU blocked listing fetch (${url}, HTTP ${res.status}).`,
          totalListed: allRows.length,
          addedCount: 0,
          updatedCount: 0,
          enrichedExisting: 0,
          pdfsVaulted: 0,
          vaultedBytes: 0,
          dedupedFromBb: 0,
          catalogPath,
        };
      }
      if (!res.ok) {
        return {
          status: 'error',
          reason: `BFIU listing returned HTTP ${res.status} for ${url}.`,
          totalListed: allRows.length,
          addedCount: 0,
          updatedCount: 0,
          enrichedExisting: 0,
          pdfsVaulted: 0,
          vaultedBytes: 0,
          dedupedFromBb: 0,
          catalogPath,
        };
      }
      allRows.push(...parseBfiuListingHtml(body, defType, url));
    } catch (err) {
      return {
        status: 'error',
        reason: `BFIU listing error (${url}): ${err instanceof Error ? err.message : String(err)}`,
        totalListed: allRows.length,
        addedCount: 0,
        updatedCount: 0,
        enrichedExisting: 0,
        pdfsVaulted: 0,
        vaultedBytes: 0,
        dedupedFromBb: 0,
        catalogPath,
      };
    }
  }

  // Sort newest first so PDF vault budget prioritizes the most recent official circulars
  allRows.sort((a, b) => b.date.localeCompare(a.date));

  const existingCatalog = readJsonFile<Circular[]>(catalogPath, []);
  const existingCatalogByKey = new Map(existingCatalog.map((c) => [keyTuple(c), c]));
  const individualBySlug = loadIndividualCircularFiles(paths);
  const individualByKey = new Map<string, { file: string; circular: Circular }>();
  for (const item of individualBySlug.values()) {
    individualByKey.set(keyTuple(item.circular), item);
  }

  const manifest = readJsonFile<Record<string, ManifestEntry>>(paths.manifestPath, {});
  const vaultPdfsDir = path.join(paths.root, 'storage', 'vault', 'pdfs');
  fs.mkdirSync(paths.publicPdfsDir, { recursive: true });
  fs.mkdirSync(vaultPdfsDir, { recursive: true });

  // Track already vaulted BFIU bytes toward budget
  let totalVaultedBytes = 0;
  for (const prev of existingCatalog) {
    if (prev.source.sha256) {
      const p = path.join(paths.publicPdfsDir, `${prev.source.sha256}.pdf`);
      if (fs.existsSync(p)) totalVaultedBytes += fs.statSync(p).size;
    }
  }

  const tryVaultOfficialPdf = async (
    pdfUrl: string,
    slug: string,
    existingSha?: string
  ): Promise<{ sha256: string; pdfPath: string; pages: number; filename: string } | null> => {
    if (existingSha) {
      const pubFile = path.join(paths.publicPdfsDir, `${existingSha}.pdf`);
      if (fs.existsSync(pubFile)) {
        const vaultFile = path.join(vaultPdfsDir, `${existingSha}.pdf`);
        if (!fs.existsSync(vaultFile)) fs.copyFileSync(pubFile, vaultFile);
        const pages = await countPdfPages(fs.readFileSync(pubFile)).catch(() => 1);
        return {
          sha256: existingSha,
          pdfPath: `/pdfs/${existingSha}.pdf`,
          pages,
          filename: basenameFromUrl(pdfUrl, `${slug}.pdf`),
        };
      }
    }
    if (!vaultPdfs || totalVaultedBytes >= maxTotalBytes) return null;

    try {
      // Polite HEAD size check first when available
      try {
        const headRes = await fetchImpl(pdfUrl, { method: 'HEAD', headers });
        const len = Number(headRes.headers.get('content-length') || '0');
        if (len > maxPdfBytes || (len > 0 && totalVaultedBytes + len > maxTotalBytes)) {
          return null;
        }
      } catch {
        // Proceed with GET if HEAD unsupported
      }

      const res = await fetchImpl(pdfUrl, { headers });
      if (!res.ok) return null;
      const contentLen = Number(res.headers.get('content-length') || '0');
      if (contentLen > maxPdfBytes || (contentLen > 0 && totalVaultedBytes + contentLen > maxTotalBytes)) {
        return null;
      }
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.byteLength > maxPdfBytes || totalVaultedBytes + buf.byteLength > maxTotalBytes) {
        return null;
      }
      if (!buf.subarray(0, 5).toString('ascii').startsWith('%PDF-')) {
        return null;
      }

      const sha256 = sha256Buffer(buf);
      const pubFile = path.join(paths.publicPdfsDir, `${sha256}.pdf`);
      const vaultFile = path.join(vaultPdfsDir, `${sha256}.pdf`);
      if (!fs.existsSync(pubFile)) fs.writeFileSync(pubFile, buf);
      if (!fs.existsSync(vaultFile)) fs.copyFileSync(pubFile, vaultFile);
      totalVaultedBytes += buf.byteLength;

      const pages = await countPdfPages(buf).catch(() => 1);
      const filename = basenameFromUrl(pdfUrl, `${slug}.pdf`);
      manifest[sha256] = {
        sha256,
        slug,
        original_filename: filename,
        pdf_path: `/pdfs/${sha256}.pdf`,
        pages,
        processed_at: now.toISOString(),
        model: 'official-bfiu-portal',
      };
      return { sha256, pdfPath: `/pdfs/${sha256}.pdf`, pages, filename };
    } catch {
      return null;
    }
  };

  const usedSlugs = new Set<string>(individualBySlug.keys());
  const nextCatalog: Circular[] = [];
  const nextKeys = new Set<string>();
  const fallbackSerials = new Map<string, number>();
  let addedCount = 0;
  let updatedCount = 0;
  let enrichedExisting = 0;
  let pdfsVaulted = 0;

  for (const row of allRows) {
    const parsedDate = parseDateString(row.date);
    const urlDate = !parsedDate.iso ? parseDateFromPdfUrl(row.englishPdf ?? row.banglaPdf) : { iso: null, year: null };
    const year = parsedDate.year ?? urlDate.year;
    if (!year || year < 1971 || year > 2100) continue;
    const dateIssued = parsedDate.iso ?? urlDate.iso ?? `${year}-01-01`;

    const isAmlPrefix = /^\s*AML\b/i.test(row.title);
    const issuer = isAmlPrefix ? 'AML' : 'BFIU';
    const family = 'BFIU';
    const type: CircularType = /master/i.test(row.title)
      ? 'master-circular'
      : /circular\s*letter/i.test(row.title)
        ? 'circular-letter'
        : row.defaultType;

    const numMatch = row.title.match(/(?:No\.?|Number|#)\s*[:\-]?\s*(\d{1,4})/i);
    let number = numMatch ? Number(numMatch[1]) : extractNumberFromFilename(row.englishPdf ?? row.banglaPdf);
    if (!number || number <= 0) {
      const serKey = `${family}:${type}:${year}`;
      const next = (fallbackSerials.get(serKey) ?? 900) + 1;
      fallbackSerials.set(serKey, next);
      number = next;
    }

    const k = canonicalCircularKey({ family, issuer, type, number, year });
    const altType = type === 'master-circular' ? 'circular' : type === 'circular' ? 'master-circular' : null;
    const existingInd =
      individualByKey.get(k) ??
      (altType ? individualByKey.get(canonicalCircularKey({ family, issuer, type: altType, number, year })) : undefined);
    if (existingInd) {
      const updatedInd: Circular = {
        ...existingInd.circular,
        source: {
          ...existingInd.circular.source,
          official_pdf_urls: {
            english: existingInd.circular.source.official_pdf_urls?.english ?? row.englishPdf,
            bangla: existingInd.circular.source.official_pdf_urls?.bangla ?? row.banglaPdf,
            portal_page: row.portalPage,
          },
        },
      };
      writeJsonFile(existingInd.file, updatedInd);
      existingInd.circular = updatedInd;
      enrichedExisting++;
      nextKeys.add(k);
      continue;
    }

    const prev = existingCatalogByKey.get(k);
    let slug = prev?.slug ?? buildSlug(issuer, type, number, year);
    if (usedSlugs.has(slug)) {
      slug = `${slug}-${dateIssued.replace(/-/g, '')}`;
    }
    let seq = 2;
    while (usedSlugs.has(slug)) {
      slug = `${formatIssuerSlug(issuer)}-${type}-${pad2(number)}-${year}-${seq++}`;
    }
    usedSlugs.add(slug);
    nextKeys.add(k);

    const downloadUrl = row.englishPdf ?? row.banglaPdf!;
    const hadVaultedSha = prev?.source.sha256 ? prev.source.sha256 : undefined;
    const vaulted = await tryVaultOfficialPdf(downloadUrl, slug, hadVaultedSha);
    if (vaulted && !hadVaultedSha) pdfsVaulted++;

    const originalLanguage =
      row.englishPdf && row.banglaPdf ? 'mixed' : row.englishPdf ? 'en' : 'bn';
    const label = formatCircularLabel(issuer, type, number, year);
    const topics = classifyCircularTopics(row.title, family, taxonomy);
    const refs = extractTitleReferences(row.title, { family, issuer, type, number, year }, departments);
    const body = buildPortalBodyMarkdown({
      label,
      title: row.title,
      dateIssued,
      family,
      englishPdf: row.englishPdf,
      banglaPdf: row.banglaPdf,
      portalPage: row.portalPage,
      slug,
      sourceLabel: 'the live official Bangladesh Financial Intelligence Unit (bfiu.org.bd) portal',
    });

    const preserveExtracted =
      prev?.pipeline.model === 'local-pdf-extract' ||
      prev?.pipeline.model === 'local-pdf-extract-bn' ||
      prev?.pipeline.model === 'verified-literal-translation' ||
      prev?.pipeline.model === 'official-pdf-attached' ||
      Boolean(prev?.pipeline.model?.startsWith('gemini')) ||
      prev?.pipeline.prompt_version === 'pdf-text-v1' ||
      prev?.pipeline.prompt_version === 'pdf-text-v2';
    const preserveTitle =
      prev?.pipeline.model === 'verified-literal-translation' ||
      Boolean(prev?.pipeline.model?.startsWith('gemini'));

    const circular = CircularSchema.parse({
      slug,
      key: { family, issuer, type, number, year },
      memo_no: preserveExtracted ? prev!.memo_no : null,
      title_en: preserveTitle ? prev!.title_en : row.title,
      title_bn: preserveExtracted ? prev!.title_bn : null,
      date_issued: dateIssued,
      date_effective: preserveExtracted ? prev!.date_effective : null,
      original_language: originalLanguage,
      addressees: preserveExtracted
        ? prev!.addressees
        : ['Reporting Organizations regulated by BFIU'],
      signatory: preserveExtracted ? prev!.signatory : null,
      body_en: preserveExtracted ? prev!.body_en : body,
      body_original: preserveExtracted ? prev!.body_original : body,
      summary_en: preserveExtracted
        ? prev!.summary_en
        : `Official ${label} issued on ${dateIssued} by BFIU. ${row.title}.`,
      key_points_en: preserveExtracted
        ? prev!.key_points_en
        : [
            vaulted
              ? `Authentic official PDF vaulted locally (${vaulted.pages} page(s), SHA-256 verified).`
              : 'Direct official PDF link provided from bfiu.org.bd (exceeds inline vault budget or unavailable for download).',
          ],
      annexures: preserveExtracted ? prev!.annexures : [],
      topics,
      tags: [
        'bfiu',
        'aml-cft',
        type,
        String(year),
        vaulted ? 'official-vaulted-pdf' : 'official-catalog',
        ...(preserveExtracted ? ['full-text'] : []),
      ],
      applies_to: ['Scheduled banks', 'Financial institutions', 'Reporting organizations'],
      references: preserveExtracted ? prev!.references : refs,
      status: 'active',
      source: {
        sha256: vaulted?.sha256 ?? '',
        pdf_path: vaulted?.pdfPath ?? '',
        original_filename: vaulted?.filename ?? basenameFromUrl(downloadUrl, `${slug}.pdf`),
        pages: vaulted?.pages ?? (preserveExtracted ? prev!.source.pages : 0),
        official_pdf_urls: {
          english: row.englishPdf,
          bangla: row.banglaPdf,
          portal_page: row.portalPage,
        },
        provenance_tier: vaulted ? 'official-pdf-vaulted' : 'official-portal-linked',
        catalog_source: 'Official BFIU Portal (bfiu.org.bd)',
      },
      pipeline: {
        model: preserveExtracted
          ? prev!.pipeline.model
          : vaulted
            ? 'official-bfiu-portal'
            : 'official-bfiu-catalog',
        prompt_version: preserveExtracted ? prev!.pipeline.prompt_version : 'bfiu-live-v1',
        extracted_at: prev?.pipeline.extracted_at ?? now.toISOString(),
        qa_warnings: [],
        human_reviewed: preserveExtracted ? prev!.pipeline.human_reviewed : false,
      },
    });

    if (!prev) addedCount++;
    else if (
      prev.source.sha256 !== circular.source.sha256 ||
      prev.title_en !== circular.title_en
    ) {
      updatedCount++;
    }
    nextCatalog.push(circular);
  }

  nextCatalog.sort(
    (a, b) =>
      b.date_issued.localeCompare(a.date_issued) ||
      b.key.year - a.key.year ||
      b.key.number - a.key.number ||
      a.slug.localeCompare(b.slug)
  );
  writeJsonFile(catalogPath, nextCatalog);
  writeJsonFile(paths.manifestPath, manifest);

  // Deduplicate BB catalog against authoritative live BFIU catalog (canonical key + PDF basename)
  const nextBasenames = new Set<string>();
  for (const c of nextCatalog) {
    const enBase = normalizedBasename(c.source.official_pdf_urls?.english);
    const bnBase = normalizedBasename(c.source.official_pdf_urls?.bangla);
    const origBase = c.source.original_filename ? c.source.original_filename.toLowerCase().trim() : null;
    if (enBase) nextBasenames.add(enBase);
    if (bnBase) nextBasenames.add(bnBase);
    if (origBase) nextBasenames.add(origBase);
  }
  let dedupedFromBb = 0;
  const bbCatalogPath = getBbCatalogPath(paths);
  if (fs.existsSync(bbCatalogPath)) {
    const bbCatalog = readJsonFile<Circular[]>(bbCatalogPath, []);
    const filtered = bbCatalog.filter((c) => {
      const enBase = normalizedBasename(c.source.official_pdf_urls?.english);
      const bnBase = normalizedBasename(c.source.official_pdf_urls?.bangla);
      if (
        nextKeys.has(keyTuple(c)) ||
        (enBase !== null && nextBasenames.has(enBase)) ||
        (bnBase !== null && nextBasenames.has(bnBase))
      ) {
        dedupedFromBb++;
        return false;
      }
      return true;
    });
    if (dedupedFromBb > 0) {
      writeJsonFile(bbCatalogPath, filtered);
    }
  }

  return {
    status: 'ok',
    reason: null,
    totalListed: allRows.length,
    addedCount,
    updatedCount,
    enrichedExisting,
    pdfsVaulted,
    vaultedBytes: totalVaultedBytes,
    dedupedFromBb,
    catalogPath,
  };
}
