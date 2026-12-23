import 'dotenv/config';
import { GeminiExtractor } from './gemini.js';
import {
  getDefaultPaths,
  loadGlossary,
  loadTaxonomy,
  rebuildDerivedData,
  runDryRun,
  runIngest,
} from './ingest.js';
import { importFromWatchFolder, runDailySync } from './sync.js';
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

    const record = await runDailySync(paths, {
      watchDir,
      watchPattern,
      feedUrl,
      build,
      forceBuild,
      apiKey: process.env.GEMINI_API_KEY?.trim() || null,
    });
    console.log(`=== Daily Sync Complete (${record.status.toUpperCase()}) ===`);
    console.log(`Run ID    : ${record.run_id}`);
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
