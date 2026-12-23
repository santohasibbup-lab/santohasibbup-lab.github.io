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
import { formatCircularLabel } from '../../pipeline/src/citation.js';
import type { SyncLogFile } from '../../pipeline/src/sync.js';

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, 'data');
const REPORTS_DIR = path.join(ROOT, 'reports');

function readJson<T>(filePath: string, fallback: T): T {
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, 'utf-8')) as T;
}

export function getDepartments(): DepartmentDef[] {
  return readJson<DepartmentDef[]>(path.join(DATA_DIR, 'departments.json'), []);
}

export function getTaxonomy(): TopicCategoryDef[] {
  return readJson<TopicCategoryDef[]>(path.join(DATA_DIR, 'taxonomy.json'), []);
}

export function getGlossary(): Record<string, string> {
  return readJson<Record<string, string>>(path.join(DATA_DIR, 'glossary.json'), {});
}

export function getAllCirculars(): Circular[] {
  const dir = path.join(DATA_DIR, 'circulars');
  if (!fs.existsSync(dir)) return [];
  const items = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => readJson<Circular>(path.join(dir, f), null as unknown as Circular))
    .filter(Boolean);
  return items.sort(
    (a, b) =>
      b.date_issued.localeCompare(a.date_issued) ||
      b.key.year - a.key.year ||
      b.key.number - a.key.number
  );
}

export function getCircularBySlug(slug: string): Circular | null {
  const filePath = path.join(DATA_DIR, 'circulars', `${slug}.json`);
  if (!fs.existsSync(filePath)) return null;
  return readJson<Circular>(filePath, null as unknown as Circular);
}

export function getGraph(): GraphData {
  return readJson<GraphData>(path.join(DATA_DIR, 'graph.json'), {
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

export function getUnresolved(): { generated_at: string; total_missing: number; stubs: StubRecord[] } {
  return readJson(path.join(DATA_DIR, 'unresolved.json'), {
    generated_at: '',
    total_missing: 0,
    stubs: [],
  });
}

export function getQaReport(): QaReport {
  return readJson<QaReport>(path.join(DATA_DIR, 'qa-report.json'), {
    generated_at: '',
    total_circulars: 0,
    circulars_with_warnings: 0,
    total_warnings: 0,
    entries: [],
  });
}

export function getSyncLog(): SyncLogFile {
  return readJson<SyncLogFile>(path.join(DATA_DIR, 'sync-log.json'), {
    updated_at: '',
    total_runs: 0,
    runs: [],
  });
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
