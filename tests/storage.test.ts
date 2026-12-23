import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { getDefaultPaths, rebuildDerivedData, sha256Buffer, writeJsonFile } from '../pipeline/src/ingest.js';
import { autoAttachFolder, getStoragePaths, syncStorageVault, verifyStorage } from '../pipeline/src/storage.js';

async function makePdf(text: string): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([400, 400]);
  page.drawText(text, { x: 40, y: 350, size: 12 });
  return Buffer.from(await doc.save());
}

async function seedTempArchive(tmpRoot: string) {
  const paths = getDefaultPaths(tmpRoot);
  fs.mkdirSync(paths.circularsDir, { recursive: true });
  fs.mkdirSync(paths.publicPdfsDir, { recursive: true });
  for (const f of ['departments.json', 'taxonomy.json', 'glossary.json']) {
    fs.copyFileSync(path.resolve(process.cwd(), 'data', f), path.join(paths.dataDir, f));
  }

  const pdfBuf = await makePdf('Sample FEPD-1 Circular 44');
  const sha = sha256Buffer(pdfBuf);
  fs.writeFileSync(path.join(paths.publicPdfsDir, `${sha}.pdf`), pdfBuf);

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
    body_en: 'Cash incentive at 6% applies to software and ITES.',
    body_original: 'Cash incentive at 6% applies to software and ITES.',
    summary_en: 'Software subsidy circular.',
    key_points_en: ['6% rate'],
    annexures: [],
    topics: ['export/cash-incentive'],
    tags: ['software'],
    applies_to: ['Authorized Dealers'],
    references: [],
    status: 'active',
    source: { sha256: sha, pdf_path: `/pdfs/${sha}.pdf`, original_filename: 'fepd-44-sample.pdf', pages: 1 },
    pipeline: {
      model: 'sample-fixture',
      prompt_version: '1.0.0',
      extracted_at: '2026-12-23T00:00:00.000Z',
      qa_warnings: [],
      human_reviewed: false,
    },
  });

  rebuildDerivedData(paths);
  return { paths, sha };
}

describe('circular storage vault and export engine', () => {
  it('mirrors PDFs, generates all exports and snapshot, and passes SHA-256 verification', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bb-storage-ok-'));
    try {
      const { paths } = await seedTempArchive(tmp);
      const sp = getStoragePaths(paths);
      const report = syncStorageVault(paths, { now: new Date('2026-12-23T06:00:00.000Z') });

      expect(report.verified_ok).toBe(true);
      expect(report.total_circulars).toBe(1);
      expect(report.vault_pdf_count).toBe(1);
      expect(report.latest_snapshot).toBe('snapshot-2026-12-23.json');

      for (const f of ['circulars.jsonl', 'archive-index.json', 'circulars.csv', 'graph.json']) {
        expect(fs.existsSync(path.join(sp.catalogDir, f))).toBe(true);
        expect(fs.existsSync(path.join(sp.publicExportsDir, f))).toBe(true);
      }
      expect(fs.existsSync(path.join(sp.snapshotsDir, 'snapshot-2026-12-23.json'))).toBe(true);
      expect(fs.existsSync(sp.healthPath)).toBe(true);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('detects tampered vault PDF bytes during verifyStorage', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bb-storage-bad-'));
    try {
      const { paths, sha } = await seedTempArchive(tmp);
      const sp = getStoragePaths(paths);
      syncStorageVault(paths, { now: new Date('2026-12-23T06:00:00.000Z') });

      fs.writeFileSync(path.join(sp.vaultPdfsDir, `${sha}.pdf`), Buffer.from('%PDF-corrupted'));
      const check = verifyStorage(paths);
      expect(check.verified_ok).toBe(false);
      expect(check.issues.some((i) => i.includes('SHA-256 mismatch'))).toBe(true);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('auto-attaches matching official PDFs and queues unmatched PDFs to inbox/', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bb-storage-auto-'));
    try {
      const { paths } = await seedTempArchive(tmp);
      const downloads = path.join(tmp, 'downloads');
      fs.mkdirSync(downloads, { recursive: true });

      const official = await makePdf('Official FEPD-1 Circular 44 (2026)');
      const unknown = await makePdf('Brand New Unseen Circular');
      fs.writeFileSync(path.join(downloads, 'FEPD-1 Circular 44 2026.pdf'), official);
      fs.writeFileSync(path.join(downloads, 'mystery-notice.pdf'), unknown);

      const res = await autoAttachFolder(paths, downloads);
      expect(res.attached).toHaveLength(1);
      expect(res.attached[0].slug).toBe('fepd-1-circular-44-2026');
      expect(res.queuedToInbox).toEqual(['mystery-notice.pdf']);

      const updated = JSON.parse(
        fs.readFileSync(path.join(paths.circularsDir, 'fepd-1-circular-44-2026.json'), 'utf-8')
      );
      expect(updated.pipeline.model).toBe('official-pdf-attached');
      expect(fs.existsSync(path.join(paths.inboxDir, 'mystery-notice.pdf'))).toBe(true);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
