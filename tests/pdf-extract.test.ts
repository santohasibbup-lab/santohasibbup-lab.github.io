import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { getBbCatalogPath, syncLiveBbPortal } from '../pipeline/src/catalog.js';
import { getDefaultPaths, writeJsonFile } from '../pipeline/src/ingest.js';
import {
  isGarbledLegacyBangla,
  LOCAL_EXTRACT_MODEL,
  LOCAL_EXTRACT_PROMPT_VERSION,
  parseStructuredCircularText,
} from '../pipeline/src/pdf-extract.js';
import { CircularSchema, type DepartmentDef } from '../pipeline/src/schema.js';

const tempDirs: string[] = [];

function makeTempWorkspace() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bb-extract-test-'));
  tempDirs.push(root);
  const paths = getDefaultPaths(root);
  fs.mkdirSync(paths.circularsDir, { recursive: true });
  fs.mkdirSync(paths.publicPdfsDir, { recursive: true });
  const departments: DepartmentDef[] = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'data', 'departments.json'), 'utf-8')
  );
  const taxonomy = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'data', 'taxonomy.json'), 'utf-8')
  );
  writeJsonFile(paths.departmentsPath, departments);
  writeJsonFile(paths.taxonomyPath, taxonomy);
  writeJsonFile(paths.glossaryPath, {});
  return { root, paths, departments };
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('isGarbledLegacyBangla', () => {
  it('rejects empty/scanned and Bijoy ANSI mojibake strings', () => {
    expect(isGarbledLegacyBangla('')).toBe(true);
    expect(isGarbledLegacyBangla('short text')).toBe(true);
    const bijoySample =
      'evsjv‡`k e¨vsK © ® † ‡ ¤ ¢ £ ¥ § ¨ ª « ¬ ¯ ° ± ² ³ ´ µ ¶ · ¸ ¹ º » ¼ ½ ¾ ¿ À Á Â Ã Ä Å Æ Ç È É Ê Ë Ì Í Î Ï';
    expect(isGarbledLegacyBangla(bijoySample)).toBe(true);
  });

  it('accepts clean English and Unicode Bangla regulatory text', () => {
    expect(
      isGarbledLegacyBangla(
        'Authorized Dealers are hereby advised to follow the revised foreign exchange reporting guidelines issued under this circular with immediate effect across all designated branches.'
      )
    ).toBe(false);
    expect(
      isGarbledLegacyBangla(
        'বাংলাদেশ ব্যাংকের বৈদেশিক মুদ্রা নীতি বিভাগ কর্তৃক জারিকৃত নির্দেশনা অনুযায়ী সকল তফসিলি ব্যাংককে সফটওয়্যার ও আইটিইএস রপ্তানির বিপরীতে নগদ সহায়তা প্রদানের বিষয়ে অবহিত করা যাচ্ছে।'
      )
    ).toBe(false);
    // Shifted ToUnicode CMap font garble must be rejected
    expect(
      isGarbledLegacyBangla(
        'এ঳এপরি ঳ার্কবরায করোয নাং-০৩/২০২৬ ২৮ অগ্রহায়ণ ১৪৩৩ র্ারযখ ১৩ ডিসেম্বর ২০২৬ ব্যফস্থা঩না ঩রযচারক/প্রধান রনফ বা঴ী কভবকর্বা ফাাংরাদেদ঱ কাম বযর্ ঳কর র্পর঳রর ব্যাাংক ও পাইন্যান্স ককাম্পারন।'
      )
    ).toBe(true);
  });
});

describe('parseStructuredCircularText', () => {
  it('extracts memo no, addressees, clauses, signatory, summary, and body citations', () => {
    const { departments } = makeTempWorkspace();
    const baseCircular = CircularSchema.parse({
      slug: 'fepd-1-circular-46-2026',
      key: { family: 'FEPD', issuer: 'FEPD-1', type: 'circular', number: 46, year: 2026 },
      memo_no: null,
      title_en: 'FEPD-1 Circular No. 46: Use of fund held in 30-day retention pool',
      title_bn: null,
      date_issued: '2026-12-22',
      date_effective: null,
      original_language: 'en',
      addressees: ['Scheduled Banks'],
      signatory: null,
      body_en: 'placeholder',
      body_original: 'placeholder',
      summary_en: 'placeholder',
      key_points_en: [],
      annexures: [],
      topics: ['export/export-proceeds'],
      tags: ['fepd'],
      applies_to: ['Scheduled banks'],
      references: [],
      status: 'active',
      source: {
        sha256: '',
        pdf_path: '',
        original_filename: 'dec222026fepd-146e.pdf',
        pages: 1,
        official_pdf_urls: {
          english: 'https://www.bb.org.bd/mediaroom/circulars/fepd/dec222026fepd-146e.pdf',
          portal_page: 'https://www.bb.org.bd/en/index.php/mediaroom/circular',
        },
        provenance_tier: 'official-portal-linked',
      },
      pipeline: {
        model: 'official-bb-catalog',
        prompt_version: 'bb-live-v1',
        extracted_at: '2026-12-23T00:00:00.000Z',
        qa_warnings: [],
        human_reviewed: false,
      },
    });

    const sampleText = [
      'Foreign Exchange Policy Department-1',
      'Bangladesh Bank',
      'Head Office, Dhaka',
      'FEPD-1(LDA)147(1)/2026-46',
      'Date: 22 December 2026',
      'To',
      'Head Offices / Principal Offices of all',
      'Authorized Dealers in Bangladesh',
      'Subject: Use of fund held in 30-day retention pool.',
      'Dear Sirs,',
      'Please refer to FE Circular No. 31, dated July 31, 2025 regarding export proceeds retention facilities.',
      '01. Authorized Dealers are hereby advised that funds held in the 30-day retention pool may be utilized for permissible back-to-back import payments without prior approval.',
      '02. This partially amends the reporting timeline previously circulated under FEPD Circular Letter No. 03, dated 19/01/2025.',
      '(a) Monthly statements shall be submitted electronically within 10 working days.',
      '(b) All other instructions shall remain unchanged.',
      'Yours faithfully,',
      'Sd/-',
      '(Md. Rafiqul Islam)',
      'Director (FEPD-1)',
    ].join('\n');

    const parsed = parseStructuredCircularText(sampleText, baseCircular, departments);
    expect(parsed).not.toBeNull();
    expect(parsed!.memo_no).toContain('FEPD-1(LDA)147(1)/2026-46');
    expect(parsed!.addressees.join(' ')).toContain('Authorized Dealers');
    expect(parsed!.body_en).toContain('**01.** Authorized Dealers');
    expect(parsed!.body_en).toContain('- **(a)** Monthly statements');
    expect(parsed!.signatory?.name).toContain('Md. Rafiqul Islam');
    expect(parsed!.signatory?.designation).toContain('Director');
    expect(parsed!.summary_en.length).toBeGreaterThan(25);
    expect(parsed!.references.length).toBeGreaterThanOrEqual(2);
    expect(parsed!.references.some((r) => r.target.number === 31 && r.target.year === 2025)).toBe(true);
    expect(
      parsed!.references.some(
        (r) => r.target.number === 3 && r.target.year === 2025 && r.relation === 'partially_amends'
      )
    ).toBe(true);
  });

  it('extracts Bangla circular memo no, subject, clauses, signatory, and predecessor citations', () => {
    const { departments } = makeTempWorkspace();
    const baseBnCircular = CircularSchema.parse({
      slug: 'fepd-1-circular-44-2026',
      key: { family: 'FEPD', issuer: 'FEPD-1', type: 'circular', number: 44, year: 2026 },
      memo_no: null,
      title_en: 'FEPD-1 Circular No. 44: Export subsidy for software and ITES',
      title_bn: null,
      date_issued: '2026-12-01',
      date_effective: null,
      original_language: 'bn',
      addressees: ['Authorized Dealers'],
      signatory: null,
      body_en: 'placeholder',
      body_original: 'placeholder',
      summary_en: 'placeholder',
      key_points_en: [],
      annexures: [],
      topics: ['export/cash-incentive'],
      tags: ['fepd'],
      applies_to: ['Scheduled banks'],
      references: [],
      status: 'active',
      source: {
        sha256: '',
        pdf_path: '',
        original_filename: 'dec012026fepd-144.pdf',
        pages: 1,
        official_pdf_urls: {
          bangla: 'https://www.bb.org.bd/mediaroom/circulars/fepd/dec012026fepd-144.pdf',
          portal_page: 'https://www.bb.org.bd/en/index.php/mediaroom/circular',
        },
        provenance_tier: 'official-portal-linked',
      },
      pipeline: {
        model: 'official-bb-catalog',
        prompt_version: 'bb-live-v1',
        extracted_at: '2026-12-23T00:00:00.000Z',
        qa_warnings: [],
        human_reviewed: false,
      },
    });

    const bnText = [
      'ফরেন এক্সচেঞ্জ পলিসি ডিপার্টমেন্ট-১',
      'বাংলাদেশ ব্যাংক',
      'প্রধান কার্যালয়, ঢাকা',
      'স্মারক নং: এফইপিডি-১(১৪৭)/২০২৬-৪৪',
      'সকল অনুমোদিত ডিলার ব্যাংকের প্রধান কার্যালয়/প্রিন্সিপাল অফিস।',
      'বিষয়: বাংলাদেশ হতে সফটওয়্যার, আইটিইএস ও হার্ডওয়্যার রপ্তানির বিপরীতে রপ্তানি ভর্তুকি প্রদান প্রসঙ্গে।',
      'প্রিয় মহোদয়,',
      'শিরোনামোক্ত বিষয়ে এফই সার্কুলার নম্বর ০৩, তারিখ: ফেব্রুয়ারি ০৮, ২০১৮ এবং এতদসংশ্লিষ্ট অন্যান্য সার্কুলারের প্রতি আপনাদের দৃষ্টি আকর্ষণ করা হলো।',
      '০২। এফই সার্কুলার নম্বর ০৩/২০১৮ এর নির্দেশনা আংশিক সংশোধন করা হলো এবং অন্যান্য সকল নির্দেশনা অপরিবর্তিত থাকবে।',
      '(ক) আবেদনসমূহ নির্ধারিত ফরমে দাখিল করতে হবে।',
      'আপনাদের বিশ্বস্ত,',
      'মোঃ রফিকুল ইসলাম',
      'পরিচালক (এফইপিডি-১)',
    ].join('\n');

    const parsed = parseStructuredCircularText(bnText, baseBnCircular, departments);
    expect(parsed).not.toBeNull();
    expect(parsed!.is_bangla_body).toBe(true);
    expect(parsed!.memo_no).toContain('এফইপিডি-১');
    expect(parsed!.subject_bn).toContain('সফটওয়্যার');
    expect(parsed!.body_original).toContain('**০২.**');
    expect(parsed!.body_original).toContain('- **(ক)**');
    expect(parsed!.signatory?.name).toContain('মোঃ রফিকুল ইসলাম');
    expect(parsed!.signatory?.designation).toContain('পরিচালক');
    expect(parsed!.references.some((r) => r.target.number === 3 && r.target.year === 2018)).toBe(true);
  });
});

describe('syncLiveBbPortal preserves extracted full text', () => {
  it('keeps local-pdf-extract fields intact on subsequent daily syncs', async () => {
    const { paths } = makeTempWorkspace();
    const extracted = CircularSchema.parse({
      slug: 'fepd-1-circular-46-2026',
      key: { family: 'FEPD', issuer: 'FEPD-1', type: 'circular', number: 46, year: 2026 },
      memo_no: 'FEPD-1(LDA)/2026-46',
      title_en: 'FEPD-1 Circular No. 46: Use of fund held in 30-day retention pool',
      title_bn: null,
      date_issued: '2026-12-22',
      date_effective: null,
      original_language: 'en',
      addressees: ['All Authorized Dealers in Bangladesh'],
      signatory: { name: 'Jane Doe', designation: 'Director' },
      body_en: '**01.** Detailed extracted clause text from official PDF.',
      body_original: '**01.** Detailed extracted clause text from official PDF.',
      summary_en: 'Detailed extracted summary.',
      key_points_en: ['Clause 1 takeaway.'],
      annexures: [],
      topics: ['export/export-proceeds'],
      tags: ['fepd', 'full-text'],
      applies_to: ['Scheduled banks'],
      references: [],
      status: 'active',
      source: {
        sha256: '',
        pdf_path: '',
        original_filename: 'dec222026fepd-146e.pdf',
        pages: 2,
        official_pdf_urls: {
          english: 'https://www.bb.org.bd/mediaroom/circulars/fepd/dec222026fepd-146e.pdf',
          portal_page: 'https://www.bb.org.bd/en/index.php/mediaroom/circular',
        },
        provenance_tier: 'official-portal-linked',
        catalog_source: 'Official Bangladesh Bank Portal (bb.org.bd)',
      },
      pipeline: {
        model: LOCAL_EXTRACT_MODEL,
        prompt_version: LOCAL_EXTRACT_PROMPT_VERSION,
        extracted_at: '2026-12-24T00:00:00.000Z',
        qa_warnings: [],
        human_reviewed: false,
      },
    });
    writeJsonFile(getBbCatalogPath(paths), [extracted]);

    const bbHtml = `
      <table><tbody>
        <tr>
          <td>22/12/26</td>
          <td>FEPD-1 Circular No. 46: Use of fund held in 30-day retention pool</td>
          <td><a href="https://www.bb.org.bd/mediaroom/circulars/fepd/dec222026fepd-146e.pdf">English</a></td>
          <td></td>
        </tr>
      </tbody></table>
    `;
    const mockFetch: typeof fetch = async () => new Response(bbHtml, { status: 200 });
    const res = await syncLiveBbPortal(paths, { fetchImpl: mockFetch, vaultPdfs: false });
    expect(res.status).toBe('ok');

    const saved = JSON.parse(fs.readFileSync(getBbCatalogPath(paths), 'utf-8')) as typeof extracted[];
    expect(saved).toHaveLength(1);
    expect(saved[0].pipeline.model).toBe(LOCAL_EXTRACT_MODEL);
    expect(saved[0].memo_no).toBe('FEPD-1(LDA)/2026-46');
    expect(saved[0].signatory?.name).toBe('Jane Doe');
    expect(saved[0].body_en).toContain('Detailed extracted clause text');
    expect(saved[0].source.pages).toBe(2);
  });
});
