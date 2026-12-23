import { describe, expect, it } from 'vitest';
import { buildGraph } from '../pipeline/src/graph.js';
import type { Circular, StubRecord } from '../pipeline/src/schema.js';

function makeCirc(slug: string, number: number, year: number, refs: Circular['references'] = []): Circular {
  return {
    slug,
    key: { family: 'FEPD', issuer: 'FEPD', type: 'circular', number, year },
    memo_no: null,
    title_en: `Circular ${number}/${year}`,
    title_bn: null,
    date_issued: `${year}-01-01`,
    date_effective: null,
    original_language: 'en',
    addressees: [],
    signatory: null,
    body_en: 'Body',
    body_original: 'Body',
    summary_en: 'Summary',
    key_points_en: [],
    annexures: [],
    topics: [],
    tags: [],
    applies_to: [],
    references: refs,
    status: 'active',
    source: { sha256: slug, pdf_path: `/pdfs/${slug}.pdf`, original_filename: `${slug}.pdf`, pages: 1 },
    pipeline: { model: 'mock', prompt_version: '1.0.0', extracted_at: '2026-01-01T00:00:00Z', qa_warnings: [], human_reviewed: false },
  };
}

describe('graph builder', () => {
  it('computes reverse edges, statuses, and multi-hop lineage', () => {
    const a = makeCirc('a', 3, 2026, [
      {
        raw_text: 'B',
        raw_text_en: 'B',
        relation: 'supersedes',
        target: { issuer: 'FEPD', type: 'circular', number: 2, year: 2018, date: null },
        context_en: 'Supersedes B.',
        resolved_slug: 'b',
        is_stub: false,
      },
    ]);
    const b = makeCirc('b', 2, 2018, [
      {
        raw_text: 'C',
        raw_text_en: 'C',
        relation: 'in_continuation_of',
        target: { issuer: 'FEPD', type: 'circular', number: 1, year: 2017, date: null },
        context_en: 'Continues C.',
        resolved_slug: 'c',
        is_stub: false,
      },
    ]);
    const c = makeCirc('c', 1, 2017, [
      {
        raw_text: 'D',
        raw_text_en: 'D',
        relation: 'refers_to',
        target: { issuer: 'FEPD', type: 'circular', number: 9, year: 2002, date: null },
        context_en: 'Refers to D.',
        resolved_slug: 'stub-d',
        is_stub: true,
      },
    ]);
    const stubD: StubRecord = {
      slug: 'stub-d',
      family: 'FEPD',
      issuer: 'FE',
      type: 'circular',
      number: 9,
      year: 2002,
      date: null,
      raw_texts: ['D'],
      raw_texts_en: ['D'],
      cited_by: [{ slug: 'c', label: 'FEPD Circular No. 01 (2017)', relation: 'refers_to', context_en: 'Refers to D.', date_issued: '2017-01-01' }],
      citation_count: 1,
    };

    const g = buildGraph([a, b, c], [stubD]);
    expect(g.statuses.a).toBe('active');
    expect(g.statuses.b).toBe('superseded');
    expect(g.statuses.c).toBe('active');
    expect(g.statuses['stub-d']).toBe('unknown');

    expect(g.incoming.b).toHaveLength(1);
    expect(g.incoming.b[0].from).toBe('a');
    expect(g.incoming.b[0].relation).toBe('supersedes');

    // Lineage of B includes successor A, self B, ancestor C, and stub D
    expect(g.lineage.b.map((x) => x.slug)).toEqual(['a', 'b', 'c', 'stub-d']);
  });

  it('handles cycles safely without infinite recursion', () => {
    const x = makeCirc('x', 1, 2020, [
      {
        raw_text: 'Y',
        raw_text_en: 'Y',
        relation: 'amends',
        target: { issuer: 'FEPD', type: 'circular', number: 2, year: 2020, date: null },
        context_en: 'Amends Y.',
        resolved_slug: 'y',
      },
    ]);
    const y = makeCirc('y', 2, 2020, [
      {
        raw_text: 'X',
        raw_text_en: 'X',
        relation: 'amends',
        target: { issuer: 'FEPD', type: 'circular', number: 1, year: 2020, date: null },
        context_en: 'Amends X.',
        resolved_slug: 'x',
      },
    ]);

    const g = buildGraph([x, y], []);
    expect(g.statuses.x).toBe('amended');
    expect(g.statuses.y).toBe('amended');
    expect(g.lineage.x.length).toBeGreaterThanOrEqual(2);
  });

  it('prioritizes repealed over superseded and amended', () => {
    const base = makeCirc('base', 1, 2015);
    const am = makeCirc('am', 2, 2016, [
      { raw_text: 'base', raw_text_en: 'base', relation: 'amends', target: { issuer: 'FEPD', type: 'circular', number: 1, year: 2015, date: null }, context_en: '', resolved_slug: 'base' },
    ]);
    const sup = makeCirc('sup', 3, 2018, [
      { raw_text: 'base', raw_text_en: 'base', relation: 'supersedes', target: { issuer: 'FEPD', type: 'circular', number: 1, year: 2015, date: null }, context_en: '', resolved_slug: 'base' },
    ]);
    const rep = makeCirc('rep', 4, 2020, [
      { raw_text: 'base', raw_text_en: 'base', relation: 'repeals', target: { issuer: 'FEPD', type: 'circular', number: 1, year: 2015, date: null }, context_en: '', resolved_slug: 'base' },
    ]);

    const g = buildGraph([base, am, sup, rep], []);
    expect(g.statuses.base).toBe('repealed');
  });

  it('prevents sample-fixture incoming edges from mutating status of real official circulars', () => {
    const official = {
      ...makeCirc('official', 3, 2018),
      pipeline: { model: 'official-bb-portal', prompt_version: 'bb-live-v1', extracted_at: '2026-01-01T00:00:00Z', qa_warnings: [], human_reviewed: false },
    };
    const fixture = {
      ...makeCirc('fixture', 44, 2026, [
        { raw_text: 'official', raw_text_en: 'official', relation: 'supersedes' as const, target: { issuer: 'FEPD', type: 'circular', number: 3, year: 2018, date: null }, context_en: '', resolved_slug: 'official' },
      ]),
      pipeline: { model: 'sample-fixture', prompt_version: 'fixture-v1', extracted_at: '2026-01-01T00:00:00Z', qa_warnings: [], human_reviewed: false },
    };
    const g = buildGraph([official, fixture], []);
    expect(g.statuses.official).toBe('active');
  });
});
