import fs from 'node:fs';
import path from 'node:path';
import {
  CATALOG_USER_AGENT,
  getBbCatalogPath,
  getBfiuCatalogPath,
} from './catalog.js';
import {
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
export const LOCAL_EXTRACT_PROMPT_VERSION = 'pdf-text-v1';

export function isGarbledLegacyBangla(text: string): boolean {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length < 80) return true;

  const bijoyHits = (cleaned.match(BIJOY_GLYPH_RE) ?? []).length;
  const bnHits = (cleaned.match(UNICODE_BANGLA_RE) ?? []).length;
  const asciiHits = (cleaned.match(ASCII_LETTER_RE) ?? []).length;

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
  const wordChars = bnHits + asciiHits + (cleaned.match(/[0-9]/g) ?? []).length;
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
}

function isPageFooterLine(line: string): boolean {
  const t = line.trim();
  if (!t) return true;
  if (/^page\s+\d+(?:\s+of\s+\d+)?$/i.test(t)) return true;
  if (/^[-–—]?\s*\d{1,3}\s*[-–—]?$/.test(t)) return true;
  if (/^\d{1,3}\s*\/\s*\d{1,3}$/.test(t)) return true;
  return false;
}

function reconstructPageLines(items: PdfTextItem[]): string {
  const nonEmpty = items.filter((it) => it.str.length > 0);
  if (nonEmpty.length === 0) return '';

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
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    row.items.sort((a, b) => a.x - b.x);
    let line = '';
    for (let j = 0; j < row.items.length; j++) {
      const curr = row.items[j];
      if (j > 0) {
        const prev = row.items[j - 1];
        const prevEnd = prev.x + (prev.width || 0);
        const dx = curr.x - prevEnd;
        const needsSpace =
          !/\s$/.test(line) &&
          !/^\s/.test(curr.str) &&
          (dx > 2.2 || (dx > 0.5 && /[A-Za-z0-9.,:;)]$/.test(line) && /^[A-Za-z0-9(]/.test(curr.str)));
        if (needsSpace) line += ' ';
      }
      line += curr.str;
    }
    const trimmed = line.replace(/\s+/g, ' ').trim();
    if (!trimmed || isPageFooterLine(trimmed)) continue;

    if (outLines.length > 0 && i > 0) {
      const gap = rows[i - 1].y - row.y;
      if (gap > paragraphThreshold) {
        outLines.push('');
      }
    }
    outLines.push(trimmed);
  }

  return outLines.join('\n');
}

export async function extractTextFromPdfBuffer(
  buffer: Buffer
): Promise<{ pages: number; pageTexts: string[]; fullText: string }> {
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
        });
      }
      pageTexts.push(reconstructPageLines(items));
    }
    const fullText = pageTexts.filter(Boolean).join('\n\n');
    return { pages: doc.numPages, pageTexts, fullText };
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
  body_en: string;
  body_original: string;
  signatory: Signatory | null;
  summary_en: string;
  key_points_en: string[];
  references: Reference[];
}

function detectRelationFromContext(context: string): RelationType {
  if (/\b(?:cancel(?:l?ation|ed|s)?|repeal(?:ed|s)?|withdraw(?:n|s|al)?|rescind(?:ed|s)?)\b/i.test(context)) {
    return 'repeals';
  }
  if (/\b(?:supersed(?:e|ed|es|ing)|replac(?:e|ed|es|ing))\b/i.test(context)) {
    return 'supersedes';
  }
  if (/\bpartial(?:ly)?\s+(?:amend|modif|revis)/i.test(context)) {
    return 'partially_amends';
  }
  if (/\b(?:amend(?:ment|ed|ing|s)?|modif(?:y|ication|ied|ies)|revis(?:e|ed|ion|es))\b/i.test(context)) {
    return 'amends';
  }
  if (/\b(?:in\s+continuation\s+of|continuation|exten(?:sion|d|ded|ds))\b/i.test(context)) {
    return 'in_continuation_of';
  }
  if (/\b(?:clarif(?:y|ication|ied|ies))\b/i.test(context)) {
    return 'clarifies';
  }
  if (/\b(?:consolidat(?:e|ed|ion|es))\b/i.test(context)) {
    return 'consolidates';
  }
  return 'refers_to';
}

function extractBodyReferences(
  bodyText: string,
  circular: Circular,
  departments: DepartmentDef[]
): Reference[] {
  const flat = bodyText.replace(/\s+/g, ' ').trim();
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

  // Split into rough sentences to capture surrounding context & relation verb
  const sentences = flat.split(/(?<=[.!?])\s+/);

  for (const mention of mentions) {
    const parsed = parseCitationText(mention, departments);
    if (!parsed.family || parsed.number === null) continue;

    // Also try to pull a date immediately following the mention (e.g. ", dated July 31, 2025")
    const idx = flat.toLowerCase().indexOf(mention.toLowerCase());
    let enrichedRaw = mention;
    let dateIso = parsed.date;
    let year = parsed.year;
    let context = mention;

    if (idx !== -1) {
      const tail = flat.slice(idx, Math.min(flat.length, idx + mention.length + 60));
      const dateMatch = tail.match(
        /^.{0,120}?[,;]?\s*(?:dated|date|dt\.?)\s*[:;]?\s*((?:\d{1,2}[./-]\d{1,2}[./-]\d{2,4})|(?:\d{1,2}(?:st|nd|rd|th)?\s+[A-Za-z]+,?\s+(?:19|20)\d{2})|(?:[A-Za-z]+\s+\d{1,2}(?:st|nd|rd|th)?,?\s+(?:19|20)\d{2}))/i
      );
      if (dateMatch) {
        const reparsed = parseCitationText(`${mention}, dated ${dateMatch[1]}`, departments);
        if (reparsed.date) dateIso = reparsed.date;
        if (reparsed.year) year = reparsed.year;
        enrichedRaw = `${mention}, dated ${dateMatch[1]}`;
      }

      const matchingSentence = sentences.find((s) =>
        s.toLowerCase().includes(mention.toLowerCase())
      );
      if (matchingSentence) {
        context = matchingSentence.length > 280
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
  for (const line of topLines.slice(0, 18)) {
    const clean = line.trim();
    if (!clean) continue;
    const explicit = clean.match(
      /^(?:Memo|Ref(?:erence)?|Circular\s*Ref|স্মারক)\s*(?:No\.?|নং)?\s*[:\-–—.]?\s*([A-Za-z0-9()/\-.,\s]{6,60})/i
    );
    if (explicit) {
      const val = explicit[1].split(/\s{2,}|\s+(?:Date|Dated)\b/i)[0].trim().replace(/[,;.]$/, '');
      if (val.length >= 6 && /\d/.test(val)) return val;
    }
    const bbCode = clean.match(
      /\b([A-Z]{2,8}(?:-\d)?\([^)]+\)[\w()./\-]{0,20}\/\d[\w()./\-]{2,40})/
    );
    if (bbCode) return bbCode[1].replace(/[,;.]$/, '');
  }
  return null;
}

function extractAddressees(lines: string[], circular: Circular): string[] {
  let start = -1;
  let end = -1;
  for (let i = 0; i < Math.min(lines.length, 45); i++) {
    const l = lines[i].trim();
    if (!l) continue;
    if (
      start === -1 &&
      /^(?:To\s*:?|Head\s+Offices\s*\/|Principal\s+Offices?\b|Managing\s+Directors?\b|Chief\s+Executive\s+Officers?\b|All\s+(?:Scheduled\s+Banks|Authorized\s+Dealers|Financial\s+Institutions|Finance\s+Companies|Reporting\s+Organizations)\b)/i.test(l)
    ) {
      start = i;
      continue;
    }
    if (start !== -1 && /^(?:Dear\s+Sir|Sir\b|Madam\b|Subject\s*:|Sub\s*:)/i.test(l)) {
      end = i;
      break;
    }
    if (start !== -1 && i - start >= 8) {
      end = i;
      break;
    }
  }
  if (start === -1) return circular.addressees;
  const slice = lines
    .slice(start, end === -1 ? start + 4 : end)
    .map((l) => l.replace(/^To\s*:?\s*/i, '').trim())
    .filter(
      (l) =>
        l &&
        !/^(?:Bangladesh|Dhaka|Motijheel|Head\s+Office$|www\.|website:|Date\s*:|[-_]{4,}|\d{1,2}\s+[A-Za-z]+\s+\d{4})/i.test(l) &&
        !/Circular\s+(?:Letter\s+)?No\./i.test(l)
    );
  return slice.length > 0 ? slice : circular.addressees;
}

function extractSubject(lines: string[]): string | null {
  for (let i = 0; i < Math.min(lines.length, 45); i++) {
    const l = lines[i].trim();
    const m = l.match(/^(?:Subject|Sub)\s*[:\-–—.]\s*(.+)$/i);
    if (!m) continue;
    const parts = [m[1].trim()];
    for (let j = i + 1; j < Math.min(lines.length, i + 4); j++) {
      const next = lines[j].trim();
      if (!next) break;
      if (/^(?:Dear\s+Sir|Sir\b|Madam\b|Please\s+refer|With\s+reference|1\.|01\.|To\s+facilitate|In\s+terms)/i.test(next)) break;
      parts.push(next);
    }
    return parts.join(' ').replace(/\s+/g, ' ').replace(/\.$/, '').trim();
  }
  return null;
}

const DESIGNATION_RE =
  /\b(Head\s+of\s+BFIU|Executive\s+Director|Additional\s+Director|Joint\s+Director|Deputy\s+Director|Assistant\s+Director|General\s+Manager|Deputy\s+General\s+Manager|Senior\s+System\s+Analyst|Director)\b/i;

function extractSignatory(lines: string[]): { signatory: Signatory | null; cutoffIndex: number } {
  let signIdx = -1;
  for (let i = lines.length - 1; i >= Math.max(0, lines.length - 30); i--) {
    const l = lines[i].trim();
    if (/^(?:Yours\s+faithfully|Sincerely\s+yours|Yours\s+sincerely|With\s+regards)[,.]?$/i.test(l)) {
      signIdx = i;
      break;
    }
  }
  if (signIdx === -1) return { signatory: null, cutoffIndex: lines.length };

  const tail = lines
    .slice(signIdx + 1)
    .map((l) => l.trim())
    .filter((l) => l && !/^(?:Sd\/?-?|Signature|\(Sd\/?-?\))$/i.test(l));

  let name = '';
  let designation = '';
  for (const t of tail.slice(0, 6)) {
    if (/^(?:Copy\s+(?:for|to)|Distribution|Phone|Tel|Email|Fax|Web|Enclosure|Encl)/i.test(t)) break;
    if (!designation && DESIGNATION_RE.test(t)) {
      designation = t;
      continue;
    }
    if (!name && t.length >= 3 && t.length <= 60 && !/\d{5}/.test(t) && !/Bangladesh Bank/i.test(t)) {
      name = t.replace(/^[(\s]+|[)\s]+$/g, '');
    }
  }

  const signatory = name || designation
    ? { name: name || 'Authorized Signatory', designation: designation || 'Bangladesh Bank' }
    : null;
  return { signatory, cutoffIndex: signIdx };
}

function formatBodyMarkdown(rawLines: string[]): string {
  const cleanedLines = rawLines
    .map((l) => l.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trimEnd());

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
    // Skip boilerplate closing/copy headers
    if (/^(?:Copy\s+forwarded\s+for|Please\s+acknowledge\s+receipt)/i.test(line)) {
      flush();
      blocks.push(line);
      continue;
    }
    // Numbered clause start: "01.", "1.", "2.1", "2.1.1"
    const numClause = line.match(/^(\d{1,2}(?:\.\d{1,2}){0,2})[.)]\s+(.+)$/);
    if (numClause) {
      flush();
      para.push(`**${numClause[1]}.** ${numClause[2]}`);
      continue;
    }
    // Lettered / roman sub-clause: "(a)", "(b)", "(i)", "(ii)"
    const subClause = line.match(/^(\([a-z]{1,3}\)|\([ivx]{1,4}\)|[a-z]\))\s+(.+)$/i);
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

function buildExtractiveSummary(bodyMd: string, fallbackTitle: string): { summary: string; keyPoints: string[] } {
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

  const opening = plainBlocks[0] ?? fallbackTitle;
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

  const lines = normalized.split('\n');
  const memoNo = extractMemoNo(lines);
  const addressees = extractAddressees(lines, circular);
  const subject = extractSubject(lines);
  const { signatory, cutoffIndex } = extractSignatory(lines);

  // Locate body start after salutation or subject line
  let bodyStart = 0;
  for (let i = 0; i < Math.min(lines.length, 50); i++) {
    const l = lines[i].trim();
    if (/^(?:Dear\s+Sir(?:\s*\(?s?\)?)?|Sir\s*\/?\s*Madam|Madam\s*\/?\s*Sir)[,:]?$/i.test(l)) {
      bodyStart = i + 1;
      break;
    }
    if (/^(?:Subject|Sub)\s*[:\-–—.]/i.test(l)) {
      // Skip wrapped subject lines
      let j = i + 1;
      while (j < lines.length && lines[j].trim() && !/^(?:Dear|Please|With\s+reference|1\.|01\.|In\s+terms)/i.test(lines[j].trim()) && j - i < 4) {
        j++;
      }
      bodyStart = j;
    }
  }

  const bodySlice = lines.slice(bodyStart, Math.max(bodyStart, cutoffIndex));
  const bodyMd = formatBodyMarkdown(bodySlice.length >= 2 ? bodySlice : lines.slice(0, cutoffIndex));
  const wordCount = bodyMd.split(/\s+/).filter(Boolean).length;
  if (wordCount < 30) return null;

  const { summary, keyPoints } = buildExtractiveSummary(bodyMd, circular.title_en);
  const references = extractBodyReferences(bodyMd, circular, departments);

  return {
    memo_no: memoNo,
    addressees,
    subject,
    body_en: bodyMd,
    body_original: bodyMd,
    signatory,
    summary_en: summary,
    key_points_en: keyPoints,
    references,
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
  const includeVaulted = options.includeVaulted !== false;
  const vaultedOnly = Boolean(options.vaultedOnly);
  const fetchImpl = options.fetchImpl ?? fetch;
  const delayMs = options.delayMs ?? 400;
  const departments = loadDepartments(paths);

  const bfiuPath = getBfiuCatalogPath(paths);
  const bbPath = getBbCatalogPath(paths);
  const bfiuCatalog = readJsonFile<Circular[]>(bfiuPath, []);
  const bbCatalog = readJsonFile<Circular[]>(bbPath, []);

  let vaultedScanned = 0;
  let vaultedExtracted = 0;
  let fetchedCount = 0;
  let extractedCount = 0;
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
    return {
      ...c,
      memo_no: parsed.memo_no ?? c.memo_no,
      addressees: parsed.addressees.length > 0 ? parsed.addressees : c.addressees,
      signatory: parsed.signatory ?? c.signatory,
      body_en: parsed.body_en,
      body_original: parsed.body_original,
      summary_en: parsed.summary_en,
      key_points_en: parsed.key_points_en,
      references: mergedRefs,
      source: {
        ...c.source,
        pages,
      },
      pipeline: {
        ...c.pipeline,
        model: LOCAL_EXTRACT_MODEL,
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
        if (!c.source.sha256 || c.pipeline.model === LOCAL_EXTRACT_MODEL) continue;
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

  // Step B: Politely fetch English official PDFs from catalog (newest first)
  if (!vaultedOnly) {
    const candidates: Array<{ label: 'bfiu' | 'bb'; index: number; circular: Circular; url: string }> = [];
    for (const [label, arr] of [
      ['bfiu', bfiuCatalog] as const,
      ['bb', bbCatalog] as const,
    ]) {
      for (let i = 0; i < arr.length; i++) {
        const c = arr[i];
        if (c.pipeline.model === LOCAL_EXTRACT_MODEL) continue;
        if (c.key.year < yearMin) continue;
        const enUrl = c.source.official_pdf_urls?.english;
        if (!enUrl || !enUrl.toLowerCase().split('?')[0].endsWith('.pdf')) continue;
        candidates.push({ label, index: i, circular: c, url: enUrl });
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
    skippedGarbledOrEmpty,
    failedCount,
    blocked,
    blockReason,
    newReferencesAdded,
  };
}
