import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PDFDocument } from 'pdf-lib';
import { afterEach, describe, expect, it } from 'vitest';
import {
  classifyCircularTopics,
  extractTitleReferences,
  importMitBbCatalog,
  parseBfiuListingHtml,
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
