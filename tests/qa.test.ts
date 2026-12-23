import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { runCircularQa } from '../pipeline/src/qa.js';
import type { Circular, DepartmentDef } from '../pipeline/src/schema.js';

const departments = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'data', 'departments.json'), 'utf-8')
) as DepartmentDef[];

function makeCircular(overrides: Partial<Circular>): Circular {
  return {
    slug: 'fe-circular-03-2018',
    key: { family: 'FEPD', issuer: 'FE', type: 'circular', number: 3, year: 2018 },
    memo_no: null,
    title_en: 'Cash incentive circular',
    title_bn: null,
    date_issued: '2018-02-08',
    date_effective: null,
    original_language: 'bn',
    addressees: ['All ADs'],
    signatory: null,
    body_en: 'Authorized Dealer banks shall provide 10% cash incentive on eligible software exports within 180 days.',
    body_original: 'অনুমোদিত ডিলার ব্যাংকসমূহ যোগ্য সফটওয়্যার রপ্তানির বিপরীতে ১৮০ দিনের মধ্যে ১০% হারে নগদ সহায়তা প্রদান করবে।',
    summary_en: 'Summary',
    key_points_en: [],
    annexures: [],
    topics: [],
    tags: [],
    applies_to: [],
    references: [],
    status: 'active',
    source: { sha256: 'abc', pdf_path: '/pdfs/abc.pdf', original_filename: 'a.pdf', pages: 1 },
    pipeline: { model: 'mock', prompt_version: '1.0.0', extracted_at: '2026-01-01T00:00:00Z', qa_warnings: [], human_reviewed: false },
    ...overrides,
  };
}

describe('QA checks', () => {
  it('passes clean literal translation with matching numerals', () => {
    const warnings = runCircularQa(makeCircular({}), departments);
    expect(warnings).toHaveLength(0);
  });

  it('flags missing numerals when Bangla numbers disappear in English', () => {
    const warnings = runCircularQa(
      makeCircular({
        body_en: 'Authorized Dealer banks shall provide cash incentive on eligible software exports soon.',
      }),
      departments
    );
    expect(warnings.some((w) => w.includes('Missing numerals'))).toBe(true);
    expect(warnings.some((w) => w.includes('180'))).toBe(true);
    expect(warnings.some((w) => w.includes('10'))).toBe(true);
  });

  it('flags suspiciously short English translations (summarization)', () => {
    const longOriginal = 'অনুমোদিত ডিলার ব্যাংকসমূহ '.repeat(25) + '১০% ১৮০';
    const warnings = runCircularQa(
      makeCircular({
        body_original: longOriginal,
        body_en: 'Short summary 10% within 180 days for banks and exporters.',
      }),
      departments
    );
    expect(warnings.some((w) => w.includes('length ratio'))).toBe(true);
  });

  it('flags missed citations present in original text', () => {
    const warnings = runCircularQa(
      makeCircular({
        body_original: 'এফই সার্কুলার নং-১৪, তারিখ: ১২ মে ২০০২ অনুসরণ করে ১০% নগদ সহায়তা ১৮০ দিনের মধ্যে প্রদান করতে হবে।',
        body_en: 'Following FE Circular No. 14 dated 12 May 2002, 10% cash incentive shall be provided within 180 days.',
        references: [],
      }),
      departments
    );
    expect(warnings.some((w) => w.includes('missed citation'))).toBe(true);
  });

  it('skips translation-ratio warnings for official-bb-portal catalog records', () => {
    const warnings = runCircularQa(
      makeCircular({
        body_original: 'Short portal metadata',
        body_en: 'Short',
        pipeline: {
          model: 'official-bb-portal',
          prompt_version: 'bb-live-v1',
          extracted_at: '2026-12-23T00:00:00.000Z',
          qa_warnings: [],
          human_reviewed: false,
        },
      }),
      departments
    );
    expect(warnings).toHaveLength(0);
  });
});
