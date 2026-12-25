import fs from 'node:fs';
import path from 'node:path';
import { canonicalCircularKey, formatCircularLabel, normalizeDepartment, parseCitationText } from './citation.js';
import {
  attachOfficialPdf,
  loadAllCirculars,
  loadDepartments,
  loadTaxonomy,
  readJsonFile,
  sha256Buffer,
  writeJsonFile,
  type PipelinePaths,
} from './ingest.js';
import { CircularSchema, type Circular, type GraphData, type ManifestEntry } from './schema.js';

export interface StoragePaths {
  storageRoot: string;
  vaultPdfsDir: string;
  catalogDir: string;
  snapshotsDir: string;
  publicExportsDir: string;
  healthPath: string;
}

export function getStoragePaths(paths: PipelinePaths): StoragePaths {
  const storageRoot = path.join(paths.root, 'storage');
  return {
    storageRoot,
    vaultPdfsDir: path.join(storageRoot, 'vault', 'pdfs'),
    catalogDir: path.join(storageRoot, 'catalog'),
    snapshotsDir: path.join(storageRoot, 'snapshots'),
    publicExportsDir: path.join(paths.root, 'public', 'exports'),
    healthPath: path.join(paths.dataDir, 'storage-health.json'),
  };
}

export interface StorageExportMeta {
  name: string;
  url: string;
  storage_path: string;
  bytes: number;
}

export interface StorageHealthReport {
  generated_at: string;
  verified_ok: boolean;
  total_circulars: number;
  official_pdf_count: number;
  official_portal_linked_count: number;
  specimen_pdf_count: number;
  total_pdf_bytes: number;
  vault_pdf_count: number;
  active_departments: number;
  total_departments: number;
  covered_subtopics: number;
  total_subtopics: number;
  latest_date_issued: string | null;
  latest_snapshot: string | null;
  exports: StorageExportMeta[];
  issues: string[];
}

function csvCell(value: unknown): string {
  const s = String(value ?? '');
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function sortCircularsNewest(items: Circular[]): Circular[] {
  return [...items].sort(
    (a, b) =>
      b.date_issued.localeCompare(a.date_issued) ||
      b.key.year - a.key.year ||
      b.key.number - a.key.number
  );
}

function isVaultedOfficial(c: Circular): boolean {
  return Boolean(c.source.sha256) && c.pipeline.model !== 'sample-fixture';
}

function isPortalLinkedOfficial(c: Circular): boolean {
  return (
    !c.source.sha256 &&
    (c.pipeline.model === 'official-bb-catalog' ||
      c.pipeline.model === 'official-bb-portal' ||
      c.pipeline.model === 'official-bfiu-catalog' ||
      c.pipeline.model === 'official-bfiu-portal' ||
      c.pipeline.model === 'local-pdf-extract' ||
      c.pipeline.model === 'local-pdf-extract-bn' ||
      c.pipeline.model === 'verified-literal-translation' ||
      c.pipeline.model.startsWith('gemini') ||
      c.source.provenance_tier === 'official-portal-linked')
  );
}

function getProvenanceLabel(c: Circular): 'official-vaulted' | 'official-portal' | 'specimen' {
  if (isVaultedOfficial(c)) return 'official-vaulted';
  if (isPortalLinkedOfficial(c)) return 'official-portal';
  return 'specimen';
}

function hasValidOfficialUrl(c: Circular): boolean {
  const en = c.source.official_pdf_urls?.english;
  const bn = c.source.official_pdf_urls?.bangla;
  return Boolean((en && /^https:\/\//i.test(en)) || (bn && /^https:\/\//i.test(bn)));
}

export function verifyStorage(paths: PipelinePaths): StorageHealthReport {
  const sp = getStoragePaths(paths);
  const departments = loadDepartments(paths);
  const taxonomy = loadTaxonomy(paths);
  const totalSubtopics = taxonomy.reduce((sum, cat) => sum + cat.subtopics.length, 0);
  const issues: string[] = [];

  let circulars: Circular[] = [];
  try {
    circulars = loadAllCirculars(paths.circularsDir);
  } catch (err) {
    issues.push(`Failed to load unified circular corpus: ${err instanceof Error ? err.message : String(err)}`);
  }

  let officialPdfCount = 0;
  let officialPortalLinkedCount = 0;
  let specimenPdfCount = 0;
  const countedShas = new Set<string>();
  let totalPdfBytes = 0;
  let vaultPdfCount = 0;

  for (const c of circulars) {
    if (isVaultedOfficial(c)) officialPdfCount++;
    else if (isPortalLinkedOfficial(c)) officialPortalLinkedCount++;
    else specimenPdfCount++;

    const sha = c.source.sha256;
    if (!sha) {
      if (isPortalLinkedOfficial(c)) {
        if (!hasValidOfficialUrl(c)) {
          issues.push(`Missing valid https:// official PDF URL for catalog circular: ${c.slug}`);
        }
      } else {
        issues.push(`Missing PDF SHA-256 for non-catalog circular: ${c.slug}`);
      }
      continue;
    }

    const pubPdf = path.join(paths.publicPdfsDir, `${sha}.pdf`);
    const vaultPdf = path.join(sp.vaultPdfsDir, `${sha}.pdf`);

    if (!fs.existsSync(pubPdf)) {
      issues.push(`Missing public PDF for ${c.slug}: public/pdfs/${sha}.pdf`);
    } else {
      const pubBuf = fs.readFileSync(pubPdf);
      const actualSha = sha256Buffer(pubBuf);
      if (actualSha !== sha) {
        issues.push(`SHA-256 mismatch in public/pdfs/${sha}.pdf (got ${actualSha})`);
      }
      if (!countedShas.has(sha)) {
        countedShas.add(sha);
        totalPdfBytes += pubBuf.byteLength;
      }
    }

    if (!fs.existsSync(vaultPdf)) {
      issues.push(`Missing vault PDF for ${c.slug}: storage/vault/pdfs/${sha}.pdf`);
    } else {
      const vaultBuf = fs.readFileSync(vaultPdf);
      const actualVaultSha = sha256Buffer(vaultBuf);
      if (actualVaultSha !== sha) {
        issues.push(`SHA-256 mismatch in storage/vault/pdfs/${sha}.pdf (got ${actualVaultSha})`);
      }
    }
  }

  if (fs.existsSync(sp.vaultPdfsDir)) {
    vaultPdfCount = fs.readdirSync(sp.vaultPdfsDir).filter((f) => f.toLowerCase().endsWith('.pdf')).length;
  }

  // Verify graph edge integrity
  const graph = readJsonFile<GraphData | null>(paths.graphPath, null);
  if (graph) {
    for (const edge of graph.edges) {
      if (!graph.nodes[edge.from]) {
        issues.push(`Dangling graph edge source: ${edge.from}`);
      }
      if (!graph.nodes[edge.to]) {
        issues.push(`Dangling graph edge target: ${edge.to}`);
      }
    }
  }

  const activeDepts = new Set(circulars.map((c) => c.key.family)).size;
  const coveredSubtopics = new Set(circulars.flatMap((c) => c.topics)).size;
  const latestDate = circulars.length
    ? circulars.map((c) => c.date_issued).sort().at(-1) ?? null
    : null;

  let latestSnapshot: string | null = null;
  if (fs.existsSync(sp.snapshotsDir)) {
    const snaps = fs
      .readdirSync(sp.snapshotsDir)
      .filter((f) => f.startsWith('snapshot-') && f.endsWith('.json'))
      .sort();
    latestSnapshot = snaps.at(-1) ?? null;
  }

  const exportNames: Array<{ name: string; file: string }> = [
    { name: 'circulars.jsonl', file: 'circulars.jsonl' },
    { name: 'archive-index.json', file: 'archive-index.json' },
    { name: 'circulars.csv', file: 'circulars.csv' },
    { name: 'graph.json', file: 'graph.json' },
  ];
  const exports: StorageExportMeta[] = exportNames.map((item) => {
    const pubFile = path.join(sp.publicExportsDir, item.file);
    const bytes = fs.existsSync(pubFile) ? fs.statSync(pubFile).size : 0;
    return {
      name: item.name,
      url: `/exports/${item.file}`,
      storage_path: `storage/catalog/${item.file}`,
      bytes,
    };
  });

  const report: StorageHealthReport = {
    generated_at: new Date().toISOString(),
    verified_ok: issues.length === 0,
    total_circulars: circulars.length,
    official_pdf_count: officialPdfCount,
    official_portal_linked_count: officialPortalLinkedCount,
    specimen_pdf_count: specimenPdfCount,
    total_pdf_bytes: totalPdfBytes,
    vault_pdf_count: vaultPdfCount,
    active_departments: activeDepts,
    total_departments: departments.length,
    covered_subtopics: coveredSubtopics,
    total_subtopics: totalSubtopics,
    latest_date_issued: latestDate,
    latest_snapshot: latestSnapshot,
    exports,
    issues,
  };

  writeJsonFile(sp.healthPath, report);
  return report;
}

export function syncStorageVault(
  paths: PipelinePaths,
  options: { now?: Date; writeSnapshot?: boolean } = {}
): StorageHealthReport {
  const now = options.now ?? new Date();
  const dateStr = now.toISOString().slice(0, 10);
  const sp = getStoragePaths(paths);

  fs.mkdirSync(sp.vaultPdfsDir, { recursive: true });
  fs.mkdirSync(sp.catalogDir, { recursive: true });
  fs.mkdirSync(sp.snapshotsDir, { recursive: true });
  fs.mkdirSync(sp.publicExportsDir, { recursive: true });

  const circulars = sortCircularsNewest(loadAllCirculars(paths.circularsDir));
  const graph = readJsonFile<GraphData>(paths.graphPath, {
    generated_at: now.toISOString(),
    nodes: {},
    edges: [],
    outgoing: {},
    incoming: {},
    lineage: {},
    statuses: {},
    stats: {
      total_circulars: circulars.length,
      total_stubs: 0,
      total_edges: 0,
      by_status: { active: 0, amended: 0, superseded: 0, repealed: 0, unknown: 0 },
    },
  });

  // 1. Mirror PDFs byte-for-byte into immutable content-addressed vault (skip portal-only entries)
  for (const c of circulars) {
    const sha = c.source.sha256;
    if (!sha) continue;
    const src = path.join(paths.publicPdfsDir, `${sha}.pdf`);
    const dst = path.join(sp.vaultPdfsDir, `${sha}.pdf`);
    if (fs.existsSync(src) && !fs.existsSync(dst)) {
      fs.copyFileSync(src, dst);
    }
  }

  // 2. Build JSONL export (1 full circular JSON per line)
  const jsonlBody = circulars.map((c) => JSON.stringify(c)).join('\n') + (circulars.length ? '\n' : '');
  fs.writeFileSync(path.join(sp.catalogDir, 'circulars.jsonl'), jsonlBody, 'utf-8');
  fs.writeFileSync(path.join(sp.publicExportsDir, 'circulars.jsonl'), jsonlBody, 'utf-8');

  // 3. Build Master Index JSON export
  const byDepartment: Record<string, number> = {};
  const byYear: Record<string, number> = {};
  const byStatus: Record<string, number> = {};
  let officialCount = 0;
  let officialPortalCount = 0;
  let specimenCount = 0;

  const indexItems = circulars.map((c) => {
    byDepartment[c.key.family] = (byDepartment[c.key.family] ?? 0) + 1;
    byYear[String(c.key.year)] = (byYear[String(c.key.year)] ?? 0) + 1;
    byStatus[c.status] = (byStatus[c.status] ?? 0) + 1;
    const prov = getProvenanceLabel(c);
    if (prov === 'official-vaulted') officialCount++;
    else if (prov === 'official-portal') officialPortalCount++;
    else specimenCount++;

    return {
      slug: c.slug,
      label: formatCircularLabel(c.key.issuer, c.key.type, c.key.number, c.key.year),
      key: c.key,
      memo_no: c.memo_no,
      title_en: c.title_en,
      title_bn: c.title_bn,
      date_issued: c.date_issued,
      date_effective: c.date_effective,
      status: c.status,
      original_language: c.original_language,
      provenance: prov,
      has_full_text:
        (c.pipeline.model === 'local-pdf-extract' ||
          c.pipeline.model === 'local-pdf-extract-bn' ||
          c.pipeline.model === 'verified-literal-translation' ||
          c.pipeline.model.startsWith('gemini') ||
          c.pipeline.model === 'official-pdf-attached') &&
        !c.body_en.includes('Indexed from the live official') &&
        !c.body_en.includes('Full text extraction and literal Bangla'),
      has_bilingual_translation:
        (c.pipeline.model === 'verified-literal-translation' ||
          c.pipeline.model.startsWith('gemini')) &&
        c.body_en.trim() !== c.body_original.trim(),
      extract_model: c.pipeline.model,
      topics: c.topics,
      tags: c.tags,
      pdf_path: c.source.pdf_path,
      sha256: c.source.sha256,
      official_pdf_urls: c.source.official_pdf_urls ?? null,
      official_portal_url: c.source.official_pdf_urls?.portal_page ?? 'https://www.bb.org.bd/en/index.php/mediaroom/circular',
    };
  });

  const archiveIndex = {
    generated_at: now.toISOString(),
    total_circulars: circulars.length,
    official_pdf_count: officialCount,
    official_portal_linked_count: officialPortalCount,
    specimen_pdf_count: specimenCount,
    by_department: byDepartment,
    by_year: byYear,
    by_status: byStatus,
    items: indexItems,
  };
  writeJsonFile(path.join(sp.catalogDir, 'archive-index.json'), archiveIndex);
  writeJsonFile(path.join(sp.publicExportsDir, 'archive-index.json'), archiveIndex);

  // 4. Build RFC-4180 CSV export
  const csvHeader = [
    'slug',
    'label',
    'family',
    'issuer',
    'type',
    'number',
    'year',
    'date_issued',
    'status',
    'original_language',
    'provenance',
    'title_en',
    'memo_no',
    'topics',
    'tags',
    'pdf_sha256',
    'pdf_filename',
    'official_english_pdf',
    'official_bangla_pdf',
  ].join(',');
  const csvRows = circulars.map((c) => {
    const label = formatCircularLabel(c.key.issuer, c.key.type, c.key.number, c.key.year);
    return [
      c.slug,
      label,
      c.key.family,
      c.key.issuer,
      c.key.type,
      c.key.number,
      c.key.year,
      c.date_issued,
      c.status,
      c.original_language,
      getProvenanceLabel(c),
      c.title_en,
      c.memo_no ?? '',
      c.topics.join('; '),
      c.tags.join('; '),
      c.source.sha256,
      c.source.original_filename,
      c.source.official_pdf_urls?.english ?? '',
      c.source.official_pdf_urls?.bangla ?? '',
    ]
      .map(csvCell)
      .join(',');
  });
  const csvBody = [csvHeader, ...csvRows].join('\n') + '\n';
  fs.writeFileSync(path.join(sp.catalogDir, 'circulars.csv'), csvBody, 'utf-8');
  fs.writeFileSync(path.join(sp.publicExportsDir, 'circulars.csv'), csvBody, 'utf-8');

  // 5. Mirror lineage graph JSON export
  writeJsonFile(path.join(sp.catalogDir, 'graph.json'), graph);
  writeJsonFile(path.join(sp.publicExportsDir, 'graph.json'), graph);

  // 6. Dated point-in-time snapshot
  if (options.writeSnapshot !== false) {
    const snapshot = {
      snapshot_date: dateStr,
      generated_at: now.toISOString(),
      total_circulars: circulars.length,
      official_pdf_count: officialCount,
      official_portal_linked_count: officialPortalCount,
      specimen_pdf_count: specimenCount,
      total_edges: graph.stats.total_edges,
      total_stubs: graph.stats.total_stubs,
      records: circulars.map((c) => ({
        slug: c.slug,
        sha256: c.source.sha256,
        provenance: getProvenanceLabel(c),
        status: c.status,
        date_issued: c.date_issued,
        edges_out: (graph.outgoing[c.slug] ?? []).length,
      })),
    };
    writeJsonFile(path.join(sp.snapshotsDir, `snapshot-${dateStr}.json`), snapshot);
  }

  return verifyStorage(paths);
}

export interface AutoAttachResult {
  attached: Array<{ file: string; slug: string; sha256: string }>;
  queuedToInbox: string[];
  skipped: number;
}

export async function autoAttachFolder(
  paths: PipelinePaths,
  folderPath: string
): Promise<AutoAttachResult> {
  const resolved = path.resolve(folderPath);
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isDirectory()) {
    throw new Error(`Folder not found: ${resolved}`);
  }

  const departments = loadDepartments(paths);
  const circulars = loadAllCirculars(paths.circularsDir);
  const bySlug = new Map(circulars.map((c) => [c.slug.toLowerCase(), c]));
  const byFamilyNumYear = new Map<string, Circular>();
  const byFamilyNum = new Map<string, Circular[]>();

  for (const c of circulars) {
    byFamilyNumYear.set(canonicalCircularKey(c.key), c);
    byFamilyNumYear.set(`${c.key.family}:${c.key.number}:${c.key.year}`, c);
    const fnKey = `${c.key.family}:${c.key.number}`;
    const list = byFamilyNum.get(fnKey) ?? [];
    list.push(c);
    byFamilyNum.set(fnKey, list);
  }

  const manifest = readJsonFile<Record<string, ManifestEntry>>(paths.manifestPath, {});
  const seenShas = new Set<string>(Object.keys(manifest));

  const attached: AutoAttachResult['attached'] = [];
  const queuedToInbox: string[] = [];
  let skipped = 0;

  fs.mkdirSync(paths.inboxDir, { recursive: true });

  for (const entry of fs.readdirSync(resolved, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.toLowerCase().endsWith('.pdf')) continue;
    const fullPath = path.join(resolved, entry.name);
    const buf = fs.readFileSync(fullPath);
    if (!buf.subarray(0, 5).toString('ascii').startsWith('%PDF-')) {
      skipped++;
      continue;
    }

    const baseNoExt = entry.name.replace(/\.pdf$/i, '').toLowerCase();
    let matched: Circular | undefined = bySlug.get(baseNoExt);

    if (!matched) {
      const cleaned = entry.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ');
      const parsed = parseCitationText(cleaned, departments);
      let family = parsed.family;
      if (!family) {
        const firstToken = cleaned.trim().split(/\s+/)[0];
        family = normalizeDepartment(firstToken, departments)?.family ?? null;
      }
      if (family && parsed.number !== null) {
        if (parsed.year !== null) {
          matched = byFamilyNumYear.get(`${family}:${parsed.number}:${parsed.year}`);
        }
        if (!matched) {
          const candidates = byFamilyNum.get(`${family}:${parsed.number}`) ?? [];
          if (candidates.length === 1) matched = candidates[0];
        }
      }
    }

    if (matched) {
      const res = await attachOfficialPdf(paths, matched.slug, fullPath);
      seenShas.add(res.sha256);
      attached.push({ file: entry.name, slug: res.slug, sha256: res.sha256 });
    } else {
      const sha = sha256Buffer(buf);
      if (seenShas.has(sha)) {
        skipped++;
        continue;
      }
      const dest = path.join(paths.inboxDir, entry.name);
      fs.writeFileSync(dest, buf);
      seenShas.add(sha);
      queuedToInbox.push(entry.name);
    }
  }

  syncStorageVault(paths);
  return { attached, queuedToInbox, skipped };
}
