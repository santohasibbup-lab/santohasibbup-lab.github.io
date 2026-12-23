import type { CircularType, DepartmentDef } from './schema.js';

const BANGLA_DIGITS: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

const MONTH_MAP: Record<string, number> = {
  // English full & abbreviated
  january: 1, jan: 1,
  february: 2, feb: 2,
  march: 3, mar: 3,
  april: 4, apr: 4,
  may: 5,
  june: 6, jun: 6,
  july: 7, jul: 7,
  august: 8, aug: 8,
  september: 9, sep: 9, sept: 9,
  october: 10, oct: 10,
  november: 11, nov: 11,
  december: 12, dec: 12,
  // Bangla Gregorian month spellings
  'জানুয়ারি': 1, 'জানুয়ারি': 1, 'জানুয়ারী': 1, 'জানুয়ারী': 1,
  'ফেব্রুয়ারি': 2, 'ফেব্রুয়ারি': 2, 'ফেব্রুয়ারী': 2, 'ফেব্রুয়ারী': 2,
  'মার্চ': 3,
  'এপ্রিল': 4,
  'মে': 5,
  'জুন': 6,
  'জুলাই': 7,
  'আগস্ট': 8, 'আগষ্ট': 8,
  'সেপ্টেম্বর': 9,
  'অক্টোবর': 10,
  'নভেম্বর': 11,
  'ডিসেম্বর': 12,
};

export function banglaToWesternDigits(input: string): string {
  return input.replace(/[০-৯]/g, (ch) => BANGLA_DIGITS[ch] ?? ch);
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function isValidDateParts(year: number, month: number, day: number): boolean {
  if (year < 1971 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day;
}

export function parseDateString(raw: string | null | undefined): { iso: string | null; year: number | null } {
  if (!raw) return { iso: null, year: null };
  const s = banglaToWesternDigits(raw).trim();
  if (!s) return { iso: null, year: null };

  // ISO YYYY-MM-DD
  let m = s.match(/\b((?:19|20)\d{2})-(\d{1,2})-(\d{1,2})\b/);
  if (m) {
    const y = Number(m[1]);
    const mo = Number(m[2]);
    const d = Number(m[3]);
    if (isValidDateParts(y, mo, d)) {
      return { iso: `${y}-${pad2(mo)}-${pad2(d)}`, year: y };
    }
  }

  // DD/MM/YYYY or DD-MM-YYYY or DD.MM.YYYY
  m = s.match(/\b(\d{1,2})[./-](\d{1,2})[./-]((?:19|20)\d{2})\b/);
  if (m) {
    const d = Number(m[1]);
    const mo = Number(m[2]);
    const y = Number(m[3]);
    if (isValidDateParts(y, mo, d)) {
      return { iso: `${y}-${pad2(mo)}-${pad2(d)}`, year: y };
    }
  }

  // Day Month Year (English or Bangla): "08 February 2018", "০৮ ফেব্রুয়ারি ২০১৮"
  for (const [monthName, monthNum] of Object.entries(MONTH_MAP)) {
    const escaped = monthName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const reDMY = new RegExp(`(\\d{1,2})\\s*(?:st|nd|rd|th)?\\s*[,\\s-]*${escaped}[,\\s-]+((?:19|20)\\d{2})`, 'i');
    const matchDMY = s.match(reDMY);
    if (matchDMY) {
      const d = Number(matchDMY[1]);
      const y = Number(matchDMY[2]);
      if (isValidDateParts(y, monthNum, d)) {
        return { iso: `${y}-${pad2(monthNum)}-${pad2(d)}`, year: y };
      }
    }

    const reMDY = new RegExp(`${escaped}\\s+(\\d{1,2})(?:st|nd|rd|th)?[,\\s-]+((?:19|20)\\d{2})`, 'i');
    const matchMDY = s.match(reMDY);
    if (matchMDY) {
      const d = Number(matchMDY[1]);
      const y = Number(matchMDY[2]);
      if (isValidDateParts(y, monthNum, d)) {
        return { iso: `${y}-${pad2(monthNum)}-${pad2(d)}`, year: y };
      }
    }
  }

  // Fallback: extract standalone 4-digit year (e.g., partial date like "08, 2018")
  m = s.match(/\b((?:19|20)\d{2})\b/);
  if (m) {
    return { iso: null, year: Number(m[1]) };
  }

  return { iso: null, year: null };
}

function normalizeAliasKey(s: string): string {
  return banglaToWesternDigits(s)
    .toLowerCase()
    .replace(/\u09DF/g, 'য়')
    .replace(/\u09C7\u09BE/g, 'ো')
    .replace(/[.\s_\-()]/g, '');
}

export function normalizeDepartment(
  raw: string | null | undefined,
  departments: DepartmentDef[]
): { family: string; issuer: string } | null {
  if (!raw) return null;
  const cleaned = banglaToWesternDigits(raw).trim();
  if (!cleaned) return null;

  const targetKey = normalizeAliasKey(cleaned);

  // Exact alias match first
  for (const dept of departments) {
    if (normalizeAliasKey(dept.family) === targetKey) {
      return { family: dept.family, issuer: dept.family };
    }
    for (const alias of dept.aliases) {
      if (normalizeAliasKey(alias) === targetKey) {
        // Keep clean standardized English issuer label when recognizable
        const issuerLabel = /[a-z]/i.test(cleaned)
          ? cleaned.toUpperCase().replace(/\s+/g, ' ').replace(/\.$/g, '')
          : dept.family === 'FEPD' && cleaned.includes('এফইপিডি-1')
            ? 'FEPD-1'
            : dept.family === 'FEPD' && cleaned.includes('এফইপিডি-2')
              ? 'FEPD-2'
              : dept.family === 'FEPD' && (cleaned.includes('এফই') && !cleaned.includes('এফইপিডি'))
                ? 'FE'
                : dept.family;
        return { family: dept.family, issuer: issuerLabel };
      }
    }
  }

  // Substring match for longer aliases (sorted by length descending)
  const candidates: Array<{ dept: DepartmentDef; alias: string; key: string }> = [];
  for (const dept of departments) {
    for (const alias of dept.aliases) {
      const key = normalizeAliasKey(alias);
      if (key.length >= 2) candidates.push({ dept, alias, key });
    }
  }
  candidates.sort((a, b) => b.key.length - a.key.length);

  for (const c of candidates) {
    if (targetKey.includes(c.key)) {
      return { family: c.dept.family, issuer: c.dept.family };
    }
  }

  return null;
}

export function normalizeType(raw: string | null | undefined): CircularType {
  if (!raw) return 'circular';
  const s = banglaToWesternDigits(raw).toLowerCase().trim();
  if (s.includes('master') || s.includes('মাস্টার')) return 'master-circular';
  if (
    s.includes('circular letter') ||
    s.includes('circular-letter') ||
    s.includes('সার্কুলার লেটার') ||
    s.includes('সার্কুলার পত্র') ||
    s.includes('letter') ||
    s.includes('পত্র')
  ) {
    return 'circular-letter';
  }
  if (s.includes('notice') || s.includes('বিজ্ঞপ্তি') || s.includes('নোটিশ')) return 'notice';
  return 'circular';
}

export function formatIssuerSlug(issuer: string): string {
  return banglaToWesternDigits(issuer)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function buildSlug(issuer: string, type: CircularType, number: number, year: number): string {
  const issuerPart = formatIssuerSlug(issuer) || 'bb';
  const numPart = pad2(number);
  return `${issuerPart}-${type}-${numPart}-${year}`;
}

export function buildStubSlug(
  family: string,
  type: CircularType,
  number: number | null,
  year: number | null,
  rawFallback?: string
): string {
  const fam = formatIssuerSlug(family || 'unknown');
  if (number !== null && year !== null) {
    return `stub-${fam}-${type}-${pad2(number)}-${year}`;
  }
  if (number !== null) {
    return `stub-${fam}-${type}-${pad2(number)}`;
  }
  const hashInput = (rawFallback ?? `${fam}-${type}`).toLowerCase().replace(/[^a-z0-9\u0980-\u09ff]+/g, '-').slice(0, 32);
  let h = 0;
  for (let i = 0; i < (rawFallback ?? hashInput).length; i++) {
    h = (h * 31 + (rawFallback ?? hashInput).charCodeAt(i)) >>> 0;
  }
  return `stub-${fam}-${type}-${h.toString(36).slice(0, 6)}`;
}

export function formatCircularLabel(issuer: string, type: CircularType, number: number | null, year: number | null): string {
  const typeLabel: Record<CircularType, string> = {
    circular: 'Circular',
    'circular-letter': 'Circular Letter',
    'master-circular': 'Master Circular',
    notice: 'Notice',
  };
  const numStr = number !== null ? ` No. ${pad2(number)}` : '';
  const yearStr = year !== null ? ` (${year})` : '';
  return `${issuer} ${typeLabel[type]}${numStr}${yearStr}`;
}

export interface ParsedCitation {
  family: string | null;
  issuer: string;
  type: CircularType;
  number: number | null;
  year: number | null;
  date: string | null;
}

export function parseCitationText(rawText: string, departments: DepartmentDef[]): ParsedCitation {
  const normalized = banglaToWesternDigits(rawText).replace(/\s+/g, ' ').trim();
  const type = normalizeType(normalized);

  // Match issuer prefix by scanning aliases (longest first)
  let matchedDept: { family: string; issuer: string } | null = null;
  const aliasEntries: Array<{ dept: DepartmentDef; alias: string }> = [];
  for (const dept of departments) {
    for (const alias of dept.aliases) {
      aliasEntries.push({ dept, alias });
    }
  }
  aliasEntries.sort((a, b) => b.alias.length - a.alias.length);

  for (const { dept, alias } of aliasEntries) {
    const aliasNorm = banglaToWesternDigits(alias);
    const escaped = aliasNorm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const isAscii = /^[a-z0-9.\s\-()]+$/i.test(aliasNorm);
    const re = isAscii
      ? new RegExp(`(?:^|[\\s,(;/])${escaped}(?:[\\s,):-]|$)`, 'i')
      : new RegExp(escaped);
    if (re.test(normalized)) {
      let issuer = dept.family;
      if (isAscii && aliasNorm.length <= 10) {
        issuer = aliasNorm.toUpperCase().replace(/\./g, '').replace(/\s+/g, '');
      } else if (aliasNorm === 'এফইপিডি-1') {
        issuer = 'FEPD-1';
      } else if (aliasNorm === 'এফইপিডি-2') {
        issuer = 'FEPD-2';
      } else if (aliasNorm === 'এফই' || aliasNorm === 'এফ.ই.') {
        issuer = 'FE';
      }
      matchedDept = { family: dept.family, issuer };
      break;
    }
  }

  // Extract circular number
  let number: number | null = null;
  const numPatterns = [
    /(?:No\.?|Number|নং|নম্বর|ক্রম)\s*[:\-–—.]?\s*(\d{1,4})(?:\s*\/\s*((?:19|20)\d{2}))?/i,
    /(?:Circular\s*Letter|Circular|সার্কুলার\s*লেটার|সার্কুলার\s*পত্র|সার্কুলার)\s*[:\-–—]?\s*(\d{1,4})(?:\s*\/\s*((?:19|20)\d{2}))?/i,
  ];
  let slashYear: number | null = null;
  for (const re of numPatterns) {
    const m = normalized.match(re);
    if (m) {
      number = Number(m[1]);
      if (m[2]) slashYear = Number(m[2]);
      break;
    }
  }

  const parsedDate = parseDateString(normalized);
  const year = parsedDate.year ?? slashYear;

  return {
    family: matchedDept?.family ?? null,
    issuer: matchedDept?.issuer ?? 'UNKNOWN',
    type,
    number,
    year,
    date: parsedDate.iso,
  };
}

/**
 * Scans raw circular text (Bangla or English) for circular citation mentions.
 * Used by QA to verify the AI did not miss any cited circular.
 */
export function extractCitationMentions(text: string): string[] {
  const normalized = banglaToWesternDigits(text);
  const patterns = [
    /\b(?:FEPD(?:-?[12])?|FEID|FE|F\.E\.|BRPD(?:-?[12])?|BCD|DOS|DFIM|SMESPD|ACD|MPD|PSD|BFIU|DMD|SFD|GBCSRD|FEOD|FID|DCM|FSD|CIB|ICTD|DBI(?:-?[1-4])?)\s+(?:Master\s+)?Circular(?:\s+Letter)?\s*(?:No\.?|Number)?\s*[:\-–—]?\s*\d{1,4}(?:\s*\/\s*(?:19|20)\d{2})?/gi,
    /(?:এফইপিডি(?:-?\d)?|এফই|এফ\.ই\.|বিআরপিডি|বিসিডি|ডিওএস|ডিএফআইএম|এসএমইএসপিডি|এসিডি|এমপিডি|পিএসডি|বিএফআইইউ|ডিএমডি|এসএফডি|এফইওডি|এফআইডি|ডিসিএম|এফএসডি|সিআইবি|আইসিটিডি|ডিবিআই)\s*(?:মাস্টার\s+)?সার্কুলার(?:\s*(?:লেটার|পত্র))?\s*(?:নং|নম্বর)?\s*[:\-–—]?\s*\d{1,4}(?:\s*\/\s*(?:19|20)\d{2})?/g,
  ];

  const found = new Set<string>();
  for (const re of patterns) {
    const matches = normalized.match(re);
    if (matches) {
      for (const m of matches) {
        found.add(m.replace(/\s+/g, ' ').trim());
      }
    }
  }
  return [...found];
}
