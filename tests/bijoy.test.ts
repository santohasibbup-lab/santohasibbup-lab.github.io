import { describe, expect, it } from 'vitest';
import {
  classifyPdfPageBijoyFonts,
  convertBijoyFontRun,
  convertBijoyToUnicode,
  isBijoyEncoded,
  isBijoyFontName,
} from '../pipeline/src/bijoy.js';

describe('isBijoyFontName', () => {
  it('recognizes Bijoy/SutonnyMJ fonts and excludes Unicode Bangla fonts', () => {
    expect(isBijoyFontName('SutonnyMJ')).toBe(true);
    expect(isBijoyFontName('SutonnyOMJ')).toBe(true);
    expect(isBijoyFontName('Bijoy52')).toBe(true);
    expect(isBijoyFontName('Nikosh')).toBe(false);
    expect(isBijoyFontName('Kalpurush')).toBe(false);
    expect(isBijoyFontName('NotoSansBengali')).toBe(false);
    expect(isBijoyFontName('SolaimanLipi')).toBe(false);
  });
});

describe('isBijoyEncoded', () => {
  it('detects Bangladesh Bank Bijoy/SutonnyMJ text and skips English or Unicode Bangla', () => {
    expect(isBijoyEncoded('evsjv‡`k e¨vsK cÖavb Kvh©vjq gwZwSj, XvKv-1000')).toBe(true);
    expect(isBijoyEncoded('weAviwcwW-1 mvKz©jvi †jUvi bs-43')).toBe(true);
    expect(isBijoyEncoded('Authorized Dealers are hereby advised to follow the revised guidelines.')).toBe(false);
    expect(isBijoyEncoded('বাংলাদেশ ব্যাংক প্রধান কার্যালয় মতিঝিল, ঢাকা-১০০০')).toBe(false);
  });
});

describe('convertBijoyToUnicode', () => {
  it('decodes BB header, vowel reordering, conjuncts, and digits cleanly', () => {
    const raw = 'evsjv‡`k e¨vsK\ncÖavb Kvh©vjq\nXvKv|\nGdB mvK©yjvi bs-03 ZvwiL: †deªæqvwi 08, 2018';
    const out = convertBijoyToUnicode(raw);
    expect(out).toContain('বাংলাদেশ ব্যাংক');
    expect(out).toContain('প্রধান কার্যালয়');
    expect(out).toContain('ঢাকা।');
    expect(out).toContain('এফই সার্কুলার নং-০৩');
    expect(out).toContain('ফেব্রুয়ারি ০৮, ২০১৮');
  });

  it('preserves URLs, emails, and known English acronyms on mixed lines', () => {
    const raw = 'evsjv‡`k e¨vsK www.bb.org.bd mdUIq¨vi, AvBwUBGm (Information Technology Enabled Services) I nvW©Iq¨vi';
    const out = convertBijoyToUnicode(raw);
    expect(out).toContain('বাংলাদেশ ব্যাংক');
    expect(out).toContain('www.bb.org.bd');
    expect(out).toContain('Information Technology Enabled Services');
    expect(out).toContain('হার্ডওয়্যার');
  });

  it('converts font-isolated Bijoy runs accurately including standalone conjunction I -> ও', () => {
    expect(convertBijoyFontRun('d‡ib G·‡PÄ cwjwm wWcvU©‡g›U-1')).toContain('ফরেন এক্সচেঞ্জ পলিসি ডিপার্টমেন্ট-১');
    expect(convertBijoyFontRun('I')).toBe('ও');
  });
});

describe('classifyPdfPageBijoyFonts', () => {
  it('separates Bijoy Bangla font IDs from English serif font IDs on BB PDF pages', () => {
    const items = [
      { str: 'evsjv‡`k e¨vsK', fontName: 'g_d0_f3' },
      { str: 'cÖavb Kvh©vjq', fontName: 'g_d0_f2' },
      { str: 'www.bb.org.bd', fontName: 'g_d0_f4' },
      { str: 'Information Technology Enabled Services', fontName: 'g_d0_f8' },
      { str: 'I', fontName: 'g_d0_f7' },
    ];
    const styles = {
      g_d0_f3: { fontFamily: 'sans-serif' },
      g_d0_f2: { fontFamily: 'sans-serif' },
      g_d0_f4: { fontFamily: 'serif' },
      g_d0_f8: { fontFamily: 'serif' },
      g_d0_f7: { fontFamily: 'sans-serif' },
    };
    const bijoyFonts = classifyPdfPageBijoyFonts(items, styles);
    expect(bijoyFonts.has('g_d0_f3')).toBe(true);
    expect(bijoyFonts.has('g_d0_f2')).toBe(true);
    expect(bijoyFonts.has('g_d0_f7')).toBe(true);
    expect(bijoyFonts.has('g_d0_f4')).toBe(false);
    expect(bijoyFonts.has('g_d0_f8')).toBe(false);
  });
});
