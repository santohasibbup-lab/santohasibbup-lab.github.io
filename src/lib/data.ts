import fs from 'node:fs';
import path from 'node:path';
import { Marked } from 'marked';
import type {
  Circular,
  DepartmentDef,
  GraphData,
  QaReport,
  RelationType,
  StatusType,
  StubRecord,
  TopicCategoryDef,
} from '../../pipeline/src/schema.js';
import { canonicalCircularKey, formatCircularLabel } from '../../pipeline/src/citation.js';
import type { SyncLogFile } from '../../pipeline/src/sync.js';
import type { StorageHealthReport } from '../../pipeline/src/storage.js';

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, 'data');
const REPORTS_DIR = path.join(ROOT, 'reports');

function readJson<T>(filePath: string, fallback: T): T {
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, 'utf-8')) as T;
}

let _departmentsCache: DepartmentDef[] | null = null;
let _taxonomyCache: TopicCategoryDef[] | null = null;
let _glossaryCache: Record<string, string> | null = null;
let _circularsCache: Circular[] | null = null;
let _circularsBySlugCache: Map<string, Circular> | null = null;
let _graphCache: GraphData | null = null;
let _unresolvedCache: { generated_at: string; total_missing: number; stubs: StubRecord[] } | null = null;
let _qaCache: QaReport | null = null;
let _syncLogCache: SyncLogFile | null = null;
let _storageHealthCache: StorageHealthReport | null = null;

export function getDepartments(): DepartmentDef[] {
  if (!_departmentsCache) {
    _departmentsCache = readJson<DepartmentDef[]>(path.join(DATA_DIR, 'departments.json'), []);
  }
  return _departmentsCache;
}

export function getTaxonomy(): TopicCategoryDef[] {
  if (!_taxonomyCache) {
    _taxonomyCache = readJson<TopicCategoryDef[]>(path.join(DATA_DIR, 'taxonomy.json'), []);
  }
  return _taxonomyCache;
}

export function getGlossary(): Record<string, string> {
  if (!_glossaryCache) {
    _glossaryCache = readJson<Record<string, string>>(path.join(DATA_DIR, 'glossary.json'), {});
  }
  return _glossaryCache;
}

export function getAllCirculars(): Circular[] {
  if (_circularsCache) return _circularsCache;

  const items: Circular[] = [];
  const seenSlugs = new Set<string>();
  const seenKeys = new Set<string>();
  const keyOf = (c: Circular) => canonicalCircularKey(c.key);

  const dir = path.join(DATA_DIR, 'circulars');
  if (fs.existsSync(dir)) {
    for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
      const c = readJson<Circular>(path.join(dir, f), null as unknown as Circular);
      if (!c) continue;
      items.push(c);
      seenSlugs.add(c.slug);
      seenKeys.add(keyOf(c));
    }
  }

  const catalogDir = path.join(DATA_DIR, 'catalog');
  for (const file of ['bfiu-official-catalog.json', 'bb-official-catalog.json']) {
    const full = path.join(catalogDir, file);
    if (!fs.existsSync(full)) continue;
    const arr = readJson<Circular[]>(full, []);
    const thisLayerKeys: string[] = [];
    for (const c of arr) {
      if (!c) continue;
      const k = keyOf(c);
      // Deduplicate only against higher-priority sources
      if (seenSlugs.has(c.slug) || seenKeys.has(k)) continue;
      items.push(c);
      seenSlugs.add(c.slug);
      thisLayerKeys.push(k);
    }
    for (const k of thisLayerKeys) seenKeys.add(k);
  }

  _circularsCache = items.sort(
    (a, b) =>
      b.date_issued.localeCompare(a.date_issued) ||
      b.key.year - a.key.year ||
      b.key.number - a.key.number
  );
  _circularsBySlugCache = new Map(_circularsCache.map((c) => [c.slug, c]));
  return _circularsCache;
}

export function getCircularBySlug(slug: string): Circular | null {
  if (!_circularsBySlugCache) {
    getAllCirculars();
  }
  return _circularsBySlugCache?.get(slug) ?? null;
}

export function hasExtractedFullText(c: Circular): boolean {
  const isRichModel =
    c.pipeline.model === 'local-pdf-extract' ||
    c.pipeline.model === 'local-pdf-extract-bn' ||
    c.pipeline.model === 'verified-literal-translation' ||
    c.pipeline.model.startsWith('gemini') ||
    c.pipeline.model === 'official-pdf-attached';
  if (!isRichModel) return false;
  if (
    c.body_en.includes('Indexed from the live official') ||
    c.body_en.includes('Full text extraction and literal Bangla')
  ) {
    return false;
  }
  return c.body_en.trim().length > 60 || c.body_original.trim().length > 60;
}

export function hasBilingualTranslation(c: Circular): boolean {
  return (
    hasExtractedFullText(c) &&
    c.body_en.trim().length > 60 &&
    c.body_original.trim().length > 60 &&
    c.body_en.trim() !== c.body_original.trim()
  );
}

export function isBanglaExtractedOnly(c: Circular): boolean {
  return (
    hasExtractedFullText(c) &&
    c.pipeline.model === 'local-pdf-extract-bn' &&
    c.body_en.trim() === c.body_original.trim()
  );
}

export function getCircularProvenance(
  c: Circular
): 'official-pdf-vaulted' | 'official-portal-linked' | 'bilingual-specimen' {
  if (c.source.sha256 && c.pipeline.model !== 'sample-fixture') {
    return 'official-pdf-vaulted';
  }
  if (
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
  ) {
    return 'official-portal-linked';
  }
  return 'bilingual-specimen';
}

export function getGraph(): GraphData {
  if (!_graphCache) {
    _graphCache = readJson<GraphData>(path.join(DATA_DIR, 'graph.json'), {
      generated_at: '',
      nodes: {},
      edges: [],
      outgoing: {},
      incoming: {},
      lineage: {},
      statuses: {},
      stats: {
        total_circulars: 0,
        total_stubs: 0,
        total_edges: 0,
        by_status: { active: 0, amended: 0, superseded: 0, repealed: 0, unknown: 0 },
      },
    });
  }
  return _graphCache;
}

export function getUnresolved(): { generated_at: string; total_missing: number; stubs: StubRecord[] } {
  if (!_unresolvedCache) {
    _unresolvedCache = readJson(path.join(DATA_DIR, 'unresolved.json'), {
      generated_at: '',
      total_missing: 0,
      stubs: [],
    });
  }
  return _unresolvedCache;
}

export function getQaReport(): QaReport {
  if (!_qaCache) {
    _qaCache = readJson<QaReport>(path.join(DATA_DIR, 'qa-report.json'), {
      generated_at: '',
      total_circulars: 0,
      circulars_with_warnings: 0,
      total_warnings: 0,
      entries: [],
    });
  }
  return _qaCache;
}

export function getSyncLog(): SyncLogFile {
  if (!_syncLogCache) {
    _syncLogCache = readJson<SyncLogFile>(path.join(DATA_DIR, 'sync-log.json'), {
      updated_at: '',
      total_runs: 0,
      runs: [],
    });
  }
  return _syncLogCache;
}

export function getStorageHealth(): StorageHealthReport {
  if (!_storageHealthCache) {
    _storageHealthCache = readJson<StorageHealthReport>(path.join(DATA_DIR, 'storage-health.json'), {
      generated_at: '',
      verified_ok: false,
      total_circulars: 0,
      official_pdf_count: 0,
      official_portal_linked_count: 0,
      specimen_pdf_count: 0,
      total_pdf_bytes: 0,
      vault_pdf_count: 0,
      active_departments: 0,
      total_departments: 0,
      covered_subtopics: 0,
      total_subtopics: 0,
      latest_date_issued: null,
      latest_snapshot: null,
      exports: [],
      issues: [],
    });
  }
  return _storageHealthCache;
}

export function getReportFiles(): string[] {
  if (!fs.existsSync(REPORTS_DIR)) return [];
  return fs
    .readdirSync(REPORTS_DIR)
    .filter((f) => /^daily-sync-\d{4}-\d{2}-\d{2}\.md$/.test(f))
    .sort()
    .reverse();
}

export function readReportFile(file: string): string {
  return fs.readFileSync(path.join(REPORTS_DIR, file), 'utf-8');
}

export function getReportDownload(reportPath: string): { href: string; filename: string } | null {
  const filename = path.posix.basename(reportPath.replace(/\\/g, '/'));
  return getReportFiles().includes(filename) ? { href: `/reports/${filename}`, filename } : null;
}

export function getDepartmentByFamily(family: string): DepartmentDef | undefined {
  return getDepartments().find((d) => d.family.toLowerCase() === family.toLowerCase());
}

export function getTopicLabel(topicId: string): string {
  for (const cat of getTaxonomy()) {
    if (cat.id === topicId) return cat.label;
    const sub = cat.subtopics.find((s) => s.id === topicId);
    if (sub) return sub.label;
  }
  return topicId;
}

export function getAllYears(circulars: Circular[]): number[] {
  const set = new Set<number>();
  for (const c of circulars) set.add(c.key.year);
  return [...set].sort((a, b) => b - a);
}

export function getCircularLabel(c: Circular): string {
  return formatCircularLabel(c.key.issuer, c.key.type, c.key.number, c.key.year);
}

export function formatTypeLabel(type: string): string {
  switch (type) {
    case 'circular':
      return 'Circular';
    case 'circular-letter':
      return 'Circular Letter';
    case 'master-circular':
      return 'Master Circular';
    case 'notice':
      return 'Notice';
    default:
      return type;
  }
}

export function formatStatusLabel(status: StatusType): string {
  switch (status) {
    case 'active':
      return 'Active';
    case 'amended':
      return 'Amended';
    case 'superseded':
      return 'Superseded';
    case 'repealed':
      return 'Repealed';
    default:
      return 'Not in Archive';
  }
}

export function formatRelationOutgoing(rel: RelationType): string {
  switch (rel) {
    case 'supersedes':
      return 'Supersedes';
    case 'repeals':
      return 'Repeals';
    case 'amends':
      return 'Amends';
    case 'partially_amends':
      return 'Partially amends';
    case 'in_continuation_of':
      return 'In continuation of';
    case 'clarifies':
      return 'Clarifies';
    case 'consolidates':
      return 'Consolidates';
    case 'refers_to':
    default:
      return 'Refers to';
  }
}

export function formatRelationIncoming(rel: RelationType): string {
  switch (rel) {
    case 'supersedes':
      return 'Superseded by';
    case 'repeals':
      return 'Repealed by';
    case 'amends':
      return 'Amended by';
    case 'partially_amends':
      return 'Partially amended by';
    case 'in_continuation_of':
      return 'Continued by';
    case 'clarifies':
      return 'Clarified by';
    case 'consolidates':
      return 'Consolidated by';
    case 'refers_to':
    default:
      return 'Referenced by';
  }
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const safeMarked = new Marked({
  gfm: true,
  breaks: true,
  renderer: {
    html(token) {
      return escapeHtml(typeof token === 'string' ? token : token.raw ?? token.text ?? '');
    },
  },
});

export function renderMarkdownSafe(markdown: string): string {
  if (!markdown) return '';
  return String(safeMarked.parse(markdown));
}
