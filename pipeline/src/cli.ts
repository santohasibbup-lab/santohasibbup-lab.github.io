import 'dotenv/config';
import { GeminiExtractor } from './gemini.js';
import {
  attachOfficialPdf,
  getDefaultPaths,
  loadGlossary,
  loadTaxonomy,
  rebuildDerivedData,
  runDryRun,
  runIngest,
} from './ingest.js';
import { syncLiveBbPortal, syncLiveBfiuPortal } from './catalog.js';
import { extractLocalPdfTexts } from './pdf-extract.js';
import { importFromWatchFolder, runDailySync } from './sync.js';
import { autoAttachFolder, syncStorageVault, verifyStorage } from './storage.js';
import { readJsonFile } from './ingest.js';
import type { ManifestEntry } from './schema.js';

function getArgValue(args: string[], flag: string): string | undefined {
  const idx = args.indexOf(flag);
  if (idx !== -1 && idx + 1 < args.length) return args[idx + 1];
  return undefined;
}

async function main() {
  const args = process.argv.slice(2);
  const command = args[0] && !args[0].startsWith('--') ? args[0] : 'ingest';
  const dryRun = args.includes('--dry-run');
  const only = getArgValue(args, '--only');
  const reprocess = getArgValue(args, '--reprocess');
  const paths = getDefaultPaths();

  if (command === 'extract-text') {
    const limitArg = getArgValue(args, '--limit');
    const yearArg = getArgValue(args, '--year');
    const langArg = (getArgValue(args, '--lang') ?? 'all') as 'en' | 'bn' | 'all';
    const vaultedOnly = args.includes('--vaulted-only');
    const delayArg = getArgValue(args, '--delay');
    const res = await extractLocalPdfTexts(paths, {
      limit: limitArg ? Number(limitArg) : 120,
      yearMin: yearArg ? Number(yearArg) : 2026,
      lang: langArg,
      vaultedOnly,
      delayMs: delayArg ? Number(delayArg) : 800,
    });
    console.log('=== Local PDF Text Extraction Complete ===');
    console.log(`Vaulted scanned  : ${res.vaultedScanned} (${res.vaultedExtracted} extracted)`);
    console.log(`Remote fetched   : ${res.fetchedCount} (${res.failedCount} failed)`);
    console.log(`Total extracted  : ${res.extractedCount} (EN: ${res.extractedEnglish}, BN: ${res.extractedBangla})`);
    console.log(`Skipped (scan/legacy): ${res.skippedGarbledOrEmpty}`);
    console.log(`New body refs    : ${res.newReferencesAdded}`);
    if (res.blocked) console.log(`BLOCKED cleanly  : ${res.blockReason}`);
    return;
  }

  if (command === 'sync-bb') {
    const htmlFile = getArgValue(args, '--bb-html') ?? null;
    const vaultPdfs = !args.includes('--no-vault');
    const res = await syncLiveBbPortal(paths, { htmlFile, vaultPdfs });
    console.log(`=== Live BB Sync (${res.status.toUpperCase()}) ===`);
    console.log(`Listed           : ${res.totalListed} (dup URLs skipped: ${res.skippedDuplicateUrls})`);
    console.log(`Added / Updated  : ${res.addedCount} / ${res.updatedCount}`);
    console.log(`Enriched existing: ${res.enrichedExisting}`);
    console.log(`Deduped vs BFIU  : ${res.dedupedFromBfiu}`);
    console.log(`Skipped invalid  : ${res.skippedInvalid}`);
    console.log(`PDFs vaulted     : ${res.pdfsVaulted} (${(res.vaultedBytes / 1024 / 1024).toFixed(2)} MB)`);
    console.log(`Latest issued    : ${res.latestDateIssued ?? 'n/a'}`);
    if (res.reason) console.log(`Reason           : ${res.reason}`);
    if (res.status === 'ok') {
      rebuildDerivedData(paths);
      syncStorageVault(paths);
    }
    return;
  }

  if (command === 'sync-bfiu') {
    const res = await syncLiveBfiuPortal(paths);
    console.log(`=== Live BFIU Sync (${res.status.toUpperCase()}) ===`);
    console.log(`Listed           : ${res.totalListed}`);
    console.log(`Added / Updated  : ${res.addedCount} / ${res.updatedCount}`);
    console.log(`Enriched existing: ${res.enrichedExisting}`);
    console.log(`PDFs vaulted     : ${res.pdfsVaulted} (${(res.vaultedBytes / 1024 / 1024).toFixed(2)} MB)`);
    console.log(`Deduped from BB  : ${res.dedupedFromBb}`);
    if (res.reason) console.log(`Reason           : ${res.reason}`);
    if (res.status === 'ok') {
      rebuildDerivedData(paths);
      syncStorageVault(paths);
    }
    return;
  }

  if (command === 'storage-sync') {
    const report = syncStorageVault(paths);
    console.log('=== Circular Storage Vault Synced ===');
    console.log(`Verified OK   : ${report.verified_ok}`);
    console.log(`Circulars     : ${report.total_circulars} (${report.official_pdf_count} vaulted official / ${report.official_portal_linked_count} portal-linked official / ${report.specimen_pdf_count} specimen)`);
    console.log(`Vault PDFs    : ${report.vault_pdf_count} (${(report.total_pdf_bytes / 1024).toFixed(1)} KB)`);
    console.log(`Coverage      : ${report.active_departments}/${report.total_departments} depts, ${report.covered_subtopics}/${report.total_subtopics} subtopics`);
    console.log(`Latest issued : ${report.latest_date_issued ?? 'n/a'}`);
    console.log(`Snapshot      : ${report.latest_snapshot ?? 'n/a'}`);
    if (!report.verified_ok) {
      for (const issue of report.issues) console.error(`  ISSUE: ${issue}`);
      process.exit(1);
    }
    return;
  }

  if (command === 'storage-verify') {
    const report = verifyStorage(paths);
    console.log(`Storage verification: ${report.verified_ok ? 'PASSED' : 'FAILED'} (${report.total_circulars} circulars, ${report.issues.length} issue(s))`);
    if (!report.verified_ok) {
      for (const issue of report.issues) console.error(`  ISSUE: ${issue}`);
      process.exit(1);
    }
    return;
  }

  if (command === 'auto-attach') {
    const dir = args[1];
    if (!dir) {
      console.error('Usage: npm run storage:auto-attach -- <folder-with-official-pdfs>');
      process.exit(1);
    }
    const res = await autoAttachFolder(paths, dir);
    console.log(`Auto-attach complete: ${res.attached.length} attached, ${res.queuedToInbox.length} queued to inbox/, ${res.skipped} skipped.`);
    for (const a of res.attached) {
      console.log(`  ATTACHED ${a.file} -> ${a.slug} (sha256:${a.sha256.slice(0, 12)}...)`);
    }
    return;
  }

  if (command === 'attach-pdf') {
    const slug = args[1];
    const pdfFile = args[2];
    if (!slug || !pdfFile) {
      console.error('Usage: npm run attach:pdf -- <slug> <path-to-official.pdf>');
      process.exit(1);
    }
    const res = await attachOfficialPdf(paths, slug, pdfFile);
    console.log(`Attached official PDF byte-for-byte to "${res.slug}":`);
    console.log(`  Source file : ${res.originalFilename} (${res.pages} page(s))`);
    console.log(`  Archived    : public${res.pdfPath}`);
    console.log(`  SHA-256     : ${res.sha256}`);
    console.log('Run "npm run build" to update the static site.');
    return;
  }

  if (command === 'import-folder') {
    const dir = args[1] && !args[1].startsWith('--') ? args[1] : process.env.CIRCULAR_WATCH_DIR;
    if (!dir) {
      console.error('Usage: npm run import:folder -- <folder-path> [--pattern <regex>]');
      process.exit(1);
    }
    const pattern = getArgValue(args, '--pattern') ?? process.env.CIRCULAR_WATCH_PATTERN ?? '*';
    const manifest = readJsonFile<Record<string, ManifestEntry>>(paths.manifestPath, {});
    const res = importFromWatchFolder(dir, paths.inboxDir, pattern, new Set(Object.keys(manifest)));
    console.log(`Watch folder (${res.status}): ${res.imported.length} imported, ${res.skipped} duplicate(s) skipped.`);
    return;
  }

  if (command === 'sync') {
    const watchDir = getArgValue(args, '--watch') ?? process.env.CIRCULAR_WATCH_DIR ?? null;
    const watchPattern = getArgValue(args, '--pattern') ?? process.env.CIRCULAR_WATCH_PATTERN ?? '*';
    const feedUrl = getArgValue(args, '--feed') ?? process.env.CIRCULAR_FEED_URL ?? null;
    const build = args.includes('--build');
    const forceBuild = args.includes('--force-build');
    const syncBfiu = !args.includes('--no-bfiu');
    const syncBb = !args.includes('--no-bb');
    const extractText = !args.includes('--no-extract');
    const bbHtmlFile = getArgValue(args, '--bb-html') ?? null;

    const record = await runDailySync(paths, {
      watchDir,
      watchPattern,
      feedUrl,
      syncBb,
      bbHtmlFile,
      syncBfiu,
      extractText,
      build,
      forceBuild,
      apiKey: process.env.GEMINI_API_KEY?.trim() || null,
    });
    console.log(`=== Daily Sync Complete (${record.status.toUpperCase()}) ===`);
    console.log(`Run ID    : ${record.run_id}`);
    console.log(`BB        : ${record.bb?.status ?? 'skipped'} (${record.bb?.total_listed ?? 0} listed, ${record.bb?.added ?? 0} added, ${record.bb?.updated ?? 0} updated, ${record.bb?.pdfs_vaulted ?? 0} vaulted, latest ${record.bb?.latest_date_issued ?? 'n/a'})`);
    console.log(`BFIU      : ${record.bfiu?.status ?? 'skipped'} (${record.bfiu?.total_listed ?? 0} listed, ${record.bfiu?.added ?? 0} added, ${record.bfiu?.pdfs_vaulted ?? 0} vaulted)`);
    console.log(`Watch     : ${record.watch_folder.status} (${record.watch_folder.imported.length} imported, ${record.watch_folder.skipped} skipped)`);
    console.log(`Feed      : ${record.feed.status} (${record.feed.downloaded.length} downloaded, ${record.feed.notices.length} notices)`);
    console.log(`Ingested  : ${record.ingested.length} | Pending PDFs: ${record.pending_pdfs} | Failed: ${record.failed_pdfs}`);
    console.log(`Archive   : ${record.archive.total_circulars} circulars, ${record.archive.active_departments}/${record.archive.total_departments} depts, ${record.archive.covered_subtopics}/${record.archive.total_subtopics} subtopics, ${record.archive.qa_warnings} QA warnings`);
    console.log(`Build     : ${record.build_status} | Link check: ${record.link_check_status}`);
    console.log(`Report    : ${record.report_path}`);
    return;
  }

  if (command === 'resolve') {
    const { circulars, stubs, graph, qaReport } = rebuildDerivedData(paths);
    console.log(
      `Resolved ${circulars.length} circular(s), ${graph.stats.total_edges} edge(s), ${stubs.length} missing stub(s), ${qaReport.total_warnings} QA warning(s).`
    );
    return;
  }

  if (command === 'report') {
    const { circulars, stubs, qaReport } = rebuildDerivedData(paths);
    console.log('=== Bangladesh Bank Circular Archive Report ===');
    console.log(`Circulars indexed : ${circulars.length}`);
    console.log(`Missing (stubs)   : ${stubs.length}`);
    console.log(`QA warnings       : ${qaReport.total_warnings} across ${qaReport.circulars_with_warnings} circular(s)`);
    if (qaReport.circulars_with_warnings > 0) {
      console.log('\nCirculars with QA warnings:');
      for (const e of qaReport.entries.filter((x) => x.warnings.length > 0)) {
        console.log(`  - ${e.slug} (${e.warnings.length})`);
        for (const w of e.warnings) console.log(`      • ${w}`);
      }
    }
    if (stubs.length > 0) {
      console.log('\nTop missing cited circulars (download these next into inbox/):');
      for (const s of stubs.slice(0, 15)) {
        console.log(`  - [${s.citation_count}x] ${s.slug}: ${s.raw_texts_en[0] ?? s.raw_texts[0]}`);
      }
    }
    return;
  }

  if (dryRun) {
    const summary = await runDryRun(paths, { only });
    console.log('=== Pipeline Dry Run ===');
    console.log(`PDFs found in inbox/   : ${summary.totalFiles}`);
    console.log(`Already processed skip : ${summary.skippedDuplicates}`);
    console.log(`New PDFs to process    : ${summary.newFiles.length}`);
    console.log(`Total new pages        : ${summary.totalNewPages}`);
    console.log(`Est. input tokens      : ~${summary.totalEstInputTokens.toLocaleString()}`);
    console.log(`Est. output tokens     : ~${summary.totalEstOutputTokens.toLocaleString()}`);
    for (const f of summary.newFiles) {
      console.log(`  - ${f.filename} (${f.pages} page(s), sha256:${f.sha256.slice(0, 10)}...)`);
    }
    return;
  }

  // Real ingestion requires GEMINI_API_KEY
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    console.error('Error: GEMINI_API_KEY is not set.');
    console.error('Copy .env.example to .env and paste your Gemini API key from https://aistudio.google.com/apikey.');
    process.exit(1);
  }

  const extractor = new GeminiExtractor({
    apiKey,
    model: process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-pro',
    glossary: loadGlossary(paths),
    taxonomy: loadTaxonomy(paths),
    maxPagesPerChunk: Number(process.env.PIPELINE_MAX_PAGES_PER_CHUNK || 20),
  });

  console.log(`Running ingestion with model "${extractor.model}"...`);
  const summary = await runIngest(paths, extractor, {
    only,
    reprocess,
    concurrency: Number(process.env.PIPELINE_CONCURRENCY || 2),
  });

  console.log(`Processed : ${summary.processed.length}`);
  console.log(`Skipped   : ${summary.skipped.length} (already hashed in manifest)`);
  console.log(`Failed    : ${summary.failed.length}`);
  console.log(`Archive   : ${summary.totalCirculars} circular(s), ${summary.totalStubs} missing stub(s), ${summary.totalWarnings} QA warning(s)`);

  if (summary.failed.length > 0) {
    for (const f of summary.failed) {
      console.error(`  FAILED ${f.filename}: ${f.error}`);
    }
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
