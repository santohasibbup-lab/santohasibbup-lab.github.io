import fs from 'node:fs';
import path from 'node:path';
import {
  classifyPdfPageBijoyFonts,
  convertBijoyFontRun,
  convertBijoyToUnicode,
  isBijoyEncoded,
  normalizeUnicodeBangla,
} from './bijoy.js';
import {
  CATALOG_USER_AGENT,
  getBbCatalogPath,
  getBfiuCatalogPath,
} from './catalog.js';
import {
  banglaToWesternDigits,
  canonicalCircularKey,
  extractCitationMentions,
  parseCitationText,
} from './citation.js';
import {
  loadDepartments,
  readJsonFile,
  rebuildDerivedData,
  writeJsonFile,
  type PipelinePaths,
} from './ingest.js';
import type {
  Circular,
  DepartmentDef,
  Reference,
  RelationType,
  Signatory,
} from './schema.js';
import { syncStorageVault } from './storage.js';

const WAF_PATTERN = /Request Rejected|Access Denied|bobcmn|\/TSPD\/|verify you are human|captcha|cloudflare|turnstile/i;

// Common Bijoy / SutonnyMJ ANSI-mapped characters that appear instead of Unicode Bangla
const BIJOY_GLYPH_RE = /[©®†‡¤¢£¥§¨ª«¬¯°±²³´µ¶·¸¹º»¼½¾¿À-Ö×Ø-öø-ÿ]/g;
const UNICODE_BANGLA_RE = /[\u0980-\u09FF]/g;
const ASCII_LETTER_RE = /[A-Za-z]/g;

export const LOCAL_EXTRACT_MODEL = 'local-pdf-extract';
export const LOCAL_EXTRACT_BN_MODEL = 'local-pdf-extract-bn';
export const VERIFIED_TRANSLATION_MODEL = 'verified-literal-translation';
export const LOCAL_EXTRACT_PROMPT_VERSION = 'pdf-text-v2';

export function isRichExtractedModel(model: string | null | undefined): boolean {
  if (!model) return false;
  return (
    model === LOCAL_EXTRACT_MODEL ||
    model === LOCAL_EXTRACT_BN_MODEL ||
    model === VERIFIED_TRANSLATION_MODEL ||
    model === 'official-pdf-attached' ||
    model.startsWith('gemini')
  );
}

export function isProtectedTranslatedModel(model: string | null | undefined): boolean {
  if (!model) return false;
  return model === VERIFIED_TRANSLATION_MODEL || model.startsWith('gemini');
}

export function isGarbledLegacyBangla(text: string): boolean {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length < 80) return true;

  const bijoyHits = (cleaned.match(BIJOY_GLYPH_RE) ?? []).length;
  const bnHits = (cleaned.match(UNICODE_BANGLA_RE) ?? []).length;
  const asciiHits = (cleaned.match(ASCII_LETTER_RE) ?? []).length;

  // Guard against broken/shifted Bengali ToUnicode CMap fonts (wrong glyph-to-codepoint mapping)
  const cmapJunkHits = (
    cleaned.match(/[\u09B3\u09B4\u09A9\u09B1\u09F0\u09F1]|ঃয়|য়ভ|ভয়|ভদ঴ােয়|ব্যাাংক|বাাংলাদেশ|র্ারযখ|঳ার্ক/g) ?? []
  ).length;
  if (bnHits >= 40 && (cmapJunkHits / bnHits > 0.015 || (cmapJunkHits >= 12 && cmapJunkHits / bnHits > 0.01))) {
    return true;
  }

  // High density of real Unicode Bangla with very few leftover ANSI glyphs is clean!
  if (bnHits >= 40 && bijoyHits <= Math.max(4, Math.floor(bnHits * 0.03))) {
    return false;
  }

  // High density of extended Latin/symbol glyphs relative to real text => Bijoy/SutonnyMJ ANSI soup
  if (bijoyHits >= 8 && bijoyHits / cleaned.length > 0.03) {
    return true;
  }
  if (bijoyHits >= 5 && bijoyHits > (bnHits + asciiHits) * 0.15) {
    return true;
  }
  // Too few real letters (English or Unicode Bangla)
  if (bnHits + asciiHits < 40) {
    return true;
  }
  // Suspiciously low word-character ratio (e.g., symbol mojibake)
  const wordChars = bnHits + asciiHits + (cleaned.match(/[0-9\u09E6-\u09EF]/g) ?? []).length;
  if (wordChars / cleaned.length < 0.45) {
    return true;
  }
  return false;
}

interface PdfTextItem {
  str: string;
  x: number;
  y: number;
  height: number;
  width: number;
  fontName?: string;
}

function isPageFooterLine(line: string): boolean {
  const t = banglaToWesternDigits(line.trim());
  if (!t) return true;
  if (/^page\s+\d+(?:\s+of\s+\d+)?$/i.test(t)) return true;
  if (/^[-–—]?\s*\d{1,3}\s*[-–—]?$/.test(t)) return true;
  if (/^\d{1,3}\s*\/\s*\d{1,3}$/.test(t)) return true;
  return false;
}

function reconstructPageLines(
  items: PdfTextItem[],
  styles?: Record<string, { fontFamily?: string }>
): { text: string; bijoyDecoded: boolean } {
  const nonEmpty = items.filter((it) => it.str.length > 0);
  if (nonEmpty.length === 0) return { text: '', bijoyDecoded: false };

  const bijoyFonts = classifyPdfPageBijoyFonts(nonEmpty, styles);
  const pageUsesBijoy = bijoyFonts.size > 0;

  // Sort top-to-bottom (higher PDF Y first), then left-to-right
  nonEmpty.sort((a, b) => {
    if (Math.abs(a.y - b.y) > 3) return b.y - a.y;
    return a.x - b.x;
  });

  const rows: Array<{ y: number; height: number; items: PdfTextItem[] }> = [];
  for (const it of nonEmpty) {
    const last = rows[rows.length - 1];
    if (last && Math.abs(last.y - it.y) <= 3) {
      last.items.push(it);
      if (it.height > last.height) last.height = it.height;
    } else {
      rows.push({ y: it.y, height: Math.max(8, it.height || 10), items: [it] });
    }
  }

  // Estimate typical line height spacing
  const gaps: number[] = [];
  for (let i = 1; i < rows.length; i++) {
    const gap = rows[i - 1].y - rows[i].y;
    if (gap > 4 && gap < 40) gaps.push(gap);
  }
  gaps.sort((a, b) => a - b);
  const normalGap = gaps.length > 0 ? gaps[Math.floor(gaps.length / 2)] : 14;
  const paragraphThreshold = normalGap * 1.6;

  const outLines: string[] = [];
  let decodedAny = false;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    row.items.sort((a, b) => a.x - b.x);

    // Join consecutive items with the same Bijoy classification into runs so pre-kar
    // and post-kar vowel reordering works cleanly across split PDF glyphs ("wk‡ivbv‡gv" + "³").
    const segments: Array<{ isBijoy: boolean; text: string }> = [];
    for (let j = 0; j < row.items.length; j++) {
      const curr = row.items[j];
      const itemIsBijoy = Boolean(curr.fontName && bijoyFonts.has(curr.fontName));
      let prefixSpace = '';
      if (j > 0) {
        const prev = row.items[j - 1];
        const prevEnd = prev.x + (prev.width || 0);
        const dx = curr.x - prevEnd;
        const prevText = segments[segments.length - 1]?.text ?? '';
        const needsSpace =
          !/\s$/.test(prevText) &&
          !/^\s/.test(curr.str) &&
          (dx > 2.2 ||
            (dx > 0.5 &&
              /[A-Za-z0-9.,:;)]$/.test(prevText) &&
              /^[A-Za-z0-9(]/.test(curr.str)));
        if (needsSpace) prefixSpace = ' ';
      }

      const lastSeg = segments[segments.length - 1];
      if (lastSeg && lastSeg.isBijoy === itemIsBijoy) {
        lastSeg.text += prefixSpace + curr.str;
      } else {
        segments.push({ isBijoy: itemIsBijoy, text: (lastSeg ? prefixSpace : '') + curr.str });
      }
    }

    let line = '';
    for (const seg of segments) {
      if (seg.isBijoy) {
        decodedAny = true;
        line += convertBijoyFontRun(seg.text);
      } else {
        line += seg.text;
      }
    }

    // Fallback: if font separation didn't trigger on this page but the line still looks Bijoy ANSI
    if (!pageUsesBijoy && isBijoyEncoded(line)) {
      decodedAny = true;
      line = convertBijoyToUnicode(line, { keepEnglish: true });
    }

    const trimmed = normalizeUnicodeBangla(line).replace(/\s+/g, ' ').trim();
    if (!trimmed || isPageFooterLine(trimmed)) continue;

    if (outLines.length > 0 && i > 0) {
      const gap = rows[i - 1].y - row.y;
      if (gap > paragraphThreshold) {
        outLines.push('');
      }
    }
    outLines.push(trimmed);
  }

  return { text: outLines.join('\n'), bijoyDecoded: decodedAny };
}

export async function extractTextFromPdfBuffer(buffer: Buffer): Promise<{
  pages: number;
  pageTexts: string[];
  fullText: string;
  detectedLanguage: 'en' | 'bn' | 'mixed';
  bijoyDecoded: boolean;
}> {
  // Dynamic import so modules that only need parsers stay lightweight
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(buffer),
    useSystemFonts: true,
    disableFontFace: true,
    isEvalSupported: false,
    verbosity: 0,
  });

  const doc = await loadingTask.promise;
  try {
    const pageTexts: string[] = [];
    let bijoyDecoded = false;
    for (let pageNum = 1; pageNum <= doc.numPages; pageNum++) {
      const page = await doc.getPage(pageNum);
      const content = await page.getTextContent();
      const items: PdfTextItem[] = [];
      for (const raw of content.items as Array<Record<string, unknown>>) {
        if (typeof raw.str !== 'string') continue;
        const transform = Array.isArray(raw.transform) ? raw.transform : [1, 0, 0, 1, 0, 0];
        items.push({
          str: raw.str,
          x: Number(transform[4] ?? 0),
          y: Number(transform[5] ?? 0),
          height: Math.abs(Number(raw.height ?? transform[3] ?? 10)),
          width: Math.abs(Number(raw.width ?? 0)),
          fontName: typeof raw.fontName === 'string' ? raw.fontName : undefined,
        });
      }
      const styles = (content as { styles?: Record<string, { fontFamily?: string }> }).styles;
      const reconstructed = reconstructPageLines(items, styles);
      if (reconstructed.bijoyDecoded) bijoyDecoded = true;
      pageTexts.push(reconstructed.text);
    }

    let fullText = pageTexts.filter(Boolean).join('\n\n');
    // Final safety net if full document text is still Bijoy ANSI
    if (!bijoyDecoded && isBijoyEncoded(fullText)) {
      bijoyDecoded = true;
      fullText = convertBijoyToUnicode(fullText, { keepEnglish: true });
    }

    const bnChars = (fullText.match(UNICODE_BANGLA_RE) ?? []).length;
    const enChars = (fullText.match(ASCII_LETTER_RE) ?? []).length;
    const detectedLanguage: 'en' | 'bn' | 'mixed' =
      bnChars >= 30 && enChars >= bnChars * 0.4
        ? 'mixed'
        : bnChars >= 20 && bnChars > enChars
          ? 'bn'
          : 'en';

    return { pages: doc.numPages, pageTexts, fullText, detectedLanguage, bijoyDecoded };
  } finally {
    if (typeof (doc as { destroy?: () => Promise<void> }).destroy === 'function') {
      await (doc as { destroy: () => Promise<void> }).destroy();
    } else if (typeof loadingTask.destroy === 'function') {
      await loadingTask.destroy();
    }
  }
}

export interface ParsedCircularContent {
  memo_no: string | null;
  addressees: string[];
  subject: string | null;
  subject_bn: string | null;
  body_en: string;
  body_original: string;
  signatory: Signatory | null;
  summary_en: string;
  key_points_en: string[];
  references: Reference[];
  is_bangla_body: boolean;
}

function detectRelationFromContext(context: string): RelationType {
  if (
    /\b(?:cancel(?:l?ation|ed|s)?|repeal(?:ed|s)?|withdraw(?:n|s|al)?|rescind(?:ed|s)?)\b/i.test(context) ||
    /(?:বাতিল|রহিত|প্রত্যাহার)/.test(context)
  ) {
    return 'repeals';
  }
  if (
    /\b(?:supersed(?:e|ed|es|ing)|replac(?:e|ed|es|ing))\b/i.test(context) ||
    /(?:প্রতিস্থাপন|স্থলাভিষিক্ত)/.test(context)
  ) {
    return 'supersedes';
  }
  if (
    /\bpartial(?:ly)?\s+(?:amend|modif|revis)/i.test(context) ||
    /আংশিক\s*(?:সংশোধন|পরিবর্তন)/.test(context)
  ) {
    return 'partially_amends';
  }
  if (
    /\b(?:amend(?:ment|ed|ing|s)?|modif(?:y|ication|ied|ies)|revis(?:e|ed|ion|es))\b/i.test(context) ||
    /(?:সংশোধন|পরিবর্তন|পুনঃনির্ধারণ)/.test(context)
  ) {
    return 'amends';
  }
  if (
    /\b(?:in\s+continuation\s+of|continuation|exten(?:sion|d|ded|ds))\b/i.test(context) ||
    /(?:ধারাবাহিকতা|অনুবৃত্তিক্রমে|বর্ধিত)/.test(context)
  ) {
    return 'in_continuation_of';
  }
  if (/\b(?:clarif(?:y|ication|ied|ies))\b/i.test(context) || /স্পষ্টীকরণ/.test(context)) {
    return 'clarifies';
  }
  if (/\b(?:consolidat(?:e|ed|ion|es))\b/i.test(context) || /একত্রীকরণ/.test(context)) {
    return 'consolidates';
  }
  return 'refers_to';
}

const BN_MONTH_PATTERN =
  '(?:জানুয়ারি|জানুয়ারি|জানুয়ারী|জানুয়ারী|ফেব্রুয়ারি|ফেব্রুয়ারি|ফেব্রুয়ারী|ফেব্রুয়ারী|মার্চ|এপ্রিল|মে|জুন|জুলাই|আগস্ট|আগষ্ট|সেপ্টেম্বর|অক্টোবর|নভেম্বর|ডিসেম্বর)';

function extractBodyReferences(
  bodyText: string,
  circular: Circular,
  departments: DepartmentDef[]
): Reference[] {
  const flat = bodyText.replace(/\s+/g, ' ').trim();
  const normalizedForSearch = banglaToWesternDigits(flat);
  const mentions = extractCitationMentions(flat);
  if (mentions.length === 0) return [];

  const selfKey = canonicalCircularKey(circular.key);
  const existingKeys = new Set(
    circular.references.map((r) => {
      const f = r.target.family ?? '';
      return `${f}:${r.target.type}:${r.target.number ?? ''}:${r.target.year ?? ''}`;
    })
  );

  const refs: Reference[] = [];
  const seen = new Set<string>(existingKeys);

  // Split into rough sentences (supports English "." and Bangla "।")
  const sentences = flat.split(/(?<=[.!?।])\s+/);

  for (const mention of mentions) {
    const parsed = parseCitationText(mention, departments);
    if (!parsed.family || parsed.number === null) continue;

    const idx = normalizedForSearch.toLowerCase().indexOf(mention.toLowerCase());
    let enrichedRaw = mention;
    let dateIso = parsed.date;
    let year = parsed.year;
    let context = mention;

    if (idx !== -1) {
      const tail = normalizedForSearch.slice(idx, Math.min(normalizedForSearch.length, idx + mention.length + 75));
      const enDateMatch = tail.match(
        /^.{0,120}?[,;]?\s*(?:dated|date|dt\.?)\s*[:;]?\s*((?:\d{1,2}[./-]\d{1,2}[./-]\d{2,4})|(?:\d{1,2}(?:st|nd|rd|th)?\s+[A-Za-z]+,?\s+(?:19|20)\d{2})|(?:[A-Za-z]+\s+\d{1,2}(?:st|nd|rd|th)?,?\s+(?:19|20)\d{2}))/i
      );
      const bnDateMatch = !enDateMatch
        ? tail.match(
            new RegExp(
              `^.{0,120}?[,;]?\\s*(?:তারিখ|তাং|তারিখের)?\\s*[:ঃ-]?\\s*((?:\\d{1,2}[./-]\\d{1,2}[./-](?:19|20)\\d{2})|(?:${BN_MONTH_PATTERN}\\s+\\d{1,2}[,\\s]+(?:19|20)\\d{2})|(?:\\d{1,2}\\s+${BN_MONTH_PATTERN}[,\\s]+(?:19|20)\\d{2}))`
            )
          )
        : null;

      const dateToken = enDateMatch?.[1] ?? bnDateMatch?.[1] ?? null;
      if (dateToken) {
        const reparsed = parseCitationText(`${mention}, dated ${dateToken}`, departments);
        if (reparsed.date) dateIso = reparsed.date;
        if (reparsed.year) year = reparsed.year;
        enrichedRaw = `${mention}, dated ${dateToken}`;
      }

      const matchingSentence = sentences.find((s) =>
        banglaToWesternDigits(s).toLowerCase().includes(mention.toLowerCase())
      );
      if (matchingSentence) {
        context =
          matchingSentence.length > 280
            ? `${matchingSentence.slice(0, 277).trim()}...`
            : matchingSentence.trim();
      } else {
        const start = Math.max(0, idx - 80);
        const end = Math.min(flat.length, idx + mention.length + 140);
        context = flat.slice(start, end).trim();
      }
    }

    if (year !== null) {
      const candKey = canonicalCircularKey({
        family: parsed.family,
        issuer: parsed.issuer !== 'UNKNOWN' ? parsed.issuer : parsed.family,
        type: parsed.type,
        number: parsed.number,
        year,
      });
      if (candKey === selfKey) continue;
    } else if (
      parsed.family === circular.key.family &&
      parsed.number === circular.key.number &&
      parsed.type === circular.key.type
    ) {
      continue;
    }

    const dedupeKey = `${parsed.family}:${parsed.type}:${parsed.number}:${year ?? ''}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    refs.push({
      raw_text: enrichedRaw,
      raw_text_en: enrichedRaw,
      relation: detectRelationFromContext(context),
      target: {
        family: parsed.family,
        issuer: parsed.issuer !== 'UNKNOWN' ? parsed.issuer : parsed.family,
        type: parsed.type,
        number: parsed.number,
        year,
        date: dateIso,
      },
      context_en: context,
      resolved_slug: null,
    });
  }

  return refs;
}

function extractMemoNo(topLines: string[]): string | null {
  for (const line of topLines.slice(0, 20)) {
    const clean = line.trim();
    if (!clean) continue;
    const explicit = clean.match(
      /^(?:Memo|Ref(?:erence)?|Circular\s*Ref|স্মারক|পত্র)\s*(?:No\.?|নং|নম্বর)?\s*[:ঃ\-–—.]?\s*([A-Za-z0-9\u0980-\u09FF()/\-.,\s]{5,65})/i
    );
    if (explicit) {
      const val = explicit[1]
        .split(/\s{2,}|\s+(?:Date|Dated|তারিখ|তাং)\b/i)[0]
        .trim()
        .replace(/[,;।.]$/, '');
      if (val.length >= 5 && /[\d\u09E6-\u09EF]/.test(val)) return val;
    }
    const bbCode = clean.match(
      /\b([A-Z]{2,8}(?:-\d)?\([^)]+\)[\w()./\-]{0,20}\/\d[\w()./\-]{2,40})/
    );
    if (bbCode) return bbCode[1].replace(/[,;.]$/, '');
    const bnCode = clean.match(
      /((?:বিআরপিডি|এফইপিডি|এসএমইডিপি|এসএমইএসপিডি|ডিএফআইএম|ডিওএস|পিএসডি|ডিএমডি|এসএফডি|এসিডি|বিএফআইইউ|এফইআইডি|এফইওডি|এফআইডি|ডিসিএম|এফএসডি|সিআইবি|আইসিটিডি|ডিবিআই|এসডিএডি|আইবিআরপিডি)(?:-[\d১-৯])?\([^)]+\)[^\s,;।]{2,40})/
    );
    if (bnCode) return bnCode[1].replace(/[,;।.]$/, '');
  }
  return null;
}

function extractAddressees(lines: string[], circular: Circular, isBangla: boolean): string[] {
  let start = -1;
  let end = -1;
  for (let i = 0; i < Math.min(lines.length, 45); i++) {
    const l = lines[i].trim();
    if (!l) continue;
    if (
      start === -1 &&
      (/^(?:To\s*:?|Head\s+Offices\s*\/|Principal\s+Offices?\b|Managing\s+Directors?\b|Chief\s+Executive\s+Officers?\b|All\s+(?:Scheduled\s+Banks|Authorized\s+Dealers|Financial\s+Institutions|Finance\s+Companies|Reporting\s+Organizations)\b)/i.test(l) ||
        /^(?:ব্যবস্থাপনা\s*পরিচালক|প্রধান\s*নির্বাহী\s*কর্মকর্তা|সকল\s*(?:তফসিলি\s*ব্যাংক|অনুমোদিত\s*ডিলার|আর্থিক\s*প্রতিষ্ঠান|ফাইন্যান্স\s*কোম্পানি)|বাংলাদেশে\s*কার্যরত\s*সকল)/.test(l))
    ) {
      start = i;
      continue;
    }
    if (
      start !== -1 &&
      (/^(?:Dear\s+Sir|Sir\b|Madam\b|Subject\s*:|Sub\s*:)/i.test(l) ||
        /^(?:প্রিয়\s*মহোদয়|প্রিয়\s*মহোদয়|মহোদয়|মহোদয়|বিষয়\s*[:ঃ]|বিষয়\s*[:ঃ])/.test(l))
    ) {
      end = i;
      break;
    }
    if (start !== -1 && i - start >= 6) {
      end = i;
      break;
    }
  }
  if (start === -1) return circular.addressees;
  const slice = lines
    .slice(start, end === -1 ? start + 3 : end)
    .map((l) => l.replace(/^To\s*:?\s*/i, '').trim())
    .filter(
      (l) =>
        l &&
        !/^(?:Bangladesh|Dhaka|Motijheel|Head\s+Office$|www\.|website:|Date\s*:|[-_]{4,}|\d{1,2}\s+[A-Za-z]+\s+\d{4})/i.test(l) &&
        !/^(?:বাংলাদেশ ব্যাংক|প্রধান কার্যালয়|মতিঝিল|ঢাকা|তারিখ|[-_]{4,})/.test(l) &&
        !/Circular\s+(?:Letter\s+)?No\./i.test(l) &&
        !/সার্কুলার\s*(?:লেটার\s*)?(?:নং|নম্বর)/.test(l)
    );
  if (slice.length > 0) return slice;
  return isBangla ? circular.addressees : circular.addressees;
}

function extractSubject(lines: string[]): { subjectEn: string | null; subjectBn: string | null } {
  let subjectEn: string | null = null;
  let subjectBn: string | null = null;
  for (let i = 0; i < Math.min(lines.length, 45); i++) {
    const l = lines[i].trim();
    const enMatch = l.match(/^(?:Subject|Sub)\s*[:\-–—.]\s*(.+)$/i);
    if (enMatch && !subjectEn) {
      const parts = [enMatch[1].trim()];
      for (let j = i + 1; j < Math.min(lines.length, i + 4); j++) {
        const next = lines[j].trim();
        if (!next) break;
        if (/^(?:Dear\s+Sir|Sir\b|Madam\b|Please\s+refer|With\s+reference|1\.|01\.|To\s+facilitate|In\s+terms)/i.test(next)) break;
        parts.push(next);
      }
      subjectEn = parts.join(' ').replace(/\s+/g, ' ').replace(/\.$/, '').trim();
      continue;
    }
    const bnMatch = l.match(/^(?:বিষয়|বিষয়)\s*[:ঃ\-–—.]?\s*(.+)$/);
    if (bnMatch && !subjectBn) {
      const parts = [bnMatch[1].trim()];
      for (let j = i + 1; j < Math.min(lines.length, i + 4); j++) {
        const next = lines[j].trim();
        if (!next) break;
        if (/^(?:প্রিয়|প্রিয়|মহোদয়|মহোদয়|শিরোনামোক্ত|সূত্র|০?১[।.)])/.test(next)) break;
        parts.push(next);
      }
      subjectBn = parts.join(' ').replace(/\s+/g, ' ').replace(/[।.]$/, '').trim();
      continue;
    }
    // BB circulars often write subject ending in "প্রসঙ্গে।" right before "প্রিয় মহোদয়," without "বিষয়:"
    if (!subjectBn && i >= 6 && i <= 26 && /প্রস(?:ঙ্গে|ংগ)[।.]?$/.test(l) && l.length >= 12) {
      const parts = [l];
      if (i > 0 && lines[i - 1].trim().length >= 8 && !/(?:অফিস|ডিলার|ব্যাংক|প্রতিষ্ঠান|তারিখ|নং|নম্বর|ঢাকা)[।.,]?$/.test(lines[i - 1].trim())) {
        parts.unshift(lines[i - 1].trim());
      }
      subjectBn = parts.join(' ').replace(/\s+/g, ' ').replace(/[।.]$/, '').trim();
    }
  }
  return { subjectEn, subjectBn };
}

const DESIGNATION_RE =
  /\b(Head\s+of\s+BFIU|Executive\s+Director|Additional\s+Director|Joint\s+Director|Deputy\s+Director|Assistant\s+Director|General\s+Manager|Deputy\s+General\s+Manager|Senior\s+System\s+Analyst|Director)\b/i;
const BN_DESIGNATION_RE =
  /(নির্বাহী\s*পরিচালক|অতিরিক্ত\s*পরিচালক|যুগ্ম\s*পরিচালক|উপ-?পরিচালক|সহকারী\s*পরিচালক|মহাব্যবস্থাপক|উপ-?মহাব্যবস্থাপক|প্রধান,?\s*বিএফআইইউ|পরিচালক)/;

function extractSignatory(lines: string[]): { signatory: Signatory | null; cutoffIndex: number } {
  let signIdx = -1;
  for (let i = lines.length - 1; i >= Math.max(0, lines.length - 35); i--) {
    const l = lines[i].trim();
    if (
      /^(?:Yours\s+faithfully|Sincerely\s+yours|Yours\s+sincerely|With\s+regards)[,.]?$/i.test(l) ||
      /^(?:আপনাদের\s*বিশ্বস্ত|আপনার\s*বিশ্বস্ত|বিনীত)[,।.]?$/.test(l)
    ) {
      signIdx = i;
      break;
    }
  }
  if (signIdx === -1) return { signatory: null, cutoffIndex: lines.length };

  const tail = lines
    .slice(signIdx + 1)
    .map((l) => l.trim())
    .filter((l) => l && !/^(?:Sd\/?-?|Signature|\(Sd\/?-?\)|স্বাঃ\/?-?|\(স্বাঃ\/?-?\)|স্বাক্ষরিত)$/i.test(l));

  let name = '';
  let designation = '';
  for (const t of tail.slice(0, 7)) {
    if (
      /^(?:Copy\s+(?:for|to)|Distribution|Phone|Tel|Email|Fax|Web|Enclosure|Encl|অনুলিপি|ফোন|ই-?মেইল|ফ্যাক্স|ওয়েব)/i.test(t)
    ) {
      break;
    }
    if (!designation && (DESIGNATION_RE.test(t) || BN_DESIGNATION_RE.test(t))) {
      designation = t;
      continue;
    }
    if (
      !name &&
      t.length >= 3 &&
      t.length <= 60 &&
      !/[\d\u09E6-\u09EF]{5}/.test(t) &&
      !/Bangladesh Bank|বাংলাদেশ ব্যাংক/i.test(t)
    ) {
      name = t.replace(/^[(\s]+|[)\s]+$/g, '');
    }
  }

  const signatory =
    name || designation
      ? { name: name || 'Authorized Signatory', designation: designation || 'Bangladesh Bank' }
      : null;
  return { signatory, cutoffIndex: signIdx };
}

function formatBodyMarkdown(rawLines: string[]): string {
  const cleanedLines = rawLines.map((l) =>
    normalizeUnicodeBangla(l).trimEnd()
  );

  const blocks: string[] = [];
  let para: string[] = [];

  const flush = () => {
    if (para.length === 0) return;
    const joined = para.join(' ').replace(/\s+/g, ' ').trim();
    if (joined) blocks.push(joined);
    para = [];
  };

  for (const raw of cleanedLines) {
    const line = raw.trim();
    if (!line) {
      flush();
      continue;
    }
    if (/^(?:Copy\s+forwarded\s+for|Please\s+acknowledge\s+receipt|প্রাপ্তিস্বীকার)/i.test(line)) {
      flush();
      blocks.push(line);
      continue;
    }
    // English or Bangla numbered clause start: "01.", "1.", "2.1", "০১।", "২.", "০২)"
    const numClause = line.match(/^((?:\d|[০-৯]){1,2}(?:\.(?:\d|[০-৯]){1,2}){0,2})[.)।]\s+(.+)$/);
    if (numClause) {
      flush();
      para.push(`**${numClause[1]}.** ${numClause[2]}`);
      continue;
    }
    // Lettered / Bangla / roman sub-clause: "(a)", "(b)", "(ক)", "(খ)", "(১)", "(i)", "ক)"
    const subClause = line.match(
      /^(\([a-z]{1,3}\)|\([ivx]{1,4}\)|\([ক-হ]\)|\([০-৯]{1,2}\)|[a-z]\)|[ক-হ]\))\s+(.+)$/i
    );
    if (subClause) {
      flush();
      para.push(`- **${subClause[1]}** ${subClause[2]}`);
      continue;
    }
    para.push(line);
  }
  flush();

  return blocks.join('\n\n');
}

function buildExtractiveSummary(
  bodyMd: string,
  circular: Circular,
  isBangla: boolean,
  subjectBn: string | null,
  memoNo: string | null,
  refsCount: number
): { summary: string; keyPoints: string[] } {
  if (isBangla) {
    const label = `${circular.key.issuer} ${circular.key.type === 'circular-letter' ? 'Circular Letter' : circular.key.type === 'master-circular' ? 'Master Circular' : 'Circular'} No. ${String(circular.key.number).padStart(2, '0')} (${circular.key.year})`;
    const summary = `Official ${label} issued on ${circular.date_issued}. Clean Unicode Bangla text decoded from the official PDF${subjectBn ? ` (subject: ${subjectBn.slice(0, 120)})` : ''}. Literal English translation is pending.`;
    const keyPoints: string[] = [
      'Original Unicode Bangla text decoded locally from the official Bangladesh Bank PDF.',
      ...(memoNo ? [`Memo / Sutra number: ${memoNo}.`] : []),
      ...(refsCount > 0 ? [`${refsCount} predecessor circular citation(s) detected in the body text.`] : []),
    ];
    return { summary, keyPoints };
  }

  const plainBlocks = bodyMd
    .split(/\n{2,}/)
    .map((b) =>
      b
        .replace(/^[-*]\s+/, '')
        .replace(/\*\*/g, '')
        .replace(/\s+/g, ' ')
        .trim()
    )
    .filter((b) => b.length >= 25 && !/^please\s+acknowledge\s+receipt/i.test(b));

  const opening = plainBlocks[0] ?? circular.title_en;
  let summary = opening;
  if (summary.length > 290) {
    const cut = summary.slice(0, 287);
    const lastPeriod = cut.lastIndexOf('.');
    summary = lastPeriod > 120 ? cut.slice(0, lastPeriod + 1) : `${cut.replace(/\s+\S*$/, '')}...`;
  }

  const keyPoints = plainBlocks
    .slice(1, 5)
    .filter((b) => b.length <= 260)
    .map((b) => (b.length > 220 ? `${b.slice(0, 217).replace(/\s+\S*$/, '')}...` : b));

  return { summary, keyPoints };
}

export function parseStructuredCircularText(
  rawText: string,
  circular: Circular,
  departments: DepartmentDef[]
): ParsedCircularContent | null {
  const normalized = rawText
    .replace(/\r\n/g, '\n')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .trim();

  if (isGarbledLegacyBangla(normalized)) return null;

  const bnChars = (normalized.match(UNICODE_BANGLA_RE) ?? []).length;
  const enChars = (normalized.match(ASCII_LETTER_RE) ?? []).length;
  const isBanglaBody = bnChars >= 30 && bnChars > enChars;

  const lines = normalized.split('\n');
  const memoNo = extractMemoNo(lines);
  const addressees = extractAddressees(lines, circular, isBanglaBody);
  const { subjectEn, subjectBn } = extractSubject(lines);
  const { signatory, cutoffIndex } = extractSignatory(lines);

  // Locate body start after salutation or subject line
  let bodyStart = 0;
  for (let i = 0; i < Math.min(lines.length, 50); i++) {
    const l = lines[i].trim();
    if (
      /^(?:Dear\s+Sir(?:\s*\(?s?\)?)?|Sir\s*\/?\s*Madam|Madam\s*\/?\s*Sir)[,:]?$/i.test(l) ||
      /^(?:প্রিয়\s*মহোদয়(?:গণ)?|প্রিয়\s*মহোদয়(?:গণ)?|মহোদয়(?:গণ)?|মহোদয়(?:গণ)?)[,।:]?$/.test(l)
    ) {
      bodyStart = i + 1;
      break;
    }
    if (/^(?:Subject|Sub)\s*[:\-–—.]/i.test(l) || /^(?:বিষয়|বিষয়)\s*[:ঃ\-–—.]/.test(l)) {
      let j = i + 1;
      while (
        j < lines.length &&
        lines[j].trim() &&
        !/^(?:Dear|Please|With\s+reference|1\.|01\.|In\s+terms|প্রিয়|প্রিয়|মহোদয়|মহোদয়|শিরোনামোক্ত|০?১[।.)])/i.test(lines[j].trim()) &&
        j - i < 4
      ) {
        j++;
      }
      bodyStart = j;
    }
  }

  const bodySlice = lines.slice(bodyStart, Math.max(bodyStart, cutoffIndex));
  const bodyMd = formatBodyMarkdown(bodySlice.length >= 2 ? bodySlice : lines.slice(0, cutoffIndex));
  const wordCount = bodyMd.split(/\s+/).filter(Boolean).length;
  if (wordCount < 25) return null;

  const references = extractBodyReferences(bodyMd, circular, departments);
  const { summary, keyPoints } = buildExtractiveSummary(
    bodyMd,
    circular,
    isBanglaBody,
    subjectBn,
    memoNo,
    references.length
  );

  return {
    memo_no: memoNo,
    addressees,
    subject: subjectEn,
    subject_bn: subjectBn,
    body_en: bodyMd,
    body_original: bodyMd,
    signatory,
    summary_en: summary,
    key_points_en: keyPoints,
    references,
    is_bangla_body: isBanglaBody,
  };
}

function mergeReferences(existing: Reference[], added: Reference[]): Reference[] {
  const out = [...existing];
  const seen = new Set(
    existing.map(
      (r) => `${r.target.family ?? ''}:${r.target.type}:${r.target.number ?? ''}:${r.target.year ?? ''}`
    )
  );
  for (const r of added) {
    const k = `${r.target.family ?? ''}:${r.target.type}:${r.target.number ?? ''}:${r.target.year ?? ''}`;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(r);
  }
  return out;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface LocalExtractOptions {
  limit?: number;
  yearMin?: number;
  lang?: 'en' | 'bn' | 'all';
  includeVaulted?: boolean;
  vaultedOnly?: boolean;
  fetchImpl?: typeof fetch;
  delayMs?: number;
}

export interface LocalExtractResult {
  vaultedScanned: number;
  vaultedExtracted: number;
  fetchedCount: number;
  extractedCount: number;
  extractedEnglish: number;
  extractedBangla: number;
  skippedGarbledOrEmpty: number;
  failedCount: number;
  blocked: boolean;
  blockReason: string | null;
  newReferencesAdded: number;
}

export async function extractLocalPdfTexts(
  paths: PipelinePaths,
  options: LocalExtractOptions = {}
): Promise<LocalExtractResult> {
  const limit = options.limit ?? 120;
  const yearMin = options.yearMin ?? 2026;
  const lang = options.lang ?? 'all';
  const includeVaulted = options.includeVaulted !== false;
  const vaultedOnly = Boolean(options.vaultedOnly);
  const fetchImpl = options.fetchImpl ?? fetch;
  const delayMs = options.delayMs ?? 800;
  const departments = loadDepartments(paths);

  const bfiuPath = getBfiuCatalogPath(paths);
  const bbPath = getBbCatalogPath(paths);
  const bfiuCatalog = readJsonFile<Circular[]>(bfiuPath, []);
  const bbCatalog = readJsonFile<Circular[]>(bbPath, []);

  let vaultedScanned = 0;
  let vaultedExtracted = 0;
  let fetchedCount = 0;
  let extractedCount = 0;
  let extractedEnglish = 0;
  let extractedBangla = 0;
  let skippedGarbledOrEmpty = 0;
  let failedCount = 0;
  let blocked = false;
  let blockReason: string | null = null;
  let newReferencesAdded = 0;
  let bfiuDirty = false;
  let bbDirty = false;

  const applyExtracted = (
    c: Circular,
    parsed: ParsedCircularContent,
    pages: number
  ): Circular => {
    const mergedRefs = mergeReferences(c.references, parsed.references);
    newReferencesAdded += mergedRefs.length - c.references.length;
    const model = parsed.is_bangla_body ? LOCAL_EXTRACT_BN_MODEL : LOCAL_EXTRACT_MODEL;
    if (parsed.is_bangla_body) extractedBangla++;
    else extractedEnglish++;

    return {
      ...c,
      memo_no: parsed.memo_no ?? c.memo_no,
      title_bn: parsed.subject_bn ?? c.title_bn,
      addressees: parsed.addressees.length > 0 ? parsed.addressees : c.addressees,
      signatory: parsed.signatory ?? c.signatory,
      body_en: parsed.body_en,
      body_original: parsed.body_original,
      summary_en: parsed.summary_en,
      key_points_en: parsed.key_points_en,
      references: mergedRefs,
      tags: c.tags.includes('full-text') ? c.tags : [...c.tags, 'full-text'],
      source: {
        ...c.source,
        pages,
      },
      pipeline: {
        ...c.pipeline,
        model,
        prompt_version: LOCAL_EXTRACT_PROMPT_VERSION,
        extracted_at: new Date().toISOString(),
        qa_warnings: [],
      },
    };
  };

  // Step A: Locally extract already-vaulted official PDFs (zero network requests)
  if (includeVaulted) {
    for (const [label, arr] of [
      ['bfiu', bfiuCatalog] as const,
      ['bb', bbCatalog] as const,
    ]) {
      for (let i = 0; i < arr.length; i++) {
        const c = arr[i];
        if (!c.source.sha256 || isRichExtractedModel(c.pipeline.model)) continue;
        const pdfFile = path.join(paths.publicPdfsDir, `${c.source.sha256}.pdf`);
        if (!fs.existsSync(pdfFile)) continue;
        vaultedScanned++;
        try {
          const buf = fs.readFileSync(pdfFile);
          const { pages, fullText } = await extractTextFromPdfBuffer(buf);
          const parsed = parseStructuredCircularText(fullText, c, departments);
          if (!parsed) {
            skippedGarbledOrEmpty++;
            continue;
          }
          arr[i] = applyExtracted(c, parsed, pages);
          vaultedExtracted++;
          extractedCount++;
          if (label === 'bfiu') bfiuDirty = true;
          else bbDirty = true;
        } catch {
          skippedGarbledOrEmpty++;
        }
      }
    }
  }

  // Step B: Politely fetch official PDFs from catalog (newest first)
  if (!vaultedOnly) {
    const candidates: Array<{ label: 'bfiu' | 'bb'; index: number; circular: Circular; url: string }> = [];
    for (const [label, arr] of [
      ['bfiu', bfiuCatalog] as const,
      ['bb', bbCatalog] as const,
    ]) {
      for (let i = 0; i < arr.length; i++) {
        const c = arr[i];
        if (isRichExtractedModel(c.pipeline.model)) continue;
        if (c.key.year < yearMin) continue;

        const enUrl = c.source.official_pdf_urls?.english;
        const bnUrl = c.source.official_pdf_urls?.bangla;
        const enValid = enUrl && enUrl.toLowerCase().split('?')[0].endsWith('.pdf') ? enUrl : null;
        const bnValid = bnUrl && bnUrl.toLowerCase().split('?')[0].endsWith('.pdf') ? bnUrl : null;

        let chosenUrl: string | null = null;
        if (lang === 'en') chosenUrl = enValid;
        else if (lang === 'bn') chosenUrl = !enValid ? bnValid : null;
        else chosenUrl = enValid ?? bnValid;

        if (!chosenUrl) continue;
        candidates.push({ label, index: i, circular: c, url: chosenUrl });
      }
    }
    candidates.sort((a, b) => b.circular.date_issued.localeCompare(a.circular.date_issued));

    for (const item of candidates.slice(0, limit)) {
      if (fetchedCount > 0 && delayMs > 0) await sleep(delayMs);
      fetchedCount++;
      try {
        const res = await fetchImpl(item.url, {
          headers: { 'User-Agent': CATALOG_USER_AGENT },
        });
        if (res.status === 403 || res.status === 429) {
          blocked = true;
          blockReason = `HTTP ${res.status} on ${item.url}`;
          break;
        }
        if (!res.ok) {
          failedCount++;
          continue;
        }
        const buf = Buffer.from(await res.arrayBuffer());
        if (!buf.subarray(0, 5).toString('ascii').startsWith('%PDF-')) {
          const headText = buf.subarray(0, 2048).toString('utf-8');
          if (WAF_PATTERN.test(headText)) {
            blocked = true;
            blockReason = `WAF/anti-bot response on ${item.url}`;
            break;
          }
          // Skip individual broken/redirect HTML links cleanly without aborting the batch
          skippedGarbledOrEmpty++;
          continue;
        }

        const { pages, fullText } = await extractTextFromPdfBuffer(buf);
        const parsed = parseStructuredCircularText(fullText, item.circular, departments);
        if (!parsed) {
          skippedGarbledOrEmpty++;
          continue;
        }
        if (item.label === 'bfiu') {
          bfiuCatalog[item.index] = applyExtracted(item.circular, parsed, pages);
          bfiuDirty = true;
        } else {
          bbCatalog[item.index] = applyExtracted(item.circular, parsed, pages);
          bbDirty = true;
        }
        extractedCount++;
      } catch {
        failedCount++;
      }
    }
  }

  if (bfiuDirty) writeJsonFile(bfiuPath, bfiuCatalog);
  if (bbDirty) writeJsonFile(bbPath, bbCatalog);

  if (bfiuDirty || bbDirty) {
    rebuildDerivedData(paths);
    syncStorageVault(paths);
  }

  return {
    vaultedScanned,
    vaultedExtracted,
    fetchedCount,
    extractedCount,
    extractedEnglish,
    extractedBangla,
    skippedGarbledOrEmpty,
    failedCount,
    blocked,
    blockReason,
    newReferencesAdded,
  };
}
