import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PDFDocument } from 'pdf-lib';
import { afterEach, describe, expect, it } from 'vitest';
import {
  BB_PORTAL_URL,
  classifyCircularTopics,
  extractTitleReferences,
  importMitBbCatalog,
  normalizeBbUrl,
  parseBbListingHtml,
  parseBfiuListingHtml,
  syncLiveBbPortal,
  syncLiveBfiuPortal,
} from '../pipeline/src/catalog.js';
import { getDefaultPaths, loadAllCirculars, writeJsonFile } from '../pipeline/src/ingest.js';
import { CircularSchema, type DepartmentDef, type TopicCategoryDef } from '../pipeline/src/schema.js';
import { verifyStorage } from '../pipeline/src/storage.js';

const tempDirs: string[] = [];

function makeTempWorkspace() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bb-catalog-test-'));
  tempDirs.push(root);
  const paths = getDefaultPaths(root);
  fs.mkdirSync(paths.circularsDir, { recursive: true });
  fs.mkdirSync(paths.publicPdfsDir, { recursive: true });

  const departments: DepartmentDef[] = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'data', 'departments.json'), 'utf-8')
  );
  const taxonomy: TopicCategoryDef[] = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'data', 'taxonomy.json'), 'utf-8')
  );
  writeJsonFile(paths.departmentsPath, departments);
  writeJsonFile(paths.taxonomyPath, taxonomy);
  writeJsonFile(paths.glossaryPath, {});
  return { root, paths, departments, taxonomy };
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('catalog importer', () => {
  it('parses DD/MM/YY dates, maps fid->DFIM and finincld->FID, deduplicates slugs, and enriches existing rich records', () => {
    const { paths } = makeTempWorkspace();

    // Seed an existing rich circular that matches BRPD Circular No. 14 (2012)
    const existing = CircularSchema.parse({
      slug: 'brpd-circular-14-2012',
      key: { family: 'BRPD', issuer: 'BRPD', type: 'circular', number: 14, year: 2012 },
      memo_no: 'BRPD(P1)/2012-14',
      title_en: 'Master Circular: Loan Classification and Provisioning',
      title_bn: null,
      date_issued: '2012-09-23',
      date_effective: null,
      original_language: 'en',
      addressees: ['All Scheduled Banks'],
      signatory: null,
      body_en: 'Existing rich circular body text.',
      body_original: 'Existing rich circular body text.',
      summary_en: 'Existing rich summary.',
      key_points_en: ['Point 1'],
      annexures: [],
      topics: ['prudential-regulation/loan-classification'],
      tags: ['brpd'],
      applies_to: ['Scheduled banks'],
      references: [],
      status: 'active',
      source: {
        sha256: 'abc123',
        pdf_path: '/pdfs/abc123.pdf',
        original_filename: 'brpd14-specimen.pdf',
        pages: 1,
      },
      pipeline: {
        model: 'sample-fixture',
        prompt_version: 'fixture-v1',
        extracted_at: '2026-01-01T00:00:00.000Z',
        qa_warnings: [],
        human_reviewed: false,
      },
    });
    writeJsonFile(path.join(paths.circularsDir, `${existing.slug}.json`), existing);

    const res = importMitBbCatalog(paths, [
      {
        date: '23/09/12',
        title: 'BRPD Circular No. 14 : Master Circular: Loan Classification and Provisioning',
        english_pdf: 'https://www.bb.org.bd/mediaroom/circulars/brpd/sep232012brpd14e.pdf',
        bangla_pdf: null,
      },
      {
        date: '18/11/25',
        title: 'DFIM Circular Letter No. 20: List of Holidays for the Year 2026.',
        english_pdf: null,
        bangla_pdf: 'https://www.bb.org.bd/mediaroom/circulars/fid/nov182025dfiml20.pdf',
      },
      {
        date: '02/06/25',
        title: 'Agent banking outreach circular',
        english_pdf: null,
        bangla_pdf: 'https://www.bb.org.bd/mediaroom/circulars/finincld/jun022025fidl01.pdf',
      },
      {
        date: '17/11/25',
        title: 'FEPD Circular Letter No. 35: Cash incentive against export of frozen shrimps.',
        english_pdf: 'https://www.bb.org.bd/mediaroom/circulars/fepd/nov172025fepdl35e.pdf',
        bangla_pdf: 'https://www.bb.org.bd/mediaroom/circulars/fepd/nov172025fepdl35.pdf',
      },
      {
        date: '17/11/25',
        title: 'FEPD Circular Letter No. 35: Duplicate addendum on frozen shrimps.',
        english_pdf: null,
        bangla_pdf: 'https://www.bb.org.bd/mediaroom/circulars/fepd/nov172025fepdl35b.pdf',
      },
    ]);

    expect(res.enrichedExisting).toBe(1);
    expect(res.importedCount).toBe(4);
    expect(fs.existsSync(res.noticePath)).toBe(true);

    // Rich existing circular got official_pdf_urls without losing its body
    const reloadedExisting = JSON.parse(
      fs.readFileSync(path.join(paths.circularsDir, 'brpd-circular-14-2012.json'), 'utf-8')
    );
    expect(reloadedExisting.body_en).toBe('Existing rich circular body text.');
    expect(reloadedExisting.source.official_pdf_urls.english).toBe(
      'https://www.bb.org.bd/mediaroom/circulars/brpd/sep232012brpd14e.pdf'
    );

    const catalog = JSON.parse(fs.readFileSync(res.catalogPath, 'utf-8'));
    const dfim = catalog.find((c: { title_en: string }) => c.title_en.includes('DFIM Circular Letter'));
    expect(dfim.key.family).toBe('DFIM');
    expect(dfim.date_issued).toBe('2025-11-18');
    expect(dfim.source.provenance_tier).toBe('official-portal-linked');

    const fid = catalog.find((c: { title_en: string }) => c.title_en.includes('Agent banking'));
    expect(fid.key.family).toBe('FID');

    const fepds = catalog.filter((c: { title_en: string }) => c.title_en.includes('frozen shrimps'));
    expect(fepds).toHaveLength(2);
    expect(new Set(fepds.map((c: { slug: string }) => c.slug)).size).toBe(2);

    // Unified load returns 5 total (1 rich + 4 catalog)
    expect(loadAllCirculars(paths.circularsDir)).toHaveLength(5);
  });

  it('extracts citation relations from titles and assigns valid taxonomy topics', () => {
    const { departments, taxonomy } = makeTempWorkspace();
    const refs = extractTitleReferences(
      'BFIU Circular Letter No. 04: Cancellation of BFIU Circular Letter No. 1',
      { family: 'BFIU', issuer: 'BFIU', type: 'circular-letter', number: 4, year: 2026 },
      departments
    );
    expect(refs).toHaveLength(1);
    expect(refs[0].relation).toBe('repeals');
    expect(refs[0].target.family).toBe('BFIU');
    expect(refs[0].target.number).toBe(1);

    const topics = classifyCircularTopics(
      'Cash incentive against export of software and ITES',
      'FEPD',
      taxonomy
    );
    expect(topics).toContain('export/cash-incentive');
  });
});

describe('live BFIU portal sync', () => {
  it('parses BFIU HTML tables, vaults compact official PDFs, and handles WAF blocks cleanly', async () => {
    const { paths } = makeTempWorkspace();
    const doc = await PDFDocument.create();
    doc.addPage();
    const pdfBytes = Buffer.from(await doc.save());

    const htmlCircular = `
      <table><tbody>
        <tr>
          <td>2026-03-30</td>
          <td>BFIU Circular No. 29: Issuance of Guidelines on Electronic Know Your Customer (e-KYC)</td>
          <td>Not available</td>
          <td><a href="https://www.bfiu.org.bd/pdf/circular/aml/mar302026bfiu29e.pdf">Bangla</a></td>
        </tr>
      </tbody></table>
    `;
    const htmlLetters = `
      <table><tbody>
        <tr>
          <td>2026-02-26</td>
          <td>BFIU Circular Letter No. 04: Cancellation of BFIU Circular Letter No. 1</td>
          <td>Not available</td>
          <td><a href="https://www.bfiu.org.bd/pdf/circular/aml/feb262026bfiul04.pdf">Bangla</a></td>
        </tr>
      </tbody></table>
    `;

    const mockFetch: typeof fetch = async (input, init) => {
      const url = String(input);
      if (url.endsWith('/robots.txt')) {
        return new Response('User-agent: *\nDisallow: \n', { status: 200 });
      }
      if (url.endsWith('/legislation/circular')) {
        return new Response(htmlCircular, { status: 200 });
      }
      if (url.endsWith('/legislation/circularLetter')) {
        return new Response(htmlLetters, { status: 200 });
      }
      if (url.endsWith('.pdf')) {
        if (init?.method === 'HEAD') {
          return new Response(null, {
            status: 200,
            headers: { 'content-length': String(pdfBytes.byteLength) },
          });
        }
        return new Response(pdfBytes, {
          status: 200,
          headers: { 'content-type': 'application/pdf', 'content-length': String(pdfBytes.byteLength) },
        });
      }
      return new Response('Not found', { status: 404 });
    };

    const parsed = parseBfiuListingHtml(htmlCircular, 'circular', 'https://www.bfiu.org.bd/index.php/legislation/circular');
    expect(parsed).toHaveLength(1);
    expect(parsed[0].banglaPdf).toContain('mar302026bfiu29e.pdf');

    const res = await syncLiveBfiuPortal(paths, { fetchImpl: mockFetch });
    expect(res.status).toBe('ok');
    expect(res.totalListed).toBe(2);
    expect(res.addedCount).toBe(2);
    expect(res.pdfsVaulted).toBe(2);

    const health = verifyStorage(paths);
    expect(health.verified_ok).toBe(true);
    expect(health.official_pdf_count).toBe(2);

    // WAF block returns blocked cleanly without crashing
    const blockedFetch: typeof fetch = async () =>
      new Response('Request Rejected', { status: 200 });
    const blockedRes = await syncLiveBfiuPortal(paths, { fetchImpl: blockedFetch });
    expect(blockedRes.status).toBe('blocked');
  });
});

describe('live BB portal parser and sync', () => {
  it('uses singular BB portal URL and normalizes spaces and relative URLs', () => {
    expect(BB_PORTAL_URL).toBe('https://www.bb.org.bd/en/index.php/mediaroom/circular');
    expect(normalizeBbUrl('https://www.bb.org.bd/mediaroom/circulars/did/nov232025did 01.pdf')).toBe(
      'https://www.bb.org.bd/mediaroom/circulars/did/nov232025did%2001.pdf'
    );
    expect(normalizeBbUrl('https://www.bb.org.bd/mediaroom/circulars/../../aboutus/regulationguideline/agri_policy2013-2014.pdf')).toBe(
      'https://www.bb.org.bd/aboutus/regulationguideline/agri_policy2013-2014.pdf'
    );
    expect(normalizeBbUrl('../../../../../mediaroom/circulars/sd/81_Annexure-1.pdf', BB_PORTAL_URL)).toBe(
      'https://www.bb.org.bd/mediaroom/circulars/sd/81_Annexure-1.pdf'
    );
  });

  it('decodes HTML entities, preserves .html legacy links, ignores xlsx/zip, and deduplicates duplicate primary URLs preferring richer title', () => {
    const html = `
      <table><tbody>
        <tr>
          <td>23/12/26</td>
          <td>IBRPD Circular No. 03: Circular&#8203; on Bai&#8208;Murabahah&#39;s Financing</td>
          <td><a href="https://www.bb.org.bd/mediaroom/circulars/ibrpd/dec232026ibrpd03e.pdf">English</a></td>
          <td>Not Available</td>
        </tr>
        <tr>
          <td>23/10/05</td>
          <td>BRPD Circular No. 14: Legacy HTML Notice</td>
          <td><a href="https://www.bb.org.bd/mediaroom/circulars/brpd/oct2305brpd14.html">English</a></td>
          <td>Not Available</td>
        </tr>
        <tr>
          <td>06/07/06</td>
          <td>ACSPD Circular No. 2</td>
          <td>Not Available</td>
          <td><a href="https://www.bb.org.bd/mediaroom/circulars/acspd/july0606acspd02.pdf">Bangla</a></td>
        </tr>
        <tr>
          <td>06/07/06</td>
          <td>ACSPD Circular No. 02 : Norms for Agricultural/Rural Credit Programme for 2006-2007</td>
          <td>Not Available</td>
          <td><a href="https://www.bb.org.bd/mediaroom/circulars/acspd/july0606acspd02.pdf">Bangla</a></td>
        </tr>
        <tr>
          <td>01/01/26</td>
          <td>Template Only</td>
          <td><a href="../../../../../mediaroom/circulars/psd/TSA_Bank Template.xlsx">Excel</a></td>
          <td>Not Available</td>
        </tr>
      </tbody></table>
    `;
    const { rows, duplicateUrlCount } = parseBbListingHtml(html);
    expect(rows).toHaveLength(3);
    expect(duplicateUrlCount).toBe(1);
    expect(rows[0].title).toBe("IBRPD Circular No. 03: Circular on Bai-Murabahah's Financing");
    expect(rows[1].englishPdf).toBe('https://www.bb.org.bd/mediaroom/circulars/brpd/oct2305brpd14.html');
    expect(rows[2].title).toContain('Norms for Agricultural/Rural Credit Programme');
  });

  it('keeps sibling wings distinct, handles folder-aware routing, avoids false master promotion, parses cancellation filenames, vaults flagship PDFs, deduplicates vs BFIU, and preserves catalog on WAF block', async () => {
    const { paths, departments } = makeTempWorkspace();
    const doc = await PDFDocument.create();
    doc.addPage();
    const pdfBytes = Buffer.from(await doc.save());

    // Pre-seed BFIU catalog entry to test dedupe by canonical key and basename
    writeJsonFile(path.join(paths.dataDir, 'catalog', 'bfiu-official-catalog.json'), [
      CircularSchema.parse({
        slug: 'bfiu-circular-29-2026',
        key: { family: 'BFIU', issuer: 'BFIU', type: 'circular', number: 29, year: 2026 },
        memo_no: null,
        title_en: 'BFIU Circular No. 29: e-KYC Guidelines',
        title_bn: null,
        date_issued: '2026-03-30',
        date_effective: null,
        original_language: 'en',
        addressees: [],
        signatory: null,
        body_en: 'BFIU body',
        body_original: 'BFIU body',
        summary_en: 'BFIU summary',
        key_points_en: [],
        annexures: [],
        topics: ['aml-cft/kyc-cdd'],
        tags: ['bfiu'],
        applies_to: [],
        references: [],
        status: 'active',
        source: {
          sha256: '',
          pdf_path: '',
          original_filename: 'mar302026bfiu29e.pdf',
          pages: 0,
          official_pdf_urls: { english: 'https://www.bfiu.org.bd/pdf/circular/aml/mar302026bfiu29e.pdf' },
          provenance_tier: 'official-portal-linked',
        },
        pipeline: { model: 'official-bfiu-catalog', prompt_version: 'bfiu-live-v1', extracted_at: '2026-03-30T00:00:00Z', qa_warnings: [], human_reviewed: false },
      }),
    ]);

    const html = `
      <table><tbody>
        <tr>
          <td>01/12/26</td>
          <td>FEPD-1 Circular No. 44: Export subsidy/cash incentive against export of software, ITES and hardware.</td>
          <td>Not Available</td>
          <td><a href="https://www.bb.org.bd/mediaroom/circulars/fepd/dec012026fepd-144.pdf">Bangla</a></td>
        </tr>
        <tr>
          <td>01/12/26</td>
          <td>FEPD-2 Circular No. 44: Sibling wing directive.</td>
          <td>Not Available</td>
          <td><a href="https://www.bb.org.bd/mediaroom/circulars/fepd-2/dec012026fepd-244.pdf">Bangla</a></td>
        </tr>
        <tr>
          <td>22/12/26</td>
          <td>FEID Circular Letter No. 01: FDI repatriation rules.</td>
          <td><a href="https://www.bb.org.bd/mediaroom/circulars/feid/dec222026feidl01e.pdf">English</a></td>
          <td>Not Available</td>
        </tr>
        <tr>
          <td>20/06/26</td>
          <td>BRPD-1 Circular Letter No. 05: Amendment to Master Circular on Loan Classification.</td>
          <td>Not Available</td>
          <td><a href="https://www.bb.org.bd/mediaroom/circulars/brpd/jun202026brpd-1l05.pdf">Bangla</a></td>
        </tr>
        <tr>
          <td>20/06/26</td>
          <td>BRPD-3 Circular Letter No. 05: Distinct BRPD-3 wing directive.</td>
          <td>Not Available</td>
          <td><a href="https://www.bb.org.bd/mediaroom/circulars/brpd-3/jun202026brpd-3l05.pdf">Bangla</a></td>
        </tr>
        <tr>
          <td>15/03/07</td>
          <td>FID Circular No. 03: Policy for Write Off of Loan/Lease</td>
          <td>Not Available</td>
          <td><a href="https://www.bb.org.bd/mediaroom/circulars/fid/mar1507fid03.pdf">Bangla</a></td>
        </tr>
        <tr>
          <td>22/12/24</td>
          <td>SD Circular no 01 : The Special Regulations of Bangladesh Bank,2024</td>
          <td><a href="https://www.bb.org.bd/mediaroom/circulars/scd/dec222024scd01e.pdf">English</a></td>
          <td>Not Available</td>
        </tr>
        <tr>
          <td>26/02/26</td>
          <td>Cancellation of BFIU Circular Letter No. 1</td>
          <td>Not Available</td>
          <td><a href="https://www.bb.org.bd/mediaroom/circulars/aml/feb262026bfiul04.pdf">Bangla</a></td>
        </tr>
        <tr>
          <td>30/03/26</td>
          <td>BFIU Circular No. 29: e-KYC Guidelines</td>
          <td><a href="https://www.bb.org.bd/mediaroom/circulars/aml/mar302026bfiu29e.pdf">English</a></td>
          <td>Not Available</td>
        </tr>
      </tbody></table>
    `;

    // Test colon-less title reference extraction
    const cancelRefs = extractTitleReferences(
      'Cancellation of BFIU Circular Letter No. 1',
      { family: 'BFIU', issuer: 'BFIU', type: 'circular-letter', number: 4, year: 2026 },
      departments
    );
    expect(cancelRefs).toHaveLength(1);
    expect(cancelRefs[0].relation).toBe('repeals');
    expect(cancelRefs[0].target.number).toBe(1);

    const mockFetch: typeof fetch = async (input) => {
      const url = String(input);
      if (url === BB_PORTAL_URL) return new Response(html, { status: 200 });
      if (url.endsWith('dec012026fepd-144.pdf')) {
        return new Response(new Uint8Array(pdfBytes), {
          status: 200,
          headers: { 'content-type': 'application/pdf', 'content-length': String(pdfBytes.byteLength) },
        });
      }
      return new Response('Not found', { status: 404 });
    };

    const res = await syncLiveBbPortal(paths, { fetchImpl: mockFetch, politeDelayMs: 0 });
    expect(res.status).toBe('ok');
    expect(res.dedupedFromBfiu).toBe(1);
    expect(res.pdfsVaulted).toBe(1);

    const bb = JSON.parse(fs.readFileSync(res.catalogPath, 'utf-8'));
    // 9 rows minus 1 deduped vs BFIU = 8
    expect(bb).toHaveLength(8);

    const fepd1 = bb.find((c: { key: { issuer: string } }) => c.key.issuer === 'FEPD-1');
    const fepd2 = bb.find((c: { key: { issuer: string } }) => c.key.issuer === 'FEPD-2');
    expect(fepd1).toBeTruthy();
    expect(fepd2).toBeTruthy();
    expect(fepd1.source.provenance_tier).toBe('official-pdf-vaulted');
    expect(fepd1.pipeline.model).toBe('official-bb-portal');
    expect(fepd1.source.sha256).toHaveLength(64);

    const feid = bb.find((c: { key: { family: string } }) => c.key.family === 'FEID');
    expect(feid).toBeTruthy();

    const brpd1 = bb.find((c: { key: { issuer: string } }) => c.key.issuer === 'BRPD-1');
    const brpd3 = bb.find((c: { key: { issuer: string } }) => c.key.issuer === 'BRPD-3');
    expect(brpd1.key.type).toBe('circular-letter'); // NOT wrongly promoted to master-circular!
    expect(brpd3.key.type).toBe('circular-letter');

    const fidUnderDfim = bb.find((c: { source: { original_filename: string } }) => c.source.original_filename === 'mar1507fid03.pdf');
    expect(fidUnderDfim.key.family).toBe('DFIM');

    const sdUnderScd = bb.find((c: { source: { original_filename: string } }) => c.source.original_filename === 'dec222024scd01e.pdf');
    expect(sdUnderScd.key.family).toBe('SCD');

    const cancel = bb.find((c: { source: { original_filename: string } }) => c.source.original_filename === 'feb262026bfiul04.pdf');
    expect(cancel.key.family).toBe('BFIU');
    expect(cancel.key.type).toBe('circular-letter');
    expect(cancel.key.number).toBe(4);

    // Incremental re-run preserves existing vaulted sha256 even when PDF download is disabled
    const res2 = await syncLiveBbPortal(paths, { fetchImpl: mockFetch, vaultPdfs: false, politeDelayMs: 0 });
    expect(res2.status).toBe('ok');
    const bb2 = JSON.parse(fs.readFileSync(res2.catalogPath, 'utf-8'));
    const fepd1Again = bb2.find((c: { key: { issuer: string } }) => c.key.issuer === 'FEPD-1');
    expect(fepd1Again.source.sha256).toBe(fepd1.source.sha256);

    // TSPD / bobcmn WAF block leaves existing catalog untouched
    const tspdFetch: typeof fetch = async () =>
      new Response('<html><script src="/TSPD/08abc?bobcmn=1"></script></html>', { status: 200 });
    const blockedRes = await syncLiveBbPortal(paths, { fetchImpl: tspdFetch, politeDelayMs: 0 });
    expect(blockedRes.status).toBe('blocked');
    const bbAfterBlock = JSON.parse(fs.readFileSync(res.catalogPath, 'utf-8'));
    expect(bbAfterBlock).toHaveLength(8);

    // Unified corpus loads both BFIU (1) and BB (8) with zero collisions
    expect(loadAllCirculars(paths.circularsDir)).toHaveLength(9);
  });

  it('captures dated citations with commas/semicolons, handles year-first and 5-digit numbers, routes SPA/IPFF II to SPCD, avoids L-suffix false positives, and regenerates stale slugs', async () => {
    const { paths, departments } = makeTempWorkspace();

    // 1. Citation references with ", dated Month DD, YYYY" and "; Date; DD/MM/YYYY"
    const ref1 = extractTitleReferences(
      'FEPD-1 Circular Letter No. 03: Modification of paragraph 7 of FE Circular No. 31, dated July 31, 2025',
      { family: 'FEPD', issuer: 'FEPD-1', type: 'circular-letter', number: 3, year: 2026 },
      departments
    );
    expect(ref1).toHaveLength(1);
    expect(ref1[0].target.family).toBe('FEPD');
    expect(ref1[0].target.number).toBe(31);
    expect(ref1[0].target.year).toBe(2025);
    expect(ref1[0].target.date).toBe('2025-07-31');

    const ref2 = extractTitleReferences(
      'FEPD Letter FEPD(LDA)147(1)/2025-1008: Time extension and clarification regarding FE Circular Letter no. 03; Date; 19/01/2025.',
      { family: 'FEPD', issuer: 'FEPD', type: 'circular-letter', number: 1008, year: 2025 },
      departments
    );
    expect(ref2).toHaveLength(1);
    expect(ref2[0].target.family).toBe('FEPD');
    expect(ref2[0].target.type).toBe('circular-letter');
    expect(ref2[0].target.number).toBe(3);
    expect(ref2[0].target.year).toBe(2025);
    expect(ref2[0].target.date).toBe('2025-01-19');

    // 2. Seed a poisoned slug whose key already matches (simulating stale slug preserved across prior sync)
    writeJsonFile(path.join(paths.dataDir, 'catalog', 'bb-official-catalog.json'), [
      CircularSchema.parse({
        slug: 'fepd-circular-letter-06-2025-20250114',
        key: { family: 'FEPD', issuer: 'FEPD', type: 'circular', number: 6, year: 2025 },
        memo_no: null,
        title_en: 'FEPD Circular No. 06: Inland letters of credit (LCs)',
        title_bn: null,
        date_issued: '2025-01-14',
        date_effective: null,
        original_language: 'en',
        addressees: [],
        signatory: null,
        body_en: 'old',
        body_original: 'old',
        summary_en: 'old',
        key_points_en: [],
        annexures: [],
        topics: ['import/lc'],
        tags: [],
        applies_to: [],
        references: [],
        status: 'active',
        source: {
          sha256: '',
          pdf_path: '',
          original_filename: 'jan142025fepd06e.pdf',
          pages: 0,
          official_pdf_urls: { english: 'https://www.bb.org.bd/mediaroom/circulars/fepd/jan142025fepd06e.pdf' },
          provenance_tier: 'official-portal-linked',
        },
        pipeline: { model: 'official-bb-catalog', prompt_version: 'catalog-v1', extracted_at: '2025-01-14T00:00:00Z', qa_warnings: [], human_reviewed: false },
      }),
    ]);

    const html = `
      <table><tbody>
        <tr>
          <td>14/01/25</td>
          <td>FEPD Circular No. 06: Inland letters of credit (LCs)</td>
          <td><a href="https://www.bb.org.bd/mediaroom/circulars/fepd/jan142025fepd06e.pdf">English</a></td>
          <td>Not Available</td>
        </tr>
        <tr>
          <td>09/02/25</td>
          <td>FEPD Circular Letter No. 06: Retention of export proceeds</td>
          <td><a href="https://www.bb.org.bd/mediaroom/circulars/fepd/feb092025fepdl06e.pdf">English</a></td>
          <td>Not Available</td>
        </tr>
        <tr>
          <td>10/12/12</td>
          <td>DCM Circular No. 2012/04: Note Refund Regulations-2012</td>
          <td>Not Available</td>
          <td><a href="https://www.bb.org.bd/mediaroom/circulars/dcm/dec102012dcm04.pdf">Bangla</a></td>
        </tr>
        <tr>
          <td>07/09/22</td>
          <td>FEPD Circular Letter No. 2022-4706: Encashment of Foreign Currency</td>
          <td>Not Available</td>
          <td><a href="https://www.bb.org.bd/mediaroom/circulars/fepd/sep072022fepdl2022-4706.pdf">Bangla</a></td>
        </tr>
        <tr>
          <td>30/10/03</td>
          <td>FEID Circular Letter No. 11702</td>
          <td>Not Available</td>
          <td><a href="https://www.bb.org.bd/mediaroom/circulars/feid/oct302003feid11702.pdf">Bangla</a></td>
        </tr>
        <tr>
          <td>20/02/25</td>
          <td>FEPD Letter FEPD(LDA)147(1)/2025-1008: Time extension</td>
          <td><a href="https://www.bb.org.bd/mediaroom/circulars/fepd/feb202025fepdl1008e.pdf">English</a></td>
          <td>Not Available</td>
        </tr>
        <tr>
          <td>10/04/23</td>
          <td>SPA Circular No. 01: Shipping Companies statement</td>
          <td><a href="https://www.bb.org.bd/mediaroom/circulars/feod/apr102023feod01e.pdf">English</a></td>
          <td>Not Available</td>
        </tr>
        <tr>
          <td>19/06/19</td>
          <td>S.P.A Circular No. 01: Online purchase of tickets</td>
          <td><a href="https://www.bb.org.bd/mediaroom/circulars/fepd/jun192019fepd01e.pdf">English</a></td>
          <td>Not Available</td>
        </tr>
        <tr>
          <td>25/10/23</td>
          <td>IPFF II Circular No. 01: Amendment of Operations Manual</td>
          <td><a href="https://www.bb.org.bd/mediaroom/circulars/ipffii/oct252023ipffii01e.pdf">English</a></td>
          <td>Not Available</td>
        </tr>
        <tr>
          <td>26/02/26</td>
          <td>Cancellation of Notice X</td>
          <td>Not Available</td>
          <td><a href="https://www.bb.org.bd/mediaroom/circulars/spcd/feb262026fcl04.pdf">Bangla</a></td>
        </tr>
      </tbody></table>
    `;

    const mockFetch: typeof fetch = async () => new Response(html, { status: 200 });
    const res = await syncLiveBbPortal(paths, { fetchImpl: mockFetch, vaultPdfs: false, politeDelayMs: 0 });
    expect(res.status).toBe('ok');
    const bb = JSON.parse(fs.readFileSync(res.catalogPath, 'utf-8'));

    // Stale slug regenerated cleanly with no collision suffix
    const fepdCirc06 = bb.find((c: { source: { original_filename: string } }) => c.source.original_filename === 'jan142025fepd06e.pdf');
    const fepdLetter06 = bb.find((c: { source: { original_filename: string } }) => c.source.original_filename === 'feb092025fepdl06e.pdf');
    expect(fepdCirc06.slug).toBe('fepd-circular-06-2025');
    expect(fepdLetter06.slug).toBe('fepd-circular-letter-06-2025');

    // Year-first and 5-digit numbers
    const dcm = bb.find((c: { source: { original_filename: string } }) => c.source.original_filename === 'dec102012dcm04.pdf');
    expect(dcm.key.number).toBe(4);
    expect(dcm.key.year).toBe(2012);

    const fepd4706 = bb.find((c: { source: { original_filename: string } }) => c.source.original_filename === 'sep072022fepdl2022-4706.pdf');
    expect(fepd4706.key.number).toBe(4706);

    const feid11702 = bb.find((c: { source: { original_filename: string } }) => c.source.original_filename === 'oct302003feid11702.pdf');
    expect(feid11702.key.number).toBe(11702);

    const fepd1008 = bb.find((c: { source: { original_filename: string } }) => c.source.original_filename === 'feb202025fepdl1008e.pdf');
    expect(fepd1008.key.number).toBe(1008);

    // SPA / S.P.A and IPFF II routed cleanly to SPCD
    const spa2023 = bb.find((c: { source: { original_filename: string } }) => c.source.original_filename === 'apr102023feod01e.pdf');
    expect(spa2023.key.family).toBe('SPCD');
    expect(spa2023.key.issuer).toBe('SPA');

    const spa2019 = bb.find((c: { source: { original_filename: string } }) => c.source.original_filename === 'jun192019fepd01e.pdf');
    expect(spa2019.key.family).toBe('SPCD');
    expect(spa2019.key.issuer).toBe('SPA');

    const ipffii = bb.find((c: { source: { original_filename: string } }) => c.source.original_filename === 'oct252023ipffii01e.pdf');
    expect(ipffii.key.family).toBe('SPCD');
    expect(ipffii.key.issuer).toBe('IPFFII');

    // Unknown department ending in 'L' (FCL) is NOT misclassified as circular-letter
    const fcl = bb.find((c: { source: { original_filename: string } }) => c.source.original_filename === 'feb262026fcl04.pdf');
    expect(fcl.key.type).toBe('circular');
    expect(fcl.key.number).toBe(4);
  });
});
