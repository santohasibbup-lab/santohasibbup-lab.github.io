import type { Circular } from '../../pipeline/src/schema.js';

export interface SeedInput {
  slug: string;
  key: Circular['key'];
  memo_no: string;
  title_en: string;
  title_bn: string | null;
  date_issued: string;
  date_effective: string | null;
  original_language: Circular['original_language'];
  addressees: string[];
  signatory: Circular['signatory'];
  body_en: string;
  body_original: string;
  summary_en: string;
  key_points_en: string[];
  annexures: Circular['annexures'];
  topics: string[];
  tags: string[];
  applies_to: string[];
  references: Array<Omit<Circular['references'][number], 'resolved_slug' | 'is_stub' | 'match_note'>>;
  original_filename: string;
}
