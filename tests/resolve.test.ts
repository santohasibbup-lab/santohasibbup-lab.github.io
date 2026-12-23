import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { resolveReferences } from '../pipeline/src/resolve.js';
import type { Circular, DepartmentDef } from '../pipeline/src/schema.js';

const departments = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'data', 'departments.json'), 'utf-8')
) as DepartmentDef[];

function makeCircular(overrides: Partial<Circular>): Circular {
  return {
    slug: 'fe-circular-03-2018',
    key: { family: 'FEPD', issuer: 'FE', type: 'circular', number: 3, year: 2018 },
    memo_no: null,
    title_en: 'Test circular',
    title_bn: null,
    date_issued: '2018-02-08',
    date_effective: null,
    original_language: 'bn',
    addressees: ['All ADs'],
    signatory: null,
    body_en: 'Body text',
    body_original: 'Body text',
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

describe('reference resolver', () => {
  it('resolves exact matches across department alias renaming (FE vs FEPD-1)', () => {
    const oldCirc = makeCircular({
      slug: 'fe-circular-03-2018',
      key: { family: 'FEPD', issuer: 'FE', type: 'circular', number: 3, year: 2018 },
      date_issued: '2018-02-08',
    });
    const newCirc = makeCircular({
      slug: 'fepd-1-circular-44-2026',
      key: { family: 'FEPD', issuer: 'FEPD-1', type: 'circular', number: 44, year: 2026 },
      date_issued: '2026-10-15',
      references: [
        {
          raw_text: 'এফই সার্কুলার নং-০৩, তারিখ: ০৮ ফেব্রুয়ারি ২০১৮',
          raw_text_en: 'FE Circular No. 03, dated 08 February 2018',
          relation: 'supersedes',
          target: { issuer: 'FE', type: 'circular', number: 3, year: 2018, date: '2018-02-08' },
          context_en: 'Supersedes FE Circular No. 03.',
          resolved_slug: null,
        },
      ],
    });

    const result = resolveReferences([newCirc, oldCirc], departments);
    const resolved = result.circulars.find((c) => c.slug === 'fepd-1-circular-44-2026')!;
    expect(resolved.references[0].resolved_slug).toBe('fe-circular-03-2018');
    expect(resolved.references[0].is_stub).toBe(false);
    expect(result.stubs).toHaveLength(0);
  });

  it('falls back to unique (family, type, number) when year is missing', () => {
    const oldCirc = makeCircular({
      slug: 'fe-circular-09-2017',
      key: { family: 'FEPD', issuer: 'FE', type: 'circular', number: 9, year: 2017 },
      date_issued: '2017-07-14',
    });
    const newCirc = makeCircular({
      slug: 'fe-circular-03-2018',
      references: [
        {
          raw_text: 'FE Circular No. 09',
          raw_text_en: 'FE Circular No. 09',
          relation: 'in_continuation_of',
          target: { issuer: 'FE', type: 'circular', number: 9, year: null, date: null },
          context_en: 'In continuation of FE Circular No. 09.',
          resolved_slug: null,
        },
      ],
    });

    const result = resolveReferences([newCirc, oldCirc], departments);
    const resolved = result.circulars.find((c) => c.slug === 'fe-circular-03-2018')!;
    expect(resolved.references[0].resolved_slug).toBe('fe-circular-09-2017');
    expect(resolved.references[0].match_note).toBe('unique-ftn');
  });

  it('adds a QA warning on cited date mismatch while keeping the link', () => {
    const oldCirc = makeCircular({
      slug: 'fe-circular-03-2018',
      date_issued: '2018-02-08',
    });
    const newCirc = makeCircular({
      slug: 'fepd-1-circular-44-2026',
      key: { family: 'FEPD', issuer: 'FEPD-1', type: 'circular', number: 44, year: 2026 },
      references: [
        {
          raw_text: 'FE Circular No. 03, dated 09 February 2018',
          raw_text_en: 'FE Circular No. 03, dated 09 February 2018',
          relation: 'supersedes',
          target: { issuer: 'FE', type: 'circular', number: 3, year: 2018, date: '2018-02-09' },
          context_en: 'Supersedes FE Circular No. 03.',
          resolved_slug: null,
        },
      ],
    });

    const result = resolveReferences([newCirc, oldCirc], departments);
    const resolved = result.circulars.find((c) => c.slug === 'fepd-1-circular-44-2026')!;
    expect(resolved.references[0].resolved_slug).toBe('fe-circular-03-2018');
    expect(resolved.pipeline.qa_warnings.some((w) => w.includes('date mismatch'))).toBe(true);
  });

  it('creates deterministic stub records for missing circulars', () => {
    const c = makeCircular({
      slug: 'fe-circular-03-2018',
      references: [
        {
          raw_text: 'এফই সার্কুলার নং-১৪, তারিখ: ১২ মে ২০০২',
          raw_text_en: 'FE Circular No. 14, dated 12 May 2002',
          relation: 'refers_to',
          target: { issuer: 'FE', type: 'circular', number: 14, year: 2002, date: '2002-05-12' },
          context_en: 'Refers to FE Circular No. 14.',
          resolved_slug: null,
        },
      ],
    });

    const result = resolveReferences([c], departments);
    expect(result.stubs).toHaveLength(1);
    expect(result.stubs[0].slug).toBe('stub-fepd-circular-14-2002');
    expect(result.stubs[0].citation_count).toBe(1);
    expect(result.circulars[0].references[0].is_stub).toBe(true);
  });

  it('keeps sibling wings distinct and disambiguates by exact wing and issue date', () => {
    const w1 = makeCircular({
      slug: 'brpd-1-circular-letter-05-2026',
      key: { family: 'BRPD', issuer: 'BRPD-1', type: 'circular-letter', number: 5, year: 2026 },
      date_issued: '2026-04-10',
    });
    const w2 = makeCircular({
      slug: 'brpd-2-circular-letter-05-2026',
      key: { family: 'BRPD', issuer: 'BRPD-2', type: 'circular-letter', number: 5, year: 2026 },
      date_issued: '2026-06-20',
    });
    const citer = makeCircular({
      slug: 'brpd-1-circular-letter-09-2026',
      key: { family: 'BRPD', issuer: 'BRPD-1', type: 'circular-letter', number: 9, year: 2026 },
      date_issued: '2026-07-01',
      references: [
        {
          raw_text: 'BRPD-2 Circular Letter No. 05',
          raw_text_en: 'BRPD-2 Circular Letter No. 05',
          relation: 'amends',
          target: { family: 'BRPD', issuer: 'BRPD-2', type: 'circular-letter', number: 5, year: 2026, date: '2026-06-20' },
          context_en: 'Amends BRPD-2 Circular Letter No. 05.',
          resolved_slug: null,
        },
        {
          raw_text: 'BRPD Circular Letter No. 05 dated 10 April 2026',
          raw_text_en: 'BRPD Circular Letter No. 05 dated 10 April 2026',
          relation: 'refers_to',
          target: { family: 'BRPD', issuer: 'BRPD', type: 'circular-letter', number: 5, year: 2026, date: '2026-04-10' },
          context_en: 'Refers to BRPD-1 issued 10 April 2026.',
          resolved_slug: null,
        },
      ],
    });

    const result = resolveReferences([citer, w1, w2], departments);
    const out = result.circulars.find((c) => c.slug === 'brpd-1-circular-letter-09-2026')!;
    expect(out.references[0].resolved_slug).toBe('brpd-2-circular-letter-05-2026');
    expect(out.references[1].resolved_slug).toBe('brpd-1-circular-letter-05-2026');
  });

  it('resolves historical department renames (FCRPD->DFIM, STD->SD, AML->BFIU)', () => {
    const dfim = makeCircular({
      slug: 'dfim-circular-01-2025',
      key: { family: 'DFIM', issuer: 'DFIM', type: 'circular', number: 1, year: 2025 },
      date_issued: '2025-02-01',
    });
    const fcrpd = makeCircular({
      slug: 'fcrpd-circular-04-2026',
      key: { family: 'DFIM', issuer: 'FCRPD', type: 'circular', number: 4, year: 2026 },
      date_issued: '2026-05-01',
      references: [
        {
          raw_text: 'DFIM Circular No. 01/2025',
          raw_text_en: 'DFIM Circular No. 01/2025',
          relation: 'amends',
          target: { family: 'DFIM', issuer: 'DFIM', type: 'circular', number: 1, year: 2025, date: null },
          context_en: 'Amends DFIM Circular No. 01/2025.',
          resolved_slug: null,
        },
      ],
    });
    const res = resolveReferences([fcrpd, dfim], departments);
    expect(res.circulars[0].references[0].resolved_slug).toBe('dfim-circular-01-2025');
  });
});
