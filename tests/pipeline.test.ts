import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import type { ExtractionRequest, ExtractorClient } from '../pipeline/src/gemini.js';
import { attachOfficialPdf, getDefaultPaths, runDryRun, runIngest, sha256Buffer, writeJsonFile } from '../pipeline/src/ingest.js';
import type { GeminiExtraction } from '../pipeline/src/schema.js';

async function createMinimalPdf(label: string): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([400, 400]);
  page.drawText(label, { x: 40, y: 350, size: 12 });
  return Buffer.from(await doc.save());
}

describe('end-to-end mocked pipeline', () => {
  it('ingests PDFs, deduplicates reruns, applies overrides, resolves links, and builds graph', async () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'bb-archive-test-'));
    try {
      const paths = getDefaultPaths(tmpRoot);
      fs.mkdirSync(paths.inboxDir, { recursive: true });
      fs.mkdirSync(paths.dataDir, { recursive: true });
      fs.mkdirSync(paths.overridesDir, { recursive: true });

      // Copy reference data from repo
      for (const f of ['departments.json', 'taxonomy.json', 'glossary.json']) {
        fs.copyFileSync(path.resolve(process.cwd(), 'data', f), path.join(paths.dataDir, f));
      }

      // Create two distinct synthetic PDFs
      fs.writeFileSync(path.join(paths.inboxDir, 'fepd-44.pdf'), await createMinimalPdf('FEPD-1 Circular 44'));
      fs.writeFileSync(path.join(paths.inboxDir, 'fe-03.pdf'), await createMinimalPdf('FE Circular 03'));

      // Add a manual override for FE Circular No. 03
      writeJsonFile(path.join(paths.overridesDir, 'fe-circular-03-2018.json'), {
        tags: ['human-verified', 'override-tag'],
      });

      let calls = 0;
      const mockExtractor: ExtractorClient = {
        model: 'mock-gemini',
        promptVersion: '1.0.0',
        async extract(req: ExtractionRequest): Promise<GeminiExtraction> {
          calls++;
          if (req.filename.includes('44')) {
            return {
              issuer: 'FEPD-1',
              type: 'circular',
              number: 44,
              year: 2026,
              memo_no: 'BB/FEPD-1/2026-44',
              title_en: 'Export subsidy for software, ITES and hardware',
              title_bn: 'সফটওয়্যার, আইটিইএস এবং হার্ডওয়্যার রপ্তানি ভর্তুকি',
              date_issued: '2026-10-15',
              date_effective: '2026-07-01',
              original_language: 'bn',
              addressees: ['All Authorized Dealers'],
              signatory: { name: 'Director', designation: 'FEPD-1' },
              body_en: 'Hereby FE Circular No. 03, dated 08 February 2018 is superseded. Software incentive is 6%.',
              body_original: 'এতদ্বারা এফই সার্কুলার নং-০৩, তারিখ: ০৮ ফেব্রুয়ারি ২০১৮ প্রতিস্থাপিত হলো। সফটওয়্যার সহায়তা ৬%।',
              summary_en: 'Supersedes FE Circular No. 03 (2018).',
              key_points_en: ['6% rate', 'Supersedes FE No. 03/2018'],
              annexures: [],
              topics: ['export/cash-incentive', 'nonexistent/proposed-topic'],
              proposed_topics: ['export/freelancer-tax'],
              tags: ['software', 'ITES'],
              applies_to: ['Authorized Dealers'],
              references: [
                {
                  raw_text: 'এফই সার্কুলার নং-০৩, তারিখ: ০৮ ফেব্রুয়ারি ২০১৮',
                  raw_text_en: 'FE Circular No. 03, dated 08 February 2018',
                  relation: 'supersedes',
                  target: { issuer: 'FE', type: 'circular', number: 3, year: 2018, date: '2018-02-08' },
                  context_en: 'Hereby FE Circular No. 03, dated 08 February 2018 is superseded.',
                },
              ],
            };
          }

          return {
            issuer: 'FE',
            type: 'circular',
            number: 3,
            year: 2018,
            memo_no: 'BB/FEPD/2018-03',
            title_en: 'Software and ITES cash incentive',
            title_bn: 'সফটওয়্যার ও আইটিইএস নগদ সহায়তা',
            date_issued: '2018-02-08',
            date_effective: null,
            original_language: 'bn',
            addressees: ['All Authorized Dealers'],
            signatory: null,
            body_en: 'Cash incentive at 10% applies. Earlier FE Circular No. 14, dated 12 May 2002 remains applicable.',
            body_original: '১০% হারে নগদ সহায়তা প্রযোজ্য। পূর্ববর্তী এফই সার্কুলার নং-১৪, তারিখ: ১২ মে ২০০২ প্রযোজ্য থাকবে।',
            summary_en: 'Sets 10% rate and refers to FE Circular No. 14 (2002).',
            key_points_en: ['10% rate'],
            annexures: [],
            topics: ['export/cash-incentive'],
            proposed_topics: [],
            tags: ['software'],
            applies_to: ['Authorized Dealers'],
            references: [
              {
                raw_text: 'এফই সার্কুলার নং-১৪, তারিখ: ১২ মে ২০০২',
                raw_text_en: 'FE Circular No. 14, dated 12 May 2002',
                relation: 'refers_to',
                target: { issuer: 'FE', type: 'circular', number: 14, year: 2002, date: '2002-05-12' },
                context_en: 'Earlier FE Circular No. 14, dated 12 May 2002 remains applicable.',
              },
            ],
          };
        },
      };

      // Dry run first
      const dry = await runDryRun(paths);
      expect(dry.totalFiles).toBe(2);
      expect(dry.newFiles).toHaveLength(2);
      expect(dry.totalNewPages).toBe(2);

      // First ingest
      const first = await runIngest(paths, mockExtractor, { concurrency: 1 });
      expect(first.processed.sort()).toEqual(['fe-circular-03-2018', 'fepd-1-circular-44-2026']);
      expect(first.failed).toHaveLength(0);
      expect(first.totalCirculars).toBe(2);
      expect(first.totalStubs).toBe(1);
      expect(calls).toBe(2);

      // Verify override merged & status computed
      const fe03 = JSON.parse(fs.readFileSync(path.join(paths.circularsDir, 'fe-circular-03-2018.json'), 'utf-8'));
      expect(fe03.tags).toEqual(['human-verified', 'override-tag']);
      expect(fe03.status).toBe('superseded');
      expect(fe03.pipeline.human_reviewed).toBe(true);

      // Verify taxonomy suggestions recorded unknown topic
      const suggestions = JSON.parse(fs.readFileSync(paths.taxonomySuggestionsPath, 'utf-8'));
      expect(suggestions.some((s: { topic: string }) => s.topic === 'nonexistent/proposed-topic')).toBe(true);

      // Verify graph lineage
      const graph = JSON.parse(fs.readFileSync(paths.graphPath, 'utf-8'));
      expect(graph.lineage['fepd-1-circular-44-2026'].map((x: { slug: string }) => x.slug)).toEqual([
        'fepd-1-circular-44-2026',
        'fe-circular-03-2018',
        'stub-fepd-circular-14-2002',
      ]);

      // Second ingest skips duplicates (SHA-256 cached)
      const second = await runIngest(paths, mockExtractor, { concurrency: 1 });
      expect(second.processed).toHaveLength(0);
      expect(second.skipped).toHaveLength(2);
      expect(calls).toBe(2);
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });

  it('attaches an official PDF byte-for-byte and promotes sample-fixture records', async () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'bb-attach-test-'));
    try {
      const paths = getDefaultPaths(tmpRoot);
      fs.mkdirSync(paths.circularsDir, { recursive: true });
      for (const f of ['departments.json', 'taxonomy.json', 'glossary.json']) {
        fs.copyFileSync(path.resolve(process.cwd(), 'data', f), path.join(paths.dataDir, f));
      }

      const samplePdf = await createMinimalPdf('Synthetic specimen');
      const officialPdf = await createMinimalPdf('Authentic Bangladesh Bank Official PDF');
      const officialPath = path.join(tmpRoot, 'official-fepd-44.pdf');
      fs.writeFileSync(officialPath, officialPdf);

      writeJsonFile(path.join(paths.circularsDir, 'fepd-1-circular-44-2026.json'), {
        slug: 'fepd-1-circular-44-2026',
        key: { family: 'FEPD', issuer: 'FEPD-1', type: 'circular', number: 44, year: 2026 },
        memo_no: 'BB/FEPD-1/2026-44',
        title_en: 'Export subsidy for software',
        title_bn: null,
        date_issued: '2026-10-15',
        date_effective: null,
        original_language: 'en',
        addressees: ['All Authorized Dealers'],
        signatory: null,
        body_en: 'Export subsidy at 6% applies to software and ITES.',
        body_original: 'Export subsidy at 6% applies to software and ITES.',
        summary_en: 'Software subsidy circular.',
        key_points_en: ['6% rate'],
        annexures: [],
        topics: ['export/cash-incentive'],
        tags: ['software'],
        applies_to: ['Authorized Dealers'],
        references: [],
        status: 'active',
        source: {
          sha256: sha256Buffer(samplePdf),
          pdf_path: '/pdfs/old-sample.pdf',
          original_filename: 'fepd-1-circular-44-2026-sample.pdf',
          pages: 1,
        },
        pipeline: {
          model: 'sample-fixture',
          prompt_version: '1.0.0',
          extracted_at: '2026-12-19T00:00:00.000Z',
          qa_warnings: [],
          human_reviewed: false,
        },
      });

      const res = await attachOfficialPdf(paths, 'fepd-1-circular-44-2026', officialPath);
      const expectedSha = sha256Buffer(officialPdf);
      expect(res.sha256).toBe(expectedSha);
      expect(res.originalFilename).toBe('official-fepd-44.pdf');

      const archivedBuf = fs.readFileSync(path.join(paths.publicPdfsDir, `${expectedSha}.pdf`));
      expect(archivedBuf.equals(officialPdf)).toBe(true);

      const updated = JSON.parse(fs.readFileSync(path.join(paths.circularsDir, 'fepd-1-circular-44-2026.json'), 'utf-8'));
      expect(updated.pipeline.model).toBe('official-pdf-attached');
      expect(updated.source.pdf_path).toBe(`/pdfs/${expectedSha}.pdf`);

      const manifest = JSON.parse(fs.readFileSync(paths.manifestPath, 'utf-8'));
      expect(manifest[expectedSha].slug).toBe('fepd-1-circular-44-2026');
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });
});
