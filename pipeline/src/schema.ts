import { z } from 'zod';

export const CircularTypeSchema = z.enum([
  'circular',
  'circular-letter',
  'master-circular',
  'notice',
]);
export type CircularType = z.infer<typeof CircularTypeSchema>;

export const RelationTypeSchema = z.enum([
  'supersedes',
  'repeals',
  'amends',
  'partially_amends',
  'in_continuation_of',
  'clarifies',
  'refers_to',
  'consolidates',
]);
export type RelationType = z.infer<typeof RelationTypeSchema>;

export const StatusTypeSchema = z.enum([
  'active',
  'amended',
  'superseded',
  'repealed',
  'unknown',
]);
export type StatusType = z.infer<typeof StatusTypeSchema>;

export const LanguageSchema = z.enum(['bn', 'en', 'mixed']);
export type OriginalLanguage = z.infer<typeof LanguageSchema>;

export const CircularKeySchema = z.object({
  family: z.string().min(1),
  issuer: z.string().min(1),
  type: CircularTypeSchema,
  number: z.number().int().positive(),
  year: z.number().int().min(1971).max(2100),
});
export type CircularKey = z.infer<typeof CircularKeySchema>;

export const ReferenceTargetSchema = z.object({
  family: z.string().nullable().optional(),
  issuer: z.string().min(1),
  type: z.string().min(1),
  number: z.number().int().positive().nullable(),
  year: z.number().int().min(1971).max(2100).nullable(),
  date: z.string().nullable(),
});
export type ReferenceTarget = z.infer<typeof ReferenceTargetSchema>;

export const ReferenceSchema = z.object({
  raw_text: z.string().min(1),
  raw_text_en: z.string().min(1),
  relation: RelationTypeSchema,
  target: ReferenceTargetSchema,
  context_en: z.string(),
  resolved_slug: z.string().nullable().default(null),
  is_stub: z.boolean().optional(),
  match_note: z.string().optional(),
});
export type Reference = z.infer<typeof ReferenceSchema>;

export const AnnexureSchema = z.object({
  title_en: z.string(),
  body_en: z.string(),
  body_original: z.string(),
});
export type Annexure = z.infer<typeof AnnexureSchema>;

export const SignatorySchema = z.object({
  name: z.string(),
  designation: z.string(),
});
export type Signatory = z.infer<typeof SignatorySchema>;

export const OfficialPdfUrlsSchema = z.object({
  english: z.string().nullable().optional(),
  bangla: z.string().nullable().optional(),
  portal_page: z.string().nullable().optional(),
});
export type OfficialPdfUrls = z.infer<typeof OfficialPdfUrlsSchema>;

export const ProvenanceTierSchema = z.enum([
  'official-pdf-vaulted',
  'official-portal-linked',
  'bilingual-specimen',
]);
export type ProvenanceTier = z.infer<typeof ProvenanceTierSchema>;

export const SourceSchema = z.object({
  sha256: z.string(),
  pdf_path: z.string(),
  original_filename: z.string(),
  pages: z.number().int().nonnegative(),
  official_pdf_urls: OfficialPdfUrlsSchema.optional(),
  provenance_tier: ProvenanceTierSchema.optional(),
  catalog_source: z.string().optional(),
});
export type Source = z.infer<typeof SourceSchema>;

export const PipelineMetaSchema = z.object({
  model: z.string(),
  prompt_version: z.string(),
  extracted_at: z.string(),
  qa_warnings: z.array(z.string()).default([]),
  human_reviewed: z.boolean().default(false),
});
export type PipelineMeta = z.infer<typeof PipelineMetaSchema>;

export const CircularSchema = z.object({
  slug: z.string().min(1),
  key: CircularKeySchema,
  memo_no: z.string().nullable(),
  title_en: z.string().min(1),
  title_bn: z.string().nullable(),
  date_issued: z.string(),
  date_effective: z.string().nullable(),
  original_language: LanguageSchema,
  addressees: z.array(z.string()),
  signatory: SignatorySchema.nullable(),
  body_en: z.string(),
  body_original: z.string(),
  summary_en: z.string(),
  key_points_en: z.array(z.string()),
  annexures: z.array(AnnexureSchema).default([]),
  topics: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  applies_to: z.array(z.string()).default([]),
  references: z.array(ReferenceSchema).default([]),
  status: StatusTypeSchema.default('active'),
  source: SourceSchema,
  pipeline: PipelineMetaSchema,
});
export type Circular = z.infer<typeof CircularSchema>;

export const GeminiExtractionSchema = z.object({
  issuer: z.string().min(1),
  type: CircularTypeSchema,
  number: z.number().int().positive(),
  year: z.number().int().min(1971).max(2100),
  memo_no: z.string().nullable(),
  title_en: z.string().min(1),
  title_bn: z.string().nullable(),
  date_issued: z.string(),
  date_effective: z.string().nullable(),
  original_language: LanguageSchema,
  addressees: z.array(z.string()),
  signatory: SignatorySchema.nullable(),
  body_en: z.string(),
  body_original: z.string(),
  summary_en: z.string(),
  key_points_en: z.array(z.string()),
  annexures: z.array(AnnexureSchema),
  topics: z.array(z.string()),
  proposed_topics: z.array(z.string()).optional().default([]),
  tags: z.array(z.string()),
  applies_to: z.array(z.string()),
  references: z.array(
    z.object({
      raw_text: z.string(),
      raw_text_en: z.string(),
      relation: RelationTypeSchema,
      target: z.object({
        issuer: z.string(),
        type: z.string(),
        number: z.number().int().positive().nullable(),
        year: z.number().int().min(1971).max(2100).nullable(),
        date: z.string().nullable(),
      }),
      context_en: z.string(),
    })
  ),
});
export type GeminiExtraction = z.infer<typeof GeminiExtractionSchema>;

export interface DepartmentDef {
  family: string;
  name_en: string;
  name_bn: string;
  description: string;
  aliases: string[];
}

export interface SubtopicDef {
  id: string;
  label: string;
  description: string;
}

export interface TopicCategoryDef {
  id: string;
  label: string;
  description: string;
  subtopics: SubtopicDef[];
}

export interface StubRecord {
  slug: string;
  family: string;
  issuer: string;
  type: CircularType;
  number: number | null;
  year: number | null;
  date: string | null;
  raw_texts: string[];
  raw_texts_en: string[];
  cited_by: Array<{
    slug: string;
    label: string;
    relation: RelationType;
    context_en: string;
    date_issued: string;
  }>;
  citation_count: number;
}

export interface GraphEdge {
  from: string;
  to: string;
  relation: RelationType;
  raw_text: string;
  raw_text_en: string;
  context_en: string;
  is_stub: boolean;
}

export interface GraphNode {
  slug: string;
  is_stub: boolean;
  label: string;
  title_en: string;
  family: string;
  issuer: string;
  type: CircularType;
  number: number | null;
  year: number | null;
  date_issued: string | null;
  status: StatusType;
}

export interface LineageEntry {
  slug: string;
  depth: number;
  direction: 'successor' | 'self' | 'ancestor';
  relation_to_next?: RelationType;
  is_stub: boolean;
}

export interface GraphData {
  generated_at: string;
  nodes: Record<string, GraphNode>;
  edges: GraphEdge[];
  outgoing: Record<string, GraphEdge[]>;
  incoming: Record<string, GraphEdge[]>;
  lineage: Record<string, LineageEntry[]>;
  statuses: Record<string, StatusType>;
  stats: {
    total_circulars: number;
    total_stubs: number;
    total_edges: number;
    by_status: Record<string, number>;
  };
}

export interface QaReportEntry {
  slug: string;
  title_en: string;
  warnings: string[];
  human_reviewed: boolean;
  model: string;
}

export interface QaReport {
  generated_at: string;
  total_circulars: number;
  circulars_with_warnings: number;
  total_warnings: number;
  entries: QaReportEntry[];
}

export interface ManifestEntry {
  sha256: string;
  slug: string;
  original_filename: string;
  pdf_path: string;
  pages: number;
  processed_at: string;
  model: string;
}

export type OverrideData = Record<string, unknown>;

export function getGeminiResponseJsonSchema(): Record<string, unknown> {
  return {
    type: 'object',
    properties: {
      issuer: { type: 'string', description: 'Exact issuer prefix as printed (e.g., FEPD-1, FE, BRPD, DOS, SMESPD, PSD).' },
      type: { type: 'string', enum: ['circular', 'circular-letter', 'master-circular', 'notice'] },
      number: { type: 'integer', description: 'Circular serial number in Western digits.' },
      year: { type: 'integer', description: 'Four-digit issue year.' },
      memo_no: { type: 'string', nullable: true, description: 'Memo/reference/sutra number printed on the circular.' },
      title_en: { type: 'string', description: 'Literal English title/subject line.' },
      title_bn: { type: 'string', nullable: true, description: 'Original Bangla title/subject line if present.' },
      date_issued: { type: 'string', description: 'ISO date YYYY-MM-DD (convert Bangla calendar/digits).' },
      date_effective: { type: 'string', nullable: true, description: 'ISO date YYYY-MM-DD if explicitly stated, else null.' },
      original_language: { type: 'string', enum: ['bn', 'en', 'mixed'] },
      addressees: { type: 'array', items: { type: 'string' } },
      signatory: {
        type: 'object',
        nullable: true,
        properties: {
          name: { type: 'string' },
          designation: { type: 'string' },
        },
        required: ['name', 'designation'],
      },
      body_en: { type: 'string', description: 'Complete, literal, sentence-by-sentence English translation in Markdown. Never summarize.' },
      body_original: { type: 'string', description: 'Complete original text in Markdown preserving tables, numbering, and clauses.' },
      summary_en: { type: 'string', description: 'Concise 2-4 sentence summary separate from the literal translation.' },
      key_points_en: { type: 'array', items: { type: 'string' } },
      annexures: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            title_en: { type: 'string' },
            body_en: { type: 'string' },
            body_original: { type: 'string' },
          },
          required: ['title_en', 'body_en', 'body_original'],
        },
      },
      topics: { type: 'array', items: { type: 'string' }, description: 'IDs selected strictly from the provided controlled taxonomy.' },
      proposed_topics: { type: 'array', items: { type: 'string' }, description: 'Any new topic suggestions not in the taxonomy.' },
      tags: { type: 'array', items: { type: 'string' } },
      applies_to: { type: 'array', items: { type: 'string' } },
      references: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            raw_text: { type: 'string' },
            raw_text_en: { type: 'string' },
            relation: {
              type: 'string',
              enum: [
                'supersedes',
                'repeals',
                'amends',
                'partially_amends',
                'in_continuation_of',
                'clarifies',
                'refers_to',
                'consolidates',
              ],
            },
            target: {
              type: 'object',
              properties: {
                issuer: { type: 'string' },
                type: { type: 'string' },
                number: { type: 'integer', nullable: true },
                year: { type: 'integer', nullable: true },
                date: { type: 'string', nullable: true },
              },
              required: ['issuer', 'type', 'number', 'year', 'date'],
            },
            context_en: { type: 'string' },
          },
          required: ['raw_text', 'raw_text_en', 'relation', 'target', 'context_en'],
        },
      },
    },
    required: [
      'issuer',
      'type',
      'number',
      'year',
      'memo_no',
      'title_en',
      'title_bn',
      'date_issued',
      'date_effective',
      'original_language',
      'addressees',
      'signatory',
      'body_en',
      'body_original',
      'summary_en',
      'key_points_en',
      'annexures',
      'topics',
      'tags',
      'applies_to',
      'references',
    ],
  };
}
