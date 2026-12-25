import {
  bijoyToUnicode as kovaBijoyToUnicode,
  detectEncoding,
  isBijoyFont as kovaIsBijoyFont,
} from '@kovapdf/bijoy-unicode';

// Characters typical of Bijoy / SutonnyMJ ANSI encoding
const BIJOY_SYMBOL_RE = /[©®†‡¤¢£¥§¨ª«¬¯°±²³´µ¶·¸¹º»¼½¾¿À-Ö×Ø-öø-ÿ]/g;
const UNICODE_BANGLA_RE = /[\u0980-\u09FF]/g;

// Unmistakable Bangladesh Bank Bijoy / SutonnyMJ ANSI word tokens
const BB_BIJOY_MARKERS = [
  'evsjv‡`k',
  'e¨vsK',
  'mvKz©jvi',
  'mvK©yjvi',
  'cÖavb',
  'Kvh©vjq',
  'welq',
  'gwZwSj',
  'm~Î',
  '¯§viK',
  'ZvwiL',
  'g‡nv`q',
  'wcÖq',
  'wefvM',
  'e¨e¯’vcbv',
  'cwiPvjK',
  'Zdwmwj',
  'Aby‡gvw`Z',
  'ˆe‡`wkK',
];

const UNICODE_FONT_EXCLUDE_RE = /nikosh|kalpurush|noto\s*sans\s*bengali|solaimanlipi|vrinda|siyam\s*rupali|mitra|bangla\s*mn|mukti|adornosh|hind\s*siliguri/i;

export function isBijoyFontName(fontFamily?: string | null): boolean {
  if (!fontFamily) return false;
  if (UNICODE_FONT_EXCLUDE_RE.test(fontFamily)) return false;
  if (kovaIsBijoyFont(fontFamily)) return true;
  return /sutonny|bijoy|tonny|bng|ansi|moina|karnafuli|kongsho|boishakhi/i.test(fontFamily);
}

export function isBijoyEncoded(text: string): boolean {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length < 4) return false;

  const bnCount = (cleaned.match(UNICODE_BANGLA_RE) ?? []).length;
  const bijoySymbols = (cleaned.match(BIJOY_SYMBOL_RE) ?? []).length;

  // Already mostly Unicode Bangla with virtually no Bijoy glyphs
  if (bnCount > 10 && bijoySymbols <= 2) return false;

  for (const marker of BB_BIJOY_MARKERS) {
    if (cleaned.includes(marker)) return true;
  }

  // If high ratio of ANSI Bijoy extended symbols
  if (bijoySymbols >= 4 && bijoySymbols / cleaned.length >= 0.025) {
    return true;
  }

  const guess = detectEncoding(cleaned);
  return guess.kind === 'bijoy' && guess.confidence >= 0.55;
}

/**
 * Classifies PDF font IDs (like `g_d0_f2`, `g_d0_f8`) on a page by aggregating all
 * strings rendered in each fontId. This cleanly separates SutonnyMJ/Bijoy Bangla
 * text runs from embedded Times New Roman / Arial English text runs even when PDF.js
 * masks the actual font name as "sans-serif" or "serif".
 */
export function classifyPdfPageBijoyFonts(
  items: Array<{ str: string; fontName?: string }>,
  styles?: Record<string, { fontFamily?: string }>
): Set<string> {
  const fontTexts = new Map<string, string[]>();
  for (const item of items) {
    if (!item.fontName || !item.str.trim()) continue;
    const list = fontTexts.get(item.fontName) ?? [];
    list.push(item.str);
    fontTexts.set(item.fontName, list);
  }

  const bijoyFonts = new Set<string>();
  const englishFonts = new Set<string>();

  for (const [fontName, chunks] of fontTexts.entries()) {
    const family = styles?.[fontName]?.fontFamily ?? '';
    if (isBijoyFontName(fontName) || isBijoyFontName(family)) {
      bijoyFonts.add(fontName);
      continue;
    }

    const joined = chunks.join(' ').replace(/\s+/g, ' ').trim();
    if (!joined) continue;

    // URLs / emails in a font strongly mark it as an English font
    if (/^(?:https?:\/\/|www\.|[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})/i.test(joined)) {
      englishFonts.add(fontName);
      continue;
    }

    const symHits = (joined.match(BIJOY_SYMBOL_RE) ?? []).length;
    const hasMarker = BB_BIJOY_MARKERS.some((m) => joined.includes(m));
    if (symHits >= 2 || hasMarker) {
      bijoyFonts.add(fontName);
      continue;
    }

    const guess = detectEncoding(joined);
    if (guess.kind === 'bijoy' && guess.confidence >= 0.5) {
      bijoyFonts.add(fontName);
    } else if (guess.kind === 'english' && guess.confidence >= 0.5) {
      englishFonts.add(fontName);
    }
  }

  // Handle single-glyph Bijoy fonts (e.g. a bold "I" meaning "ও" in BB titles)
  if (bijoyFonts.size > 0) {
    const bijoyFamilies = new Set(
      [...bijoyFonts].map((f) => styles?.[f]?.fontFamily).filter(Boolean)
    );
    for (const [fontName, chunks] of fontTexts.entries()) {
      if (bijoyFonts.has(fontName) || englishFonts.has(fontName)) continue;
      const joined = chunks.join('').replace(/\s+/g, '');
      const fam = styles?.[fontName]?.fontFamily ?? '';
      if (
        joined.length <= 4 &&
        bijoyFamilies.has(fam) &&
        /^[I|{}[\]~`^\\&@]+$/.test(joined)
      ) {
        bijoyFonts.add(fontName);
      }
    }
  }

  return bijoyFonts;
}

const PROTECTED_TOKEN_RE =
  /(https?:\/\/[^\s)>,;]+|www\.[^\s)>,;]+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}|\b(?:FEPD|FEID|BRPD|SMEDP|SMESPD|DFIM|DOS|PSD|BFIU|DMD|SFD|FEOD|FID|DCM|FSD|CIB|ICTD|DBI|FRTMD|SDAD|IBRPD|SPCD|BRD|SCD|ITES|ICT|SME|CMSME|USD|BDT|EUR|GBP|LC|L\/C|PDF|OCR|KYC|AML|CFT|STR|CTR|RTGS|BEFTN|NPSB|MFS|CRR|SLR|ADR|IDR|VAT|TIN|BIN|NID|EXP|PRC|AD)(?:-\d{1,2})?\b)/g;

export function normalizeUnicodeBangla(text: string): string {
  return text
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    // Convert precomposed nukta forms to standard Unicode NFC (base + nukta)
    .replace(/\u09DC/g, '\u09A1\u09BC')
    .replace(/\u09DD/g, '\u09A2\u09BC')
    .replace(/\u09DF/g, '\u09AF\u09BC')
    .normalize('NFC')
    // Normalize spaces around dari
    .replace(/\s+\u0964/g, '\u0964')
    .replace(/\u0964(?=[^\s\u0964"'”’)\]])/g, '\u0964 ')
    // Normalize visarga used as colon after label words (তারিখঃ -> তারিখ:)
    .replace(/(তারিখ|তাং|বিষয়|বিষয়|সূত্র|নং|নম্বর|স্মারক|ফোন|ই-মেইল|ইমেইল|ফ্যাক্স)\s*ঃ/g, '$1:')
    .replace(/[ \t]{2,}/g, ' ');
}

export function convertBijoyToUnicode(text: string, options: { keepEnglish?: boolean } = {}): string {
  if (!text) return '';
  const keepEnglish = options.keepEnglish !== false;

  if (!keepEnglish) {
    return normalizeUnicodeBangla(
      kovaBijoyToUnicode(text, { keepEnglish: false, nukta: 'nfc', visargaColon: true })
    );
  }

  // Protect URLs, emails, and known banking/BB acronyms with single-codepoint PUA tokens
  // so digit conversion inside kovaBijoyToUnicode never mutates the placeholder index.
  const placeholders: string[] = [];
  const masked = text.replace(PROTECTED_TOKEN_RE, (match) => {
    const idx = placeholders.push(match) - 1;
    return String.fromCharCode(0xE100 + idx);
  });

  const converted = kovaBijoyToUnicode(masked, {
    keepEnglish: true,
    nukta: 'nfc',
    visargaColon: true,
  });

  const restored = converted.replace(/[\uE100-\uEFFF]/g, (ch) => {
    return placeholders[ch.charCodeAt(0) - 0xE100] ?? '';
  });

  return normalizeUnicodeBangla(restored);
}

/**
 * Converts a single Bijoy-font PDF text item to Unicode Bangla WITHOUT running
 * keepEnglish heuristics (because font-level classification already separated
 * English fonts from Bijoy fonts).
 */
export function convertBijoyFontRun(text: string): string {
  if (!text) return '';
  const placeholders: string[] = [];
  const masked = text.replace(/(https?:\/\/[^\s)>,;]+|www\.[^\s)>,;]+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g, (m) => {
    const idx = placeholders.push(m) - 1;
    return String.fromCharCode(0xE100 + idx);
  });
  const out = kovaBijoyToUnicode(masked, {
    keepEnglish: false,
    nukta: 'nfc',
    visargaColon: true,
  });
  return normalizeUnicodeBangla(
    out.replace(/[\uE100-\uEFFF]/g, (ch) => placeholders[ch.charCodeAt(0) - 0xE100] ?? '')
  );
}
