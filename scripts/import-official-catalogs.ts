import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { importMitBbCatalog, syncLiveBfiuPortal, type MitCatalogRawItem } from '../pipeline/src/catalog.js';
import { getDefaultPaths, rebuildDerivedData } from '../pipeline/src/ingest.js';
import { syncStorageVault } from '../pipeline/src/storage.js';

const GH_CANDIDATES = [
  'C:\\Users\\20240197\\.gemini\\config\\plugins\\github\\skills\\github\\scripts\\gh.cmd',
  'gh',
];

function findGh(): string {
  for (const c of GH_CANDIDATES) {
    if (c === 'gh' || fs.existsSync(c)) return c;
  }
  return 'gh';
}

function fetchMitCatalogFromGithub(): MitCatalogRawItem[] {
  const gh = findGh();
  const localCache = path.join(process.cwd(), 'scripts', 'sources', 'mit-bb-circulars.json');
  if (fs.existsSync(localCache)) {
    console.log(`Reading cached MIT catalog from ${localCache}`);
    return JSON.parse(fs.readFileSync(localCache, 'utf-8')) as MitCatalogRawItem[];
  }

  console.log('Fetching MIT-licensed bb_circulars.json from GitHub API...');
  const treeRaw = execFileSync(
    gh,
    ['api', 'repos/NayemHasanLoLMan/Download-and-Read-Scripts/git/trees/HEAD?recursive=1'],
    { encoding: 'utf-8', maxBuffer: 20 * 1024 * 1024, shell: process.platform === 'win32' }
  );
  const tree = JSON.parse(treeRaw) as { tree: Array<{ path: string; sha: string }> };
  const entry = tree.tree.find((x) => x.path === 'bb_circulars.json');
  if (!entry) throw new Error('bb_circulars.json not found in NayemHasanLoLMan/Download-and-Read-Scripts');

  const blobRaw = execFileSync(
    gh,
    ['api', `repos/NayemHasanLoLMan/Download-and-Read-Scripts/git/blobs/${entry.sha}`],
    { encoding: 'utf-8', maxBuffer: 30 * 1024 * 1024, shell: process.platform === 'win32' }
  );
  const blob = JSON.parse(blobRaw) as { content: string };
  const buf = Buffer.from(blob.content.replace(/\s+/g, ''), 'base64');
  fs.mkdirSync(path.dirname(localCache), { recursive: true });
  fs.writeFileSync(localCache, buf);
  return JSON.parse(buf.toString('utf-8')) as MitCatalogRawItem[];
}

async function main() {
  const paths = getDefaultPaths();
  const rawItems = fetchMitCatalogFromGithub();
  console.log(`Loaded ${rawItems.length} raw entries from MIT BB catalog.`);

  const bbRes = importMitBbCatalog(paths, rawItems);
  console.log('=== MIT Bangladesh Bank Catalog Import ===');
  console.log(`Imported         : ${bbRes.importedCount}`);
  console.log(`Enriched existing: ${bbRes.enrichedExisting}`);
  console.log(`Skipped invalid  : ${bbRes.skippedInvalid}`);
  console.log(`Catalog file     : ${bbRes.catalogPath}`);

  console.log('\nSyncing live official BFIU portal (bfiu.org.bd)...');
  const bfiuRes = await syncLiveBfiuPortal(paths);
  console.log('=== Live BFIU Portal Sync ===');
  console.log(`Status           : ${bfiuRes.status}${bfiuRes.reason ? ` (${bfiuRes.reason})` : ''}`);
  console.log(`Listed           : ${bfiuRes.totalListed}`);
  console.log(`Added / Updated  : ${bfiuRes.addedCount} / ${bfiuRes.updatedCount}`);
  console.log(`Enriched existing: ${bfiuRes.enrichedExisting}`);
  console.log(`PDFs vaulted     : ${bfiuRes.pdfsVaulted} (${(bfiuRes.vaultedBytes / 1024 / 1024).toFixed(2)} MB total BFIU vault)`);
  console.log(`Deduped from BB  : ${bfiuRes.dedupedFromBb}`);

  console.log('\nRebuilding unified citation graph, stubs, and QA report...');
  const rebuilt = rebuildDerivedData(paths);
  console.log(
    `Unified corpus   : ${rebuilt.circulars.length} circulars, ${rebuilt.graph.stats.total_edges} edges, ${rebuilt.stubs.length} stubs, ${rebuilt.qaReport.total_warnings} QA warnings`
  );

  console.log('\nSyncing immutable storage vault & public exports...');
  const health = syncStorageVault(paths);
  console.log(`Storage verified : ${health.verified_ok} (${health.issues.length} issue(s))`);
  console.log(
    `Breakdown        : ${health.official_pdf_count} vaulted official PDFs, ${health.official_portal_linked_count} portal-linked official records, ${health.specimen_pdf_count} bilingual specimens`
  );
  console.log(`Active depts     : ${health.active_departments}/${health.total_departments}`);
  console.log(`Covered subtopics: ${health.covered_subtopics}/${health.total_subtopics}`);
  console.log(`Latest issued    : ${health.latest_date_issued}`);
  if (!health.verified_ok) {
    for (const i of health.issues.slice(0, 20)) console.error(`  ISSUE: ${i}`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
