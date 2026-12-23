import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';
import { PDFDocument } from 'pdf-lib';
import {
  GeminiExtractionSchema,
  getGeminiResponseJsonSchema,
  type GeminiExtraction,
  type TopicCategoryDef,
} from './schema.js';

export const PROMPT_VERSION = '1.0.0';

export interface ExtractionRequest {
  pdfPath: string;
  pdfBuffer: Buffer;
  pages: number;
  filename: string;
  feedback?: string;
}

export interface ExtractorClient {
  model: string;
  promptVersion: string;
  extract(req: ExtractionRequest): Promise<GeminiExtraction>;
}

export function loadPromptTemplate(
  promptPath: string,
  glossary: Record<string, string>,
  taxonomy: TopicCategoryDef[]
): string {
  const raw = fs.readFileSync(promptPath, 'utf-8');
  const glossaryLines = Object.entries(glossary)
    .map(([bn, en]) => `- ${bn} → ${en}`)
    .join('\n');
  const taxonomyLines = taxonomy
    .flatMap((cat) => [
      `- **${cat.id}** (${cat.label}): ${cat.description}`,
      ...cat.subtopics.map((sub) => `  - \`${sub.id}\` — ${sub.label}: ${sub.description}`),
    ])
    .join('\n');

  return raw
    .replace('{{GLOSSARY}}', glossaryLines)
    .replace('{{TAXONOMY}}', taxonomyLines);
}

export async function countPdfPages(buffer: Buffer): Promise<number> {
  const doc = await PDFDocument.load(buffer, { ignoreEncryption: true });
  return doc.getPageCount();
}

export async function splitPdfIntoChunks(
  buffer: Buffer,
  maxPagesPerChunk: number
): Promise<Array<{ buffer: Buffer; startPage: number; endPage: number }>> {
  const srcDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
  const totalPages = srcDoc.getPageCount();
  if (totalPages <= maxPagesPerChunk) {
    return [{ buffer, startPage: 1, endPage: totalPages }];
  }

  const chunks: Array<{ buffer: Buffer; startPage: number; endPage: number }> = [];
  for (let start = 0; start < totalPages; start += maxPagesPerChunk) {
    const end = Math.min(start + maxPagesPerChunk, totalPages);
    const outDoc = await PDFDocument.create();
    const indices = Array.from({ length: end - start }, (_, i) => start + i);
    const copied = await outDoc.copyPages(srcDoc, indices);
    for (const p of copied) outDoc.addPage(p);
    const bytes = await outDoc.save();
    chunks.push({ buffer: Buffer.from(bytes), startPage: start + 1, endPage: end });
  }
  return chunks;
}

function mergeExtractions(parts: GeminiExtraction[]): GeminiExtraction {
  if (parts.length === 1) return parts[0];
  const first = parts[0];
  const seenRefs = new Set<string>();
  const mergedRefs: GeminiExtraction['references'] = [];
  for (const p of parts) {
    for (const r of p.references) {
      const k = `${r.raw_text}|${r.relation}`;
      if (!seenRefs.has(k)) {
        seenRefs.add(k);
        mergedRefs.push(r);
      }
    }
  }

  return {
    ...first,
    body_en: parts.map((p) => p.body_en).join('\n\n---\n\n'),
    body_original: parts.map((p) => p.body_original).join('\n\n---\n\n'),
    summary_en: parts.map((p) => p.summary_en).join(' '),
    key_points_en: [...new Set(parts.flatMap((p) => p.key_points_en))],
    annexures: parts.flatMap((p) => p.annexures),
    topics: [...new Set(parts.flatMap((p) => p.topics))],
    proposed_topics: [...new Set(parts.flatMap((p) => p.proposed_topics ?? []))],
    tags: [...new Set(parts.flatMap((p) => p.tags))],
    applies_to: [...new Set(parts.flatMap((p) => p.applies_to))],
    references: mergedRefs,
  };
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 3): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (attempt < maxAttempts) {
        const delayMs = 1500 * Math.pow(2, attempt - 1);
        await new Promise((res) => setTimeout(res, delayMs));
      }
    }
  }
  throw lastErr;
}

export class GeminiExtractor implements ExtractorClient {
  public readonly model: string;
  public readonly promptVersion = PROMPT_VERSION;
  private readonly ai: GoogleGenAI;
  private readonly systemPrompt: string;
  private readonly maxPagesPerChunk: number;

  constructor(options: {
    apiKey: string;
    model?: string;
    promptPath?: string;
    glossary: Record<string, string>;
    taxonomy: TopicCategoryDef[];
    maxPagesPerChunk?: number;
  }) {
    this.ai = new GoogleGenAI({ apiKey: options.apiKey });
    this.model = options.model ?? 'gemini-2.5-pro';
    this.maxPagesPerChunk = options.maxPagesPerChunk ?? 20;
    const promptPath =
      options.promptPath ?? path.resolve(process.cwd(), 'pipeline', 'prompts', 'extract.md');
    this.systemPrompt = loadPromptTemplate(promptPath, options.glossary, options.taxonomy);
  }

  private async extractChunk(
    chunkBuffer: Buffer,
    label: string,
    feedback?: string
  ): Promise<GeminiExtraction> {
    const promptParts = [
      `Process the attached Bangladesh Bank circular PDF (${label}).`,
      'Extract all metadata, full original text, complete literal English translation, summary, taxonomy topics, and every cited reference.',
    ];
    if (feedback) {
      promptParts.push(
        `\nIMPORTANT — Previous attempt failed QA checks. Fix these issues carefully:\n${feedback}`
      );
    }

    const responseSchema = getGeminiResponseJsonSchema();

    const text = await withRetry(async () => {
      // Inline base64 for chunks <= 15 MB; Files API otherwise
      if (chunkBuffer.byteLength <= 15 * 1024 * 1024) {
        const resp = await this.ai.models.generateContent({
          model: this.model,
          contents: [
            {
              role: 'user',
              parts: [
                {
                  inlineData: {
                    mimeType: 'application/pdf',
                    data: chunkBuffer.toString('base64'),
                  },
                },
                { text: promptParts.join('\n') },
              ],
            },
          ],
          config: {
            systemInstruction: this.systemPrompt,
            temperature: 0.1,
            responseMimeType: 'application/json',
            responseJsonSchema: responseSchema,
          },
        });
        return resp.text ?? '';
      }

      // Larger chunk: upload via Files API
      const blob = new Blob([new Uint8Array(chunkBuffer)], { type: 'application/pdf' });
      const uploaded = await this.ai.files.upload({
        file: blob,
        config: { mimeType: 'application/pdf', displayName: label },
      });
      try {
        const resp = await this.ai.models.generateContent({
          model: this.model,
          contents: [
            {
              role: 'user',
              parts: [
                {
                  fileData: {
                    fileUri: uploaded.uri!,
                    mimeType: 'application/pdf',
                  },
                },
                { text: promptParts.join('\n') },
              ],
            },
          ],
          config: {
            systemInstruction: this.systemPrompt,
            temperature: 0.1,
            responseMimeType: 'application/json',
            responseJsonSchema: responseSchema,
          },
        });
        return resp.text ?? '';
      } finally {
        if (uploaded.name) {
          await this.ai.files.delete({ name: uploaded.name }).catch(() => {});
        }
      }
    });

    if (!text.trim()) {
      throw new Error(`Empty response from Gemini model ${this.model} for ${label}`);
    }

    const parsed = JSON.parse(text);
    return GeminiExtractionSchema.parse(parsed);
  }

  async extract(req: ExtractionRequest): Promise<GeminiExtraction> {
    const chunks = await splitPdfIntoChunks(req.pdfBuffer, this.maxPagesPerChunk);
    const results: GeminiExtraction[] = [];
    for (let i = 0; i < chunks.length; i++) {
      const ch = chunks[i];
      const label =
        chunks.length === 1
          ? req.filename
          : `${req.filename} (pages ${ch.startPage}-${ch.endPage} of ${req.pages})`;
      results.push(await this.extractChunk(ch.buffer, label, req.feedback));
    }
    return mergeExtractions(results);
  }
}
