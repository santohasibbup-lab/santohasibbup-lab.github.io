import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { getDefaultPaths, writeJsonFile } from '../pipeline/src/ingest.js';
import {
  checkConfiguredFeed,
  importFromWatchFolder,
  runDailySync,
} from '../pipeline/src/sync.js';

async function makePdf(label: string): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([400, 400]);
  page.drawText(label, { x: 40, y: 350, size: 12 });
  return Buffer.from(await doc.save());
}

describe('daily circular sync engine', () => {
  it('imports new PDFs from watch folder and deduplicates repeats by SHA-256', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bb-sync-watch-'));
    try {
      const watchDir = path.join(tmp, 'watch');
      const inboxDir = path.join(tmp, 'inbox');
      fs.mkdirSync(watchDir, { recursive: true });
      fs.writeFileSync(path.join(watchDir, 'FEPD-44.pdf'), await makePdf('FEPD 44'));
      fs.writeFileSync(path.join(watchDir, 'notes.txt'), 'ignored');

      const seen = new Set<string>();
      const first = importFromWatchFolder(watchDir, inboxDir, '*', seen);
      expect(first.status).toBe('ok');
      expect(first.imported).toHaveLength(1);
      expect(first.skipped).toBe(0);

      const second = importFromWatchFolder(watchDir, inboxDir, '*', seen);
      expect(second.imported).toHaveLength(0);
      expect(second.skipped).toBe(1);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('parses JSON and RSS feeds and downloads direct PDFs', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bb-sync-feed-'));
    try {
      const inboxDir = path.join(tmp, 'inbox');
      const pdfA = await makePdf('Feed PDF A');
      const pdfB = await makePdf('Feed PDF B');

      const mockJsonFetch: typeof fetch = async (input) => {
        const url = String(input);
        if (url.endsWith('.pdf')) return new Response(new Uint8Array(pdfA), { status: 200 });
        return new Response(
          JSON.stringify({
            items: [
              { title: 'FEPD 99', pdf_url: 'https://example.test/fepd-99.pdf', date: '2026-12-19' },
              { title: 'Press Notice', url: 'https://example.test/notice', date: '2026-12-19' },
            ],
          }),
          { status: 200 }
        );
      };

      const jsonRes = await checkConfiguredFeed('https://example.test/feed.json', inboxDir, new Set(), mockJsonFetch);
      expect(jsonRes.status).toBe('ok');
      expect(jsonRes.downloaded).toHaveLength(1);
      expect(jsonRes.notices).toHaveLength(1);

      const mockRssFetch: typeof fetch = async (input) => {
        const url = String(input);
        if (url.endsWith('.pdf')) return new Response(new Uint8Array(pdfB), { status: 200 });
        return new Response(
          `<rss><channel><item><title>BRPD 05</title><link>https://example.test/brpd-05.pdf</link><pubDate>Sat, 19 Dec 2026 04:00:00 GMT</pubDate></item></channel></rss>`,
          { status: 200 }
        );
      };

      const rssRes = await checkConfiguredFeed('https://example.test/feed.xml', inboxDir, new Set(), mockRssFetch);
      expect(rssRes.status).toBe('ok');
      expect(rssRes.downloaded).toHaveLength(1);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('logs blocked status gracefully on HTTP 403 or WAF Request Rejected', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bb-sync-waf-'));
    try {
      const inboxDir = path.join(tmp, 'inbox');
      const wafFetch: typeof fetch = async () =>
        new Response('<html><body>Request Rejected</body></html>', { status: 200 });

      const res = await checkConfiguredFeed('https://example.test/blocked', inboxDir, new Set(), wafFetch);
      expect(res.status).toBe('blocked');
      expect(res.downloaded).toHaveLength(0);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('writes sync-log.json and daily markdown report with run history cap', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bb-sync-run-'));
    try {
      const paths = getDefaultPaths(tmp);
      fs.mkdirSync(paths.dataDir, { recursive: true });
      fs.mkdirSync(paths.circularsDir, { recursive: true });
      fs.mkdirSync(paths.inboxDir, { recursive: true });
      for (const f of ['departments.json', 'taxonomy.json', 'glossary.json']) {
        fs.copyFileSync(path.resolve(process.cwd(), 'data', f), path.join(paths.dataDir, f));
      }

      // Seed 95 old runs to confirm 90-run rotation cap
      const oldRuns = Array.from({ length: 95 }, (_, i) => ({
        run_id: `old-${i}`,
        ran_at: '2026-01-01T00:00:00.000Z',
        date: '2026-01-01',
        status: 'ok',
        watch_folder: { configured: false, dir: null, status: 'skipped', imported: [], skipped: 0 },
        feed: { configured: false, url: null, status: 'skipped', reason: null, downloaded: [], notices: [] },
        ingested: [],
        pending_pdfs: 0,
        failed_pdfs: 0,
        archive: {
          total_circulars: 0,
          active_departments: 0,
          total_departments: 18,
          covered_subtopics: 0,
          total_subtopics: 27,
          total_edges: 0,
          total_stubs: 0,
          qa_warnings: 0,
        },
        build_status: 'skipped',
        link_check_status: 'skipped',
        report_path: 'reports/daily-sync-2026-01-01.md',
        notes: [],
      }));
      writeJsonFile(path.join(paths.dataDir, 'sync-log.json'), {
        updated_at: '2026-01-01T00:00:00.000Z',
        total_runs: 95,
        runs: oldRuns,
      });

      const rec = await runDailySync(paths, { now: new Date('2026-12-19T04:00:00.000Z') });
      expect(rec.status).toBe('ok');
      expect(rec.report_path).toBe('reports/daily-sync-2026-12-19.md');
      expect(fs.existsSync(path.join(paths.root, rec.report_path))).toBe(true);

      const log = JSON.parse(fs.readFileSync(path.join(paths.dataDir, 'sync-log.json'), 'utf-8'));
      expect(log.total_runs).toBe(96);
      expect(log.runs).toHaveLength(90);
      expect(log.runs[0].run_id).toBe(rec.run_id);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
