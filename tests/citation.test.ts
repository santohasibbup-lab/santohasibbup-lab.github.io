import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  banglaToWesternDigits,
  buildSlug,
  buildStubSlug,
  extractCitationMentions,
  normalizeDepartment,
  normalizeType,
  parseCitationText,
  parseDateString,
} from '../pipeline/src/citation.js';
import type { DepartmentDef } from '../pipeline/src/schema.js';

const departments = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'data', 'departments.json'), 'utf-8')
) as DepartmentDef[];

describe('citation normalizer', () => {
  it('converts Bangla digits to Western digits', () => {
    expect(banglaToWesternDigits('এফই সার্কুলার নং-০৩, তারিখ: ০৮ ফেব্রুয়ারি ২০১৮')).toBe(
      'এফই সার্কুলার নং-03, তারিখ: 08 ফেব্রুয়ারি 2018'
    );
    expect(banglaToWesternDigits('২০২৬')).toBe('2026');
  });

  it('parses ISO, DD/MM/YYYY, English month, Bangla month, and partial dates', () => {
    expect(parseDateString('2026-10-15')).toEqual({ iso: '2026-10-15', year: 2026 });
    expect(parseDateString('08/02/2018')).toEqual({ iso: '2018-02-08', year: 2018 });
    expect(parseDateString('February 08, 2018')).toEqual({ iso: '2018-02-08', year: 2018 });
    expect(parseDateString('০৮ ফেব্রুয়ারি ২০১৮')).toEqual({ iso: '2018-02-08', year: 2018 });
    expect(parseDateString('১২ মে ২০০২')).toEqual({ iso: '2002-05-12', year: 2002 });
    expect(parseDateString('08, 2018')).toEqual({ iso: null, year: 2018 });
  });

  it('normalizes historical and Bangla department aliases', () => {
    expect(normalizeDepartment('FE', departments)).toEqual({ family: 'FEPD', issuer: 'FE' });
    expect(normalizeDepartment('FEPD-1', departments)).toEqual({ family: 'FEPD', issuer: 'FEPD-1' });
    expect(normalizeDepartment('এফই', departments)?.family).toBe('FEPD');
    expect(normalizeDepartment('এফইপিডি-১', departments)?.family).toBe('FEPD');
    expect(normalizeDepartment('বৈদেশিক মুদ্রা নীতি বিভাগ', departments)?.family).toBe('FEPD');
    expect(normalizeDepartment('BCD', departments)?.family).toBe('BRPD');
    expect(normalizeDepartment('বিআরপিডি', departments)?.family).toBe('BRPD');
  });

  it('normalizes circular types in English and Bangla', () => {
    expect(normalizeType('Circular')).toBe('circular');
    expect(normalizeType('Circular Letter')).toBe('circular-letter');
    expect(normalizeType('সার্কুলার পত্র')).toBe('circular-letter');
    expect(normalizeType('মাস্টার সার্কুলার')).toBe('master-circular');
    expect(normalizeType('Notice')).toBe('notice');
  });

  it('parses full Bangla and English citations accurately', () => {
    const bn = parseCitationText('এফই সার্কুলার নং-০৩, তারিখ: ০৮ ফেব্রুয়ারি ২০১৮', departments);
    expect(bn.family).toBe('FEPD');
    expect(bn.type).toBe('circular');
    expect(bn.number).toBe(3);
    expect(bn.year).toBe(2018);
    expect(bn.date).toBe('2018-02-08');

    const en = parseCitationText('FEPD-1 Circular No. 44/2026', departments);
    expect(en.family).toBe('FEPD');
    expect(en.type).toBe('circular');
    expect(en.number).toBe(44);
    expect(en.year).toBe(2026);
  });

  it('builds consistent slugs for circulars and stubs', () => {
    expect(buildSlug('FEPD-1', 'circular', 44, 2026)).toBe('fepd-1-circular-44-2026');
    expect(buildSlug('FE', 'circular', 3, 2018)).toBe('fe-circular-03-2018');
    expect(buildStubSlug('FEPD', 'circular', 14, 2002)).toBe('stub-fepd-circular-14-2002');
  });

  it('extracts Bangla and English citation mentions from body text', () => {
    const mentions = extractCitationMentions(
      'এতদ্বারা এফই সার্কুলার নং-০৩ প্রতিস্থাপিত হলো এবং FE Circular No. 14/2002 প্রযোজ্য থাকবে।'
    );
    expect(mentions.length).toBeGreaterThanOrEqual(2);
    expect(mentions.some((m) => m.includes('03'))).toBe(true);
    expect(mentions.some((m) => m.includes('14'))).toBe(true);
  });
});
