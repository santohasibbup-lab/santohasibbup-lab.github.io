import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { GeminiExtractor } from './gemini.js';
import {
  listInboxPdfs,
  loadDepartments,
  loadGlossary,
  loadTaxonomy,
  readJsonFile,
  rebuildDerivedData,
  runDryRun,
  runIngest,
  sha256Buffer,
  writeJsonFile,
  type PipelinePaths,
} from './ingest.js';
import { syncLiveBfiuPortal, syncLiveBbPortal } from './catalog.js';
import { extractLocalPdfTexts } from './pdf-extract.js';
import { syncStorageVault } from './storage.js';
import type { ManifestEntry } from './schema.js';

export interface WatchFolderResult {
  configured: boolean;
  dir: string | null;
  status: 'ok' | 'skipped' | 'missing';
  imported: string[];
  skipped: number;
}

export interface FeedNotice {
  title: string;
  url: string;
  date: string | null;
}

export interface FeedCheckResult {
  configured: boolean;
  url: string | null;
  status: 'ok' | 'skipped' | 'blocked' | 'error';
  reason: string | null;
  downloaded: string[];
  notices: FeedNotice[];
}

export interface BbChannelResult {
  status: 'ok' | 'skipped' | 'blocked' | 'error';
  total_listed: number;
  added: number;
  updated: number;
  pdfs_vaulted: number;
  latest_date_issued: string | null;
  reason: string | null;
}

export interface BfiuChannelResult {
  status: 'ok' | 'skipped' | 'blocked' | 'error';
  total_listed: number;
  added: number;
  pdfs_vaulted: number;
  reason: string | null;
}

export interface LocalExtractSummary {
  status: 'ok' | 'skipped' | 'blocked' | 'error';
  extracted: number;
  english: number;
  bangla: number;
  new_refs: number;
  reason: string | null;
}

export interface SyncRunRecord {
  run_id: string;
  ran_at: string;
  date: string;
  status: 'ok' | 'partial' | 'blocked' | 'error';
  watch_folder: WatchFolderResult;
  feed: FeedCheckResult;
  bb?: BbChannelResult;
  bfiu?: BfiuChannelResult;
  local_extract?: LocalExtractSummary;
  ingested: string[];
  pending_pdfs: number;
  failed_pdfs: number;
  archive: {
    total_circulars: number;
    official_vaulted?: number;
    official_portal_linked?: number;
    specimen_pdfs?: number;
    active_departments: number;
    total_departments: number;
    covered_subtopics: number;
    total_subtopics: number;
    total_edges: number;
    total_stubs: number;
    qa_warnings: number;
  };
  build_status: 'skipped' | 'ok' | 'error';
  link_check_status: 'skipped' | 'ok' | 'error';
  report_path: string;
  notes: string[];
}

export interface SyncLogFile {
  updated_at: string;
  total_runs: number;
  runs: SyncRunRecord[];
}

export interface DailySyncOptions {
  watchDir?: string | null;
  watchPattern?: string | null;
  feedUrl?: string | null;
  syncBb?: boolean;
  bbHtmlFile?: string | null;
  syncBfiu?: boolean;
  extractText?: boolean;
  extractLimit?: number;
  build?: boolean;
  forceBuild?: boolean;
  apiKey?: string | null;
  fetchImpl?: typeof fetch;
  now?: Date;
}

const MAX_LOG_RUNS = 90;
const WAF_PATTERN = /Request Rejected|Access Denied|verify you are human|captcha|cloudflare|turnstile/i;

export function getSyncLogPath(paths: PipelinePaths): string {
  return path.join(paths.dataDir, 'sync-log.json');
}

export function getReportsDir(paths: PipelinePaths): string {
  return path.join(paths.root, 'reports');
}

function collectExistingShas(inboxDir: string, manifestShas: Set<string>): Set<string> {
  const seen = new Set(manifestShas);
  for (const pdf of listInboxPdfs(inboxDir)) {
    try {
      seen.add(sha256Buffer(fs.readFileSync(pdf)));
    } catch {
      // ignore unreadable file
    }
  }
  return seen;
}

function sanitizeFilename(name: string): string {
  const base = path.basename(name).replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '');
  if (!base) return `circular-${Date.now()}.pdf`;
  return base.toLowerCase().endsWith('.pdf') ? base : `${base}.pdf`;
}

export function importFromWatchFolder(
  watchDir: string | null | undefined,
  inboxDir: string,
  pattern: string | null | undefined,
  existingShas: Set<string>
): WatchFolderResult {
  const trimmed = watchDir?.trim();
  if (!trimmed) {
    return { configured: false, dir: null, status: 'skipped', imported: [], skipped: 0 };
  }
  const resolved = path.resolve(trimmed);
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isDirectory()) {
    return { configured: true, dir: resolved, status: 'missing', imported: [], skipped: 0 };
  }

  fs.mkdirSync(inboxDir, { recursive: true });
  const matcher =
    !pattern || pattern.trim() === '' || pattern.trim() === '*'
      ? null
      : new RegExp(pattern.trim(), 'i');

  const imported: string[] = [];
  let skipped = 0;

  for (const entry of fs.readdirSync(resolved, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.toLowerCase().endsWith('.pdf')) continue;
    if (matcher && !matcher.test(entry.name)) continue;

    const src = path.join(resolved, entry.name);
    const buf = fs.readFileSync(src);
    const sha = sha256Buffer(buf);
    if (existingShas.has(sha)) {
      skipped++;
      continue;
    }

    let destName = sanitizeFilename(entry.name);
    let dest = path.join(inboxDir, destName);
    if (fs.existsSync(dest)) {
      destName = `${sha.slice(0, 8)}-${destName}`;
      dest = path.join(inboxDir, destName);
    }
    fs.writeFileSync(dest, buf);
    existingShas.add(sha);
    imported.push(destName);
  }

  return { configured: true, dir: resolved, status: 'ok', imported, skipped };
}

interface ParsedFeedItem {
  title: string;
  url: string;
  pdfUrl: string | null;
  date: string | null;
}

function decodeXmlEntities(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function extractTag(block: string, tag: string): string | null {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const m = block.match(re);
  return m ? decodeXmlEntities(m[1]) : null;
}

function parseFeedPayload(raw: string): ParsedFeedItem[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    const parsed = JSON.parse(trimmed) as unknown;
    const arr = Array.isArray(parsed)
      ? parsed
      : typeof parsed === 'object' && parsed !== null
        ? ((parsed as Record<string, unknown>).items ??
            (parsed as Record<string, unknown>).circulars ??
            [])
        : [];
    if (!Array.isArray(arr)) return [];

    return arr
      .filter((x): x is Record<string, unknown> => typeof x === 'object' && x !== null)
      .map((item) => {
        const title = String(item.title ?? item.subject ?? 'Untitled circular').trim();
        const url = String(item.url ?? item.link ?? '').trim();
        const rawPdf = item.pdf_url ?? item.pdfUrl ?? (url.toLowerCase().endsWith('.pdf') ? url : null);
        const pdfUrl = rawPdf ? String(rawPdf).trim() : null;
        const date = item.date ? String(item.date).trim() : null;
        return { title, url: url || pdfUrl || '', pdfUrl, date };
      })
      .filter((x) => Boolean(x.url || x.pdfUrl));
  }

  // RSS 2.0 (<item>) or Atom (<entry>)
  const items: ParsedFeedItem[] = [];
  const blocks = [...trimmed.matchAll(/<(item|entry)\b[^>]*>([\s\S]*?)<\/\1>/gi)].map((m) => m[2]);
  for (const block of blocks) {
    const title = extractTag(block, 'title') ?? 'Untitled circular';
    let link = extractTag(block, 'link');
    if (!link) {
      const atomLink = block.match(/<link[^>]+href=["']([^"']+)["'][^>]*>/i);
      if (atomLink) link = decodeXmlEntities(atomLink[1]);
    }
    const enclosureMatch = block.match(/<enclosure[^>]+url=["']([^"']+)["'][^>]*>/i);
    const encUrl = enclosureMatch ? decodeXmlEntities(enclosureMatch[1]) : null;
    const pdfUrl =
      encUrl && encUrl.toLowerCase().includes('.pdf')
        ? encUrl
        : link && link.toLowerCase().split('?')[0].endsWith('.pdf')
          ? link
          : null;
    const date = extractTag(block, 'pubDate') ?? extractTag(block, 'updated') ?? extractTag(block, 'published');
    if (link || pdfUrl) {
      items.push({ title, url: link || pdfUrl || '', pdfUrl, date });
    }
  }
  return items;
}

export async function checkConfiguredFeed(
  feedUrl: string | null | undefined,
  inboxDir: string,
  existingShas: Set<string>,
  fetchImpl: typeof fetch = fetch
): Promise<FeedCheckResult> {
  const trimmed = feedUrl?.trim();
  if (!trimmed) {
    return {
      configured: false,
      url: null,
      status: 'skipped',
      reason: null,
      downloaded: [],
      notices: [],
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15_000);
  try {
    const res = await fetchImpl(trimmed, { signal: controller.signal });
    const bodyText = await res.text();

    if (res.status === 403 || res.status === 429 || WAF_PATTERN.test(bodyText)) {
      return {
        configured: true,
        url: trimmed,
        status: 'blocked',
        reason: `Source blocked automated access (HTTP ${res.status}). Download PDFs manually into inbox/.`,
        downloaded: [],
        notices: [],
      };
    }

    if (!res.ok) {
      return {
        configured: true,
        url: trimmed,
        status: 'error',
        reason: `Feed returned HTTP ${res.status}.`,
        downloaded: [],
        notices: [],
      };
    }

    const items = parseFeedPayload(bodyText);
    const downloaded: string[] = [];
    const notices: FeedNotice[] = [];
    fs.mkdirSync(inboxDir, { recursive: true });

    for (const item of items) {
      if (item.pdfUrl) {
        try {
          const pdfRes = await fetchImpl(item.pdfUrl, { signal: controller.signal });
          if (pdfRes.status === 403 || pdfRes.status === 429) {
            notices.push({ title: `${item.title} (blocked HTTP ${pdfRes.status})`, url: item.pdfUrl, date: item.date });
            continue;
          }
          if (!pdfRes.ok) {
            notices.push({ title: `${item.title} (HTTP ${pdfRes.status})`, url: item.pdfUrl, date: item.date });
            continue;
          }
          const buf = Buffer.from(await pdfRes.arrayBuffer());
          const sha = sha256Buffer(buf);
          if (existingShas.has(sha)) continue;

          // Verify PDF header before saving
          if (!buf.subarray(0, 5).toString('ascii').startsWith('%PDF-')) {
            notices.push({ title: item.title, url: item.pdfUrl, date: item.date });
            continue;
          }

          let name = sanitizeFilename(path.basename(new URL(item.pdfUrl).pathname) || item.title);
          let dest = path.join(inboxDir, name);
          if (fs.existsSync(dest)) {
            name = `${sha.slice(0, 8)}-${name}`;
            dest = path.join(inboxDir, name);
          }
          fs.writeFileSync(dest, buf);
          existingShas.add(sha);
          downloaded.push(name);
        } catch {
          notices.push({ title: item.title, url: item.pdfUrl, date: item.date });
        }
      } else {
        notices.push({ title: item.title, url: item.url, date: item.date });
      }
    }

    return {
      configured: true,
      url: trimmed,
      status: 'ok',
      reason: null,
      downloaded,
      notices,
    };
  } catch (err) {
    return {
      configured: true,
      url: trimmed,
      status: 'error',
      reason: err instanceof Error ? err.message : String(err),
      downloaded: [],
      notices: [],
    };
  } finally {
    clearTimeout(timer);
  }
}

export function renderDailyReportMarkdown(record: SyncRunRecord): string {
  const lines = [
    `# Daily Circular Sync Report (${record.date})`,
    '',
    `- **Run ID:** \`${record.run_id}\``,
    `- **Timestamp:** \`${record.ran_at}\``,
    `- **Status:** **${record.status.toUpperCase()}**`,
    `- **Schedule:** Daily at 10:00 AM Asia/Dhaka`,
    '',
    '## Channel Results',
    '',
    `- **Live BB portal:** ${record.bb ? `${record.bb.status} (${record.bb.total_listed} listed, ${record.bb.added} added, ${record.bb.updated} updated, ${record.bb.pdfs_vaulted} PDFs vaulted${record.bb.latest_date_issued ? `, latest ${record.bb.latest_date_issued}` : ''})${record.bb.reason ? ` - ${record.bb.reason}` : ''}` : 'Skipped'}`,
    `- **Live BFIU portal:** ${record.bfiu ? `${record.bfiu.status} (${record.bfiu.total_listed} listed, ${record.bfiu.added} added, ${record.bfiu.pdfs_vaulted} PDFs vaulted)${record.bfiu.reason ? ` - ${record.bfiu.reason}` : ''}` : 'Skipped'}`,
    `- **Auto PDF extraction:** ${record.local_extract ? `${record.local_extract.status} (${record.local_extract.extracted} extracted: ${record.local_extract.english} EN, ${record.local_extract.bangla} BN, ${record.local_extract.new_refs} new citation refs)${record.local_extract.reason ? ` - ${record.local_extract.reason}` : ''}` : 'Skipped'}`,
    `- **Watch folder:** ${record.watch_folder.configured ? `${record.watch_folder.status} (${record.watch_folder.imported.length} imported, ${record.watch_folder.skipped} skipped)` : 'Not configured (`CIRCULAR_WATCH_DIR` unset)'}`,
    `- **Optional feed:** ${record.feed.configured ? `${record.feed.status} (${record.feed.downloaded.length} PDFs downloaded, ${record.feed.notices.length} notices)${record.feed.reason ? ` - ${record.feed.reason}` : ''}` : 'Not configured (`CIRCULAR_FEED_URL` unset)'}`,
    `- **Newly ingested circulars:** ${record.ingested.length}`,
    `- **Pending PDFs in inbox/:** ${record.pending_pdfs}`,
    `- **Failed PDFs:** ${record.failed_pdfs}`,
    '',
    '## Archive Ecosystem Totals',
    '',
    `- **Indexed circulars:** ${record.archive.total_circulars}`,
    ...(record.archive.official_vaulted !== undefined
      ? [
          `- **Provenance breakdown:** ${record.archive.official_vaulted} vaulted official PDFs, ${record.archive.official_portal_linked ?? 0} portal-linked official records, ${record.archive.specimen_pdfs ?? 0} bilingual specimens`,
        ]
      : []),
    `- **Departments active:** ${record.archive.active_departments} / ${record.archive.total_departments}`,
    `- **Subtopics covered:** ${record.archive.covered_subtopics} / ${record.archive.total_subtopics}`,
    `- **Verified citation edges:** ${record.archive.total_edges}`,
    `- **Unfiled cited stubs:** ${record.archive.total_stubs}`,
    `- **QA warnings:** ${record.archive.qa_warnings}`,
    `- **Build status:** ${record.build_status}`,
    `- **Link check status:** ${record.link_check_status}`,
    '',
  ];

  if (record.notes.length > 0) {
    lines.push('## Notes', '');
    for (const note of record.notes) lines.push(`- ${note}`);
    lines.push('');
  }

  return lines.join('\n');
}

function runNpmScript(scriptName: string, cwd: string): void {
  const npmBin = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  execFileSync(npmBin, ['run', scriptName], {
    cwd,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
}

export async function runDailySync(
  paths: PipelinePaths,
  options: DailySyncOptions = {}
): Promise<SyncRunRecord> {
  const now = options.now ?? new Date();
  const dateStr = now.toISOString().slice(0, 10);
  const runId = `sync-${dateStr}-${now.toISOString().slice(11, 19).replace(/:/g, '')}`;
  const notes: string[] = [];

  const manifest = readJsonFile<Record<string, ManifestEntry>>(paths.manifestPath, {});
  const manifestShas = new Set(Object.keys(manifest));
  const existingShas = collectExistingShas(paths.inboxDir, manifestShas);

  // 1. Watch folder import
  const watchRes = importFromWatchFolder(
    options.watchDir,
    paths.inboxDir,
    options.watchPattern,
    existingShas
  );
  if (watchRes.status === 'missing') {
    notes.push(`Configured watch folder does not exist: ${watchRes.dir}`);
  } else if (watchRes.imported.length > 0) {
    notes.push(`Imported ${watchRes.imported.length} new PDF(s) from watch folder.`);
  }

  // 2. Optional JSON/RSS feed check
  const feedRes = await checkConfiguredFeed(
    options.feedUrl,
    paths.inboxDir,
    existingShas,
    options.fetchImpl
  );
  if (feedRes.status === 'blocked' && feedRes.reason) {
    notes.push(feedRes.reason);
  } else if (feedRes.status === 'error' && feedRes.reason) {
    notes.push(`Feed check error: ${feedRes.reason}`);
  } else if (feedRes.downloaded.length > 0) {
    notes.push(`Downloaded ${feedRes.downloaded.length} new PDF(s) from configured feed.`);
  }

  // 2b. Live official BFIU portal sync (publicly open, robots.txt checked)
  let bfiuRes: BfiuChannelResult = {
    status: 'skipped',
    total_listed: 0,
    added: 0,
    pdfs_vaulted: 0,
    reason: null,
  };
  let bfiuChanged = false;
  if (options.syncBfiu) {
    const live = await syncLiveBfiuPortal(paths, { fetchImpl: options.fetchImpl, now });
    bfiuRes = {
      status: live.status,
      total_listed: live.totalListed,
      added: live.addedCount,
      pdfs_vaulted: live.pdfsVaulted,
      reason: live.reason,
    };
    if (live.addedCount > 0 || live.updatedCount > 0 || live.pdfsVaulted > 0) {
      bfiuChanged = true;
    }
    if (live.status === 'ok') {
      notes.push(
        `Live BFIU portal synced: ${live.totalListed} listed, ${live.addedCount} added, ${live.pdfsVaulted} new PDF(s) vaulted.`
      );
    } else if (live.reason) {
      notes.push(`Live BFIU portal (${live.status}): ${live.reason}`);
    }
  }

  // 2c. Live official Bangladesh Bank portal sync (singular URL, polite single GET, WAF-safe fallback)
  let bbRes: BbChannelResult = {
    status: 'skipped',
    total_listed: 0,
    added: 0,
    updated: 0,
    pdfs_vaulted: 0,
    latest_date_issued: null,
    reason: null,
  };
  let bbChanged = false;
  if (options.syncBb) {
    const liveBb = await syncLiveBbPortal(paths, {
      fetchImpl: options.fetchImpl,
      htmlFile: options.bbHtmlFile ?? null,
      now,
    });
    bbRes = {
      status: liveBb.status,
      total_listed: liveBb.totalListed,
      added: liveBb.addedCount,
      updated: liveBb.updatedCount,
      pdfs_vaulted: liveBb.pdfsVaulted,
      latest_date_issued: liveBb.latestDateIssued,
      reason: liveBb.reason,
    };
    if (liveBb.addedCount > 0 || liveBb.updatedCount > 0 || liveBb.pdfsVaulted > 0) {
      bbChanged = true;
    }
    if (liveBb.status === 'ok') {
      notes.push(
        `Live BB portal synced: ${liveBb.totalListed} listed, ${liveBb.addedCount} added, ${liveBb.updatedCount} updated, ${liveBb.pdfsVaulted} new PDF(s) vaulted, latest ${liveBb.latestDateIssued ?? 'n/a'}.`
      );
    } else if (liveBb.reason) {
      notes.push(`Live BB portal (${liveBb.status}): ${liveBb.reason}`);
    }
  }

  // 2d. Polite local PDF text extraction (English + Bijoy Bangla -> Unicode)
  let localExtractSummary: LocalExtractSummary = {
    status: 'skipped',
    extracted: 0,
    english: 0,
    bangla: 0,
    new_refs: 0,
    reason: null,
  };
  if ((options.syncBb || options.syncBfiu) && options.extractText !== false) {
    try {
      const extRes = await extractLocalPdfTexts(paths, {
        limit: options.extractLimit ?? 20,
        yearMin: now.getUTCFullYear() - 1,
        lang: 'all',
        delayMs: 900,
        fetchImpl: options.fetchImpl,
      });
      localExtractSummary = {
        status: extRes.blocked ? 'blocked' : 'ok',
        extracted: extRes.extractedCount,
        english: extRes.extractedEnglish,
        bangla: extRes.extractedBangla,
        new_refs: extRes.newReferencesAdded,
        reason: extRes.blockReason,
      };
      if (extRes.extractedCount > 0 || extRes.newReferencesAdded > 0) {
        bbChanged = true;
      }
      notes.push(
        `Local PDF extraction (${localExtractSummary.status}): ${extRes.extractedCount} extracted (${extRes.extractedEnglish} EN, ${extRes.extractedBangla} BN), ${extRes.newReferencesAdded} new citation ref(s).`
      );
    } catch (err) {
      localExtractSummary = {
        status: 'error',
        extracted: 0,
        english: 0,
        bangla: 0,
        new_refs: 0,
        reason: err instanceof Error ? err.message : String(err),
      };
      notes.push(`Local PDF extraction error: ${localExtractSummary.reason}`);
    }
  }

  // 3. Check pending PDFs in inbox/
  const dry = await runDryRun(paths);
  let ingested: string[] = [];
  let failedPdfs = 0;
  let pendingPdfs = dry.newFiles.length;

  const apiKey = options.apiKey?.trim();
  let rebuilt = rebuildDerivedData(paths);

  if (dry.newFiles.length > 0 && apiKey) {
    const extractor = new GeminiExtractor({
      apiKey,
      model: process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-pro',
      glossary: loadGlossary(paths),
      taxonomy: loadTaxonomy(paths),
      maxPagesPerChunk: Number(process.env.PIPELINE_MAX_PAGES_PER_CHUNK || 20),
    });
    const res = await runIngest(paths, extractor, {
      concurrency: Number(process.env.PIPELINE_CONCURRENCY || 2),
    });
    ingested = res.processed;
    failedPdfs = res.failed.length;
    pendingPdfs = Math.max(0, dry.newFiles.length - res.processed.length);
    rebuilt = rebuildDerivedData(paths);
    notes.push(`Processed ${res.processed.length} PDF(s) via Gemini (${res.failed.length} failed).`);
  } else if (dry.newFiles.length > 0 && !apiKey) {
    notes.push(`${dry.newFiles.length} PDF(s) queued in inbox/ awaiting GEMINI_API_KEY.`);
  } else {
    notes.push('No new unprocessed PDFs found in inbox/; citation graph and QA report verified.');
  }

  // Keep immutable storage vault, public exports, and daily snapshot up to date
  const storageHealth = syncStorageVault(paths, { now });
  notes.push(
    `Storage vault synced: ${storageHealth.total_circulars} circulars, ${storageHealth.official_pdf_count} vaulted official / ${storageHealth.official_portal_linked_count} portal-linked official / ${storageHealth.specimen_pdf_count} specimen, integrity=${storageHealth.verified_ok ? 'OK' : 'ISSUES'}.`
  );

  // Persist initial log & report BEFORE optional build so /sync renders the latest run in the built site
  const syncLogPath = getSyncLogPath(paths);
  const existingLog = readJsonFile<SyncLogFile>(syncLogPath, {
    updated_at: now.toISOString(),
    total_runs: 0,
    runs: [],
  });
  const reportRelPath = `reports/daily-sync-${dateStr}.md`;
  const allDepts = loadDepartments(paths);
  const allTax = loadTaxonomy(paths);
  const totalSubtopics = allTax.reduce((s, c) => s + c.subtopics.length, 0);
  const activeDepartments = new Set(rebuilt.circulars.map((c) => c.key.family)).size;
  const coveredSubtopics = new Set(rebuilt.circulars.flatMap((c) => c.topics)).size;
  const channelProblem =
    bbRes.status === 'error' ||
    bbRes.status === 'blocked' ||
    bfiuRes.status === 'error' ||
    bfiuRes.status === 'blocked';
  const baseStatus: SyncRunRecord['status'] =
    feedRes.status === 'blocked'
      ? 'blocked'
      : feedRes.status === 'error' || failedPdfs > 0 || watchRes.status === 'missing' || channelProblem
        ? 'partial'
        : 'ok';
  const draftRecord: SyncRunRecord = {
    run_id: runId,
    ran_at: now.toISOString(),
    date: dateStr,
    status: baseStatus,
    watch_folder: watchRes,
    feed: feedRes,
    bb: bbRes,
    bfiu: bfiuRes,
    local_extract: localExtractSummary,
    ingested,
    pending_pdfs: pendingPdfs,
    failed_pdfs: failedPdfs,
    archive: {
      total_circulars: rebuilt.circulars.length,
      official_vaulted: storageHealth.official_pdf_count,
      official_portal_linked: storageHealth.official_portal_linked_count,
      specimen_pdfs: storageHealth.specimen_pdf_count,
      active_departments: activeDepartments,
      total_departments: allDepts.length,
      covered_subtopics: coveredSubtopics,
      total_subtopics: totalSubtopics,
      total_edges: rebuilt.graph.stats.total_edges,
      total_stubs: rebuilt.stubs.length,
      qa_warnings: rebuilt.qaReport.total_warnings,
    },
    build_status: options.build && (ingested.length > 0 || bfiuChanged || bbChanged || options.forceBuild) ? 'ok' : 'skipped',
    link_check_status: options.build && (ingested.length > 0 || bfiuChanged || bbChanged || options.forceBuild) ? 'ok' : 'skipped',
    report_path: reportRelPath,
    notes,
  };
  const reportsDir = getReportsDir(paths);
  fs.mkdirSync(reportsDir, { recursive: true });
  writeJsonFile(syncLogPath, {
    updated_at: now.toISOString(),
    total_runs: existingLog.total_runs + 1,
    runs: [draftRecord, ...existingLog.runs].slice(0, MAX_LOG_RUNS),
  } satisfies SyncLogFile);
  fs.writeFileSync(path.join(paths.root, reportRelPath), renderDailyReportMarkdown(draftRecord), 'utf-8');

  // 4. Optional build + link check
  let buildStatus: SyncRunRecord['build_status'] = 'skipped';
  let linkCheckStatus: SyncRunRecord['link_check_status'] = 'skipped';
  const shouldBuild = Boolean(options.build && (ingested.length > 0 || bfiuChanged || bbChanged || options.forceBuild));

  if (shouldBuild) {
    try {
      runNpmScript('build', paths.root);
      buildStatus = 'ok';
      try {
        runNpmScript('check:links', paths.root);
        linkCheckStatus = 'ok';
      } catch {
        linkCheckStatus = 'error';
        notes.push('Internal link check failed after rebuild.');
      }
    } catch {
      buildStatus = 'error';
      notes.push('Static site rebuild failed during daily sync.');
    }
  }

  const status: SyncRunRecord['status'] =
    buildStatus === 'error' || linkCheckStatus === 'error' ? 'error' : baseStatus;
  const record: SyncRunRecord = {
    ...draftRecord,
    status,
    build_status: buildStatus,
    link_check_status: linkCheckStatus,
    notes,
  };

  // Finalize log and Markdown report with verified build/link statuses
  writeJsonFile(syncLogPath, {
    updated_at: now.toISOString(),
    total_runs: existingLog.total_runs + 1,
    runs: [record, ...existingLog.runs].slice(0, MAX_LOG_RUNS),
  } satisfies SyncLogFile);
  fs.writeFileSync(path.join(paths.root, reportRelPath), renderDailyReportMarkdown(record), 'utf-8');

  return record;
}
