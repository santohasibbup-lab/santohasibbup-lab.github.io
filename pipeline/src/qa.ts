import fs from 'node:fs';
import path from 'node:path';
import { banglaToWesternDigits, extractCitationMentions } from './citation.js';
import type { Circular, DepartmentDef, QaReport } from './schema.js';
import { parseCitationText } from './citation.js';

function extractSignificantNumbers(text: string): Set<string> {
  const normalized = banglaToWesternDigits(text).replace(/,/g, '');
  const matches = normalized.match(/\d+(?:\.\d+)?/g) ?? [];
  const nums = new Set<string>();
  for (const m of matches) {
    // Strip leading zeros for comparison ("03" vs "3", keep decimals intact)
    if (m.includes('.')) {
      nums.add(String(parseFloat(m)));
    } else {
      const stripped = m.replace(/^0+/, '') || '0';
      // Skip single-digit list indices? Keep them only if >= 2 chars or percentages/context
      if (stripped.length >= 2 || Number(stripped) >= 1) {
        nums.add(stripped);
      }
    }
  }
  return nums;
}

function countWords(text: string): number {
  return text
    .replace(/[#*_`|>\-\[\]()]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function runCircularQa(circular: Circular, departments: DepartmentDef[] = []): string[] {
  const warnings: string[] = [];

  const isCatalogEntry =
    circular.pipeline.model === 'official-bb-catalog' ||
    circular.pipeline.model === 'official-bb-portal' ||
    circular.pipeline.model === 'official-bfiu-catalog' ||
    circular.pipeline.model === 'official-bfiu-portal' ||
    circular.pipeline.model === 'local-pdf-extract';

  if (isCatalogEntry) {
    return warnings;
  }

  // 1. Page coverage check
  const origWords = countWords(circular.body_original);
  const enWords = countWords(circular.body_en);
  if (enWords < 10) {
    warnings.push(`Very short English body (${enWords} words) for ${circular.source.pages}-page PDF.`);
  }
  if (circular.source.pages > 1 && enWords < circular.source.pages * 40) {
    warnings.push(
      `Low text coverage: ${enWords} English words across ${circular.source.pages} pages (possible missed page).`
    );
  }

  // 2. Length ratio check (detects accidental summarization of Bangla source)
  if (origWords >= 30 && enWords / origWords < 0.65) {
    const ratio = (enWords / origWords).toFixed(2);
    warnings.push(
      `Translation length ratio is low (${ratio}: ${enWords} EN words vs ${origWords} original words) — check for summarization or omitted clauses.`
    );
  }

  // 3. Numeral preservation check (every significant number in original should appear in English)
  if (circular.original_language !== 'en' || circular.body_original.trim() !== circular.body_en.trim()) {
    const origNums = extractSignificantNumbers(circular.body_original);
    const enNums = extractSignificantNumbers(
      `${circular.title_en} ${circular.date_issued} ${circular.memo_no ?? ''} ${circular.body_en}`
    );
    const missingNums: string[] = [];
    for (const num of origNums) {
      if (!enNums.has(num)) {
        // Ignore single-digit numbers that often convert to words (e.g. "one", "two") or clause letters
        if (num.length >= 2 || num.includes('.')) {
          missingNums.push(num);
        }
      }
    }
    if (missingNums.length > 0) {
      const sample = missingNums.slice(0, 10).join(', ');
      const extra = missingNums.length > 10 ? ` (+${missingNums.length - 10} more)` : '';
      warnings.push(`Missing numerals in English translation: ${sample}${extra}.`);
    }
  }

  // 4. Reference completeness check
  const mentioned = extractCitationMentions(circular.body_original);
  if (mentioned.length > 0 && departments.length > 0) {
    const knownRefKeys = new Set<string>();
    // Include the circular's own identity so self-headers are not flagged as missed citations
    knownRefKeys.add(`${circular.key.family}:${circular.key.type}:${circular.key.number}`);
    for (const ref of circular.references) {
      const parsed = parseCitationText(ref.raw_text, departments);
      const fam = ref.target.family ?? parsed.family ?? '';
      const num = ref.target.number ?? parsed.number;
      if (fam && num !== null) {
        knownRefKeys.add(`${fam}:${parsed.type}:${num}`);
      }
      if (num !== null) {
        knownRefKeys.add(`NUM:${num}`);
      }
    }

    const missed: string[] = [];
    for (const mention of mentioned) {
      const parsed = parseCitationText(mention, departments);
      if (parsed.number === null) continue;
      const key = `${parsed.family ?? ''}:${parsed.type}:${parsed.number}`;
      const isSelf =
        parsed.family === circular.key.family &&
        parsed.number === circular.key.number &&
        parsed.type === circular.key.type;
      if (!isSelf && !knownRefKeys.has(key) && !knownRefKeys.has(`NUM:${parsed.number}`)) {
        missed.push(mention);
      }
    }
    if (missed.length > 0) {
      warnings.push(`Possible missed citation(s) not in references[]: ${missed.join('; ')}.`);
    }
  }

  return warnings;
}

export function buildQaReport(circulars: Circular[]): QaReport {
  const entries = circulars
    .map((c) => ({
      slug: c.slug,
      title_en: c.title_en,
      warnings: c.pipeline.qa_warnings ?? [],
      human_reviewed: c.pipeline.human_reviewed ?? false,
      model: c.pipeline.model,
    }))
    .sort((a, b) => b.warnings.length - a.warnings.length || a.slug.localeCompare(b.slug));

  const circularsWithWarnings = entries.filter((e) => e.warnings.length > 0).length;
  const totalWarnings = entries.reduce((sum, e) => sum + e.warnings.length, 0);

  return {
    generated_at: new Date().toISOString(),
    total_circulars: circulars.length,
    circulars_with_warnings: circularsWithWarnings,
    total_warnings: totalWarnings,
    entries,
  };
}

export function writeQaReport(circulars: Circular[], outPath: string): QaReport {
  const report = buildQaReport(circulars);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2), 'utf-8');
  return report;
}
