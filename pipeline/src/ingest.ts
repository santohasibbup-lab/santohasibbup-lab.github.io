import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import pLimit from 'p-limit';
import { buildSlug, canonicalCircularKey, normalizeDepartment, parseDateString } from './citation.js';
import { countPdfPages, type ExtractorClient } from './gemini.js';
import { buildGraph } from './graph.js';
import { applyOverrides } from './overrides.js';
import { runCircularQa, writeQaReport } from './qa.js';
import { resolveReferences } from './resolve.js';
import {
  CircularSchema,
  type Circular,
  type DepartmentDef,
  type ManifestEntry,
  type StatusType,
  type TopicCategoryDef,
} from './schema.js';

export interface PipelinePaths {
  root: string;
  inboxDir: string;
  dataDir: string;
  circularsDir: string;
  overridesDir: string;
  publicPdfsDir: string;
  manifestPath: string;
  graphPath: string;
  unresolvedPath: string;
  qaReportPath: string;
  taxonomySuggestionsPath: string;
  departmentsPath: string;
  taxonomyPath: string;
  glossaryPath: string;
}

export function getDefaultPaths(root = process.cwd()): PipelinePaths {
  const dataDir = path.join(root, 'data');
  return {
    root,
    inboxDir: path.join(root, 'inbox'),
    dataDir,
    circularsDir: path.join(dataDir, 'circulars'),
    overridesDir: path.join(dataDir, 'overrides'),
    publicPdfsDir: path.join(root, 'public', 'pdfs'),
    manifestPath: path.join(dataDir, 'manifest.json'),
    graphPath: path.join(dataDir, 'graph.json'),
    unresolvedPath: path.join(dataDir, 'unresolved.json'),
    qaReportPath: path.join(dataDir, 'qa-report.json'),
    taxonomySuggestionsPath: path.join(dataDir, 'taxonomy_suggestions.json'),
    departmentsPath: path.join(dataDir, 'departments.json'),
    taxonomyPath: path.join(dataDir, 'taxonomy.json'),
    glossaryPath: path.join(dataDir, 'glossary.json'),
  };
}

export function readJsonFile<T>(filePath: string, fallback: T): T {
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, 'utf-8')) as T;
}

export function writeJsonFile(filePath: string, data: unknown): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

export function loadDepartments(paths: PipelinePaths): DepartmentDef[] {
  return readJsonFile<DepartmentDef[]>(paths.departmentsPath, []);
}

export function loadTaxonomy(paths: PipelinePaths): TopicCategoryDef[] {
  return readJsonFile<TopicCategoryDef[]>(paths.taxonomyPath, []);
}

export function loadGlossary(paths: PipelinePaths): Record<string, string> {
  return readJsonFile<Record<string, string>>(paths.glossaryPath, {});
}

export function getValidTopicIds(taxonomy: TopicCategoryDef[]): Set<string> {
  const ids = new Set<string>();
  for (const cat of taxonomy) {
    ids.add(cat.id);
    for (const sub of cat.subtopics) ids.add(sub.id);
  }
  return ids;
}

export function listInboxPdfs(inboxDir: string): string[] {
  if (!fs.existsSync(inboxDir)) return [];
  const results: string[] = [];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile() && entry.name.toLowerCase().endsWith('.pdf')) results.push(full);
    }
  };
  walk(inboxDir);
  return results.sort();
}

export function sha256Buffer(buffer: Buffer): string {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

export function getCatalogDirFromCirculars(circularsDir: string): string {
  return path.join(path.dirname(circularsDir), 'catalog');
}

function keyTuple(c: Circular): string {
  return canonicalCircularKey(c.key);
}

export type CircularOrigin = 'individual' | 'bfiu-catalog' | 'bb-catalog';

export function loadAllCircularsWithOrigin(
  circularsDir: string
): Array<{ circular: Circular; origin: CircularOrigin }> {
  const result: Array<{ circular: Circular; origin: CircularOrigin }> = [];
  const seenSlugs = new Set<string>();
  const seenKeys = new Set<string>();

  if (fs.existsSync(circularsDir)) {
    for (const f of fs.readdirSync(circularsDir).filter((f) => f.endsWith('.json')).sort()) {
      const c = CircularSchema.parse(JSON.parse(fs.readFileSync(path.join(circularsDir, f), 'utf-8')));
      result.push({ circular: c, origin: 'individual' });
      seenSlugs.add(c.slug);
      seenKeys.add(keyTuple(c));
    }
  }

  const catalogDir = getCatalogDirFromCirculars(circularsDir);
  const catalogSources: Array<{ file: string; origin: CircularOrigin }> = [
    { file: 'bfiu-official-catalog.json', origin: 'bfiu-catalog' },
    { file: 'bb-official-catalog.json', origin: 'bb-catalog' },
  ];

  for (const src of catalogSources) {
    const full = path.join(catalogDir, src.file);
    if (!fs.existsSync(full)) continue;
    const arr = JSON.parse(fs.readFileSync(full, 'utf-8')) as unknown[];
    if (!Array.isArray(arr)) continue;
    const thisLayerKeys: string[] = [];
    for (const raw of arr) {
      const c = CircularSchema.parse(raw);
      const k = keyTuple(c);
      // Deduplicate only against higher-priority sources (never drop distinct-slug entries within the same catalog)
      if (seenSlugs.has(c.slug) || seenKeys.has(k)) continue;
      result.push({ circular: c, origin: src.origin });
      seenSlugs.add(c.slug);
      thisLayerKeys.push(k);
    }
    for (const k of thisLayerKeys) seenKeys.add(k);
  }

  return result;
}

export function loadAllCirculars(circularsDir: string): Circular[] {
  return loadAllCircularsWithOrigin(circularsDir).map((x) => x.circular);
}

export interface DryRunSummary {
  totalFiles: number;
  newFiles: Array<{ filename: string; sha256: string; pages: number; estInputTokens: number; estOutputTokens: number }>;
  skippedDuplicates: number;
  totalNewPages: number;
  totalEstInputTokens: number;
  totalEstOutputTokens: number;
}

export async function runDryRun(
  paths: PipelinePaths,
  options: { only?: string } = {}
): Promise<DryRunSummary> {
  const manifest = readJsonFile<Record<string, ManifestEntry>>(paths.manifestPath, {});
  let pdfs = listInboxPdfs(paths.inboxDir);
  if (options.only) {
    pdfs = pdfs.filter((p) => path.basename(p).toLowerCase().includes(options.only!.toLowerCase()));
  }

  const newFiles: DryRunSummary['newFiles'] = [];
  let skippedDuplicates = 0;

  for (const pdfPath of pdfs) {
    const buffer = fs.readFileSync(pdfPath);
    const sha256 = sha256Buffer(buffer);
    if (manifest[sha256]) {
      skippedDuplicates++;
      continue;
    }
    const pages = await countPdfPages(buffer);
    // Conservative token estimate: ~1,200 input tokens/page (PDF vision + prompt), ~900 output tokens/page
    const estInputTokens = pages * 1200 + 1800;
    const estOutputTokens = pages * 900 + 400;
    newFiles.push({
      filename: path.basename(pdfPath),
      sha256,
      pages,
      estInputTokens,
      estOutputTokens,
    });
  }

  return {
    totalFiles: pdfs.length,
    newFiles,
    skippedDuplicates,
    totalNewPages: newFiles.reduce((s, f) => s + f.pages, 0),
    totalEstInputTokens: newFiles.reduce((s, f) => s + f.estInputTokens, 0),
    totalEstOutputTokens: newFiles.reduce((s, f) => s + f.estOutputTokens, 0),
  };
}

export function rebuildDerivedData(paths: PipelinePaths) {
  const departments = loadDepartments(paths);
  const loaded = loadAllCircularsWithOrigin(paths.circularsDir);
  const originBySlug = new Map(loaded.map((item) => [item.circular.slug, item.origin]));
  const rawCirculars = loaded.map((item) => item.circular);
  const explicitStatuses = new Map<string, StatusType>();

  const overridden = rawCirculars.map((c) => {
    const res = applyOverrides(c, paths.overridesDir);
    if (res.explicitStatus) explicitStatuses.set(c.slug, res.explicitStatus);
    const qaWarnings = runCircularQa(res.circular, departments);
    return {
      ...res.circular,
      pipeline: {
        ...res.circular.pipeline,
        qa_warnings: qaWarnings,
      },
    };
  });

  const { circulars: resolvedCirculars, stubs } = resolveReferences(overridden, departments);
  const graph = buildGraph(resolvedCirculars, stubs, explicitStatuses);

  const finalizedCirculars = resolvedCirculars.map((c) => ({
    ...c,
    status: graph.statuses[c.slug] ?? c.status,
  }));

  fs.mkdirSync(paths.circularsDir, { recursive: true });
  const bfiuCatalogOut: Circular[] = [];
  const bbCatalogOut: Circular[] = [];

  for (const c of finalizedCirculars) {
    const origin = originBySlug.get(c.slug) ?? 'individual';
    if (origin === 'bfiu-catalog') {
      bfiuCatalogOut.push(c);
    } else if (origin === 'bb-catalog') {
      bbCatalogOut.push(c);
    } else {
      writeJsonFile(path.join(paths.circularsDir, `${c.slug}.json`), c);
    }
  }

  const catalogDir = getCatalogDirFromCirculars(paths.circularsDir);
  const bfiuPath = path.join(catalogDir, 'bfiu-official-catalog.json');
  const bbPath = path.join(catalogDir, 'bb-official-catalog.json');
  if (fs.existsSync(bfiuPath) || bfiuCatalogOut.length > 0) {
    writeJsonFile(bfiuPath, bfiuCatalogOut);
  }
  if (fs.existsSync(bbPath) || bbCatalogOut.length > 0) {
    writeJsonFile(bbPath, bbCatalogOut);
  }

  writeJsonFile(paths.graphPath, graph);
  writeJsonFile(paths.unresolvedPath, {
    generated_at: new Date().toISOString(),
    total_missing: stubs.length,
    stubs,
  });
  const qaReport = writeQaReport(finalizedCirculars, paths.qaReportPath);

  return { circulars: finalizedCirculars, stubs, graph, qaReport };
}

export interface IngestSummary {
  processed: string[];
  skipped: string[];
  failed: Array<{ filename: string; error: string }>;
  totalCirculars: number;
  totalStubs: number;
  totalWarnings: number;
}

export interface AttachPdfResult {
  slug: string;
  sha256: string;
  pdfPath: string;
  pages: number;
  originalFilename: string;
}

export async function attachOfficialPdf(
  paths: PipelinePaths,
  slug: string,
  pdfFilePath: string
): Promise<AttachPdfResult> {
  const circularPath = path.join(paths.circularsDir, `${slug}.json`);
  let existing: Circular | null = null;
  if (fs.existsSync(circularPath)) {
    existing = CircularSchema.parse(JSON.parse(fs.readFileSync(circularPath, 'utf-8')));
  } else {
    // Support promoting an official catalog record into data/circulars/<slug>.json
    const found = loadAllCirculars(paths.circularsDir).find((c) => c.slug === slug);
    if (!found) {
      throw new Error(`Circular record not found: ${circularPath}`);
    }
    existing = found;
  }

  const resolvedPdf = path.resolve(pdfFilePath);
  if (!fs.existsSync(resolvedPdf) || !fs.statSync(resolvedPdf).isFile()) {
    throw new Error(`PDF file not found: ${resolvedPdf}`);
  }

  const buffer = fs.readFileSync(resolvedPdf);
  if (!buffer.subarray(0, 5).toString('ascii').startsWith('%PDF-')) {
    throw new Error(`File does not appear to be a valid PDF (%PDF- header missing): ${resolvedPdf}`);
  }

  const sha256 = sha256Buffer(buffer);
  const pages = await countPdfPages(buffer);
  const archivedName = `${sha256}.pdf`;
  fs.mkdirSync(paths.publicPdfsDir, { recursive: true });
  fs.writeFileSync(path.join(paths.publicPdfsDir, archivedName), buffer);

  const originalFilename = path.basename(resolvedPdf);
  const nextModel =
    existing.pipeline.model === 'sample-fixture' ||
    existing.pipeline.model === 'official-bb-catalog' ||
    existing.pipeline.model === 'official-bb-portal' ||
    existing.pipeline.model === 'official-bfiu-catalog' ||
    existing.pipeline.model === 'official-bfiu-portal'
      ? 'official-pdf-attached'
      : existing.pipeline.model;
  const pdfPath = `/pdfs/${archivedName}`;

  const updated: Circular = {
    ...existing,
    source: {
      ...existing.source,
      sha256,
      pdf_path: pdfPath,
      original_filename: originalFilename,
      pages,
      provenance_tier: 'official-pdf-vaulted',
    },
    pipeline: {
      ...existing.pipeline,
      model: nextModel,
    },
  };

  writeJsonFile(circularPath, updated);

  const manifest = readJsonFile<Record<string, ManifestEntry>>(paths.manifestPath, {});
  manifest[sha256] = {
    sha256,
    slug: updated.slug,
    original_filename: originalFilename,
    pdf_path: pdfPath,
    pages,
    processed_at: new Date().toISOString(),
    model: nextModel,
  };
  writeJsonFile(paths.manifestPath, manifest);

  rebuildDerivedData(paths);
  return { slug: updated.slug, sha256, pdfPath, pages, originalFilename };
}

export async function runIngest(
  paths: PipelinePaths,
  extractor: ExtractorClient,
  options: { only?: string; reprocess?: string; concurrency?: number } = {}
): Promise<IngestSummary> {
  const departments = loadDepartments(paths);
  const taxonomy = loadTaxonomy(paths);
  const validTopicIds = getValidTopicIds(taxonomy);
  const manifest = readJsonFile<Record<string, ManifestEntry>>(paths.manifestPath, {});
  const suggestions = readJsonFile<Array<{ slug: string; topic: string }>>(
    paths.taxonomySuggestionsPath,
    []
  );

  fs.mkdirSync(paths.publicPdfsDir, { recursive: true });
  fs.mkdirSync(paths.circularsDir, { recursive: true });

  let pdfs = listInboxPdfs(paths.inboxDir);
  if (options.only) {
    pdfs = pdfs.filter((p) => path.basename(p).toLowerCase().includes(options.only!.toLowerCase()));
  }

  let reprocessSha: string | null = null;
  if (options.reprocess) {
    const match = Object.values(manifest).find((m) => m.slug === options.reprocess);
    if (match) {
      reprocessSha = match.sha256;
      pdfs = pdfs.filter((p) => sha256Buffer(fs.readFileSync(p)) === reprocessSha);
    } else {
      throw new Error(`No manifest entry found for slug "${options.reprocess}".`);
    }
  }

  const limit = pLimit(options.concurrency ?? 2);
  const processed: string[] = [];
  const skipped: string[] = [];
  const failed: Array<{ filename: string; error: string }> = [];

  await Promise.all(
    pdfs.map((pdfPath) =>
      limit(async () => {
        const filename = path.basename(pdfPath);
        try {
          const buffer = fs.readFileSync(pdfPath);
          const sha256 = sha256Buffer(buffer);
          if (manifest[sha256] && sha256 !== reprocessSha) {
            skipped.push(filename);
            return;
          }

          const pages = await countPdfPages(buffer);
          const archivedName = `${sha256}.pdf`;
          const archivedPath = path.join(paths.publicPdfsDir, archivedName);
          if (!fs.existsSync(archivedPath)) {
            fs.copyFileSync(pdfPath, archivedPath);
          }

          let extraction = await extractor.extract({ pdfPath, pdfBuffer: buffer, pages, filename });

          const buildCandidate = (ext: typeof extraction): Circular => {
            const dept = normalizeDepartment(ext.issuer, departments);
            const family = dept?.family ?? ext.issuer.toUpperCase().replace(/[^A-Z0-9]+/g, '');
            const issuer = dept?.issuer ?? ext.issuer.toUpperCase();
            const parsedIssued = parseDateString(ext.date_issued);
            const dateIssued = parsedIssued.iso ?? ext.date_issued;
            const year = ext.year || parsedIssued.year || new Date().getUTCFullYear();
            const slug = buildSlug(issuer, ext.type, ext.number, year);

            const validTopics = ext.topics.filter((t) => validTopicIds.has(t));
            const unknownTopics = [
              ...ext.topics.filter((t) => !validTopicIds.has(t)),
              ...(ext.proposed_topics ?? []),
            ];
            for (const ut of unknownTopics) {
              if (!suggestions.some((s) => s.slug === slug && s.topic === ut)) {
                suggestions.push({ slug, topic: ut });
              }
            }

            return CircularSchema.parse({
              slug,
              key: {
                family,
                issuer,
                type: ext.type,
                number: ext.number,
                year,
              },
              memo_no: ext.memo_no,
              title_en: ext.title_en,
              title_bn: ext.title_bn,
              date_issued: dateIssued,
              date_effective: ext.date_effective ? (parseDateString(ext.date_effective).iso ?? ext.date_effective) : null,
              original_language: ext.original_language,
              addressees: ext.addressees,
              signatory: ext.signatory,
              body_en: ext.body_en,
              body_original: ext.body_original,
              summary_en: ext.summary_en,
              key_points_en: ext.key_points_en,
              annexures: ext.annexures,
              topics: validTopics,
              tags: ext.tags,
              applies_to: ext.applies_to,
              references: ext.references.map((r) => ({ ...r, resolved_slug: null })),
              status: 'active',
              source: {
                sha256,
                pdf_path: `/pdfs/${archivedName}`,
                original_filename: filename,
                pages,
              },
              pipeline: {
                model: extractor.model,
                prompt_version: extractor.promptVersion,
                extracted_at: new Date().toISOString(),
                qa_warnings: [],
                human_reviewed: false,
              },
            });
          };

          let circular = buildCandidate(extraction);
          let warnings = runCircularQa(circular, departments);

          // Retry once with QA feedback if severe warnings occurred
          const severe = warnings.filter(
            (w) =>
              w.includes('length ratio') ||
              w.includes('Missing numerals') ||
              w.includes('missed citation')
          );
          if (severe.length > 0) {
            try {
              extraction = await extractor.extract({
                pdfPath,
                pdfBuffer: buffer,
                pages,
                filename,
                feedback: severe.join('\n'),
              });
              const retried = buildCandidate(extraction);
              const retriedWarnings = runCircularQa(retried, departments);
              if (retriedWarnings.length <= warnings.length) {
                circular = retried;
                warnings = retriedWarnings;
              }
            } catch {
              // Keep initial extraction if retry fails
            }
          }

          circular.pipeline.qa_warnings = warnings;
          writeJsonFile(path.join(paths.circularsDir, `${circular.slug}.json`), circular);

          manifest[sha256] = {
            sha256,
            slug: circular.slug,
            original_filename: filename,
            pdf_path: `/pdfs/${archivedName}`,
            pages,
            processed_at: circular.pipeline.extracted_at,
            model: extractor.model,
          };
          processed.push(circular.slug);
        } catch (err) {
          failed.push({ filename, error: err instanceof Error ? err.message : String(err) });
        }
      })
    )
  );

  writeJsonFile(paths.manifestPath, manifest);
  if (suggestions.length > 0) {
    writeJsonFile(paths.taxonomySuggestionsPath, suggestions);
  }

  const rebuilt = rebuildDerivedData(paths);

  return {
    processed,
    skipped,
    failed,
    totalCirculars: rebuilt.circulars.length,
    totalStubs: rebuilt.stubs.length,
    totalWarnings: rebuilt.qaReport.total_warnings,
  };
}
