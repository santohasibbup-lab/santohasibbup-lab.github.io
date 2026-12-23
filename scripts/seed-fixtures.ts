import fs from 'node:fs';
import path from 'node:path';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { getDefaultPaths, rebuildDerivedData, sha256Buffer, writeJsonFile } from '../pipeline/src/ingest.js';
import type { Circular } from '../pipeline/src/schema.js';
import type { SeedInput } from './seeds/types.js';
import core18Json from './seeds/core-18.json' with { type: 'json' };
import { FX_TRADE_SEEDS } from './seeds/fx-trade.js';
import { PRUDENTIAL_SUPERVISION_SEEDS } from './seeds/prudential-supervision.js';
import { CREDIT_INCLUSION_SEEDS } from './seeds/credit-inclusion.js';
import { PAYMENTS_AML_TECH_SEEDS } from './seeds/payments-aml-tech.js';
import { MONETARY_DEBT_ADMIN_SEEDS } from './seeds/monetary-debt-admin.js';
import { UPDATES_2025_2026_SEEDS } from './seeds/updates-2025-2026.js';

const SEEDS: SeedInput[] = [
  ...(core18Json as SeedInput[]),
  ...FX_TRADE_SEEDS,
  ...PRUDENTIAL_SUPERVISION_SEEDS,
  ...CREDIT_INCLUSION_SEEDS,
  ...PAYMENTS_AML_TECH_SEEDS,
  ...MONETARY_DEBT_ADMIN_SEEDS,
  ...UPDATES_2025_2026_SEEDS,
];

async function generateSamplePdf(seed: SeedInput): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595.28, 841.89]);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);

  page.drawText('BANGLADESH BANK (CURATED SPECIMEN PDF)', {
    x: 50,
    y: 785,
    size: 13,
    font: fontBold,
    color: rgb(0.04, 0.31, 0.23),
  });
  page.drawText(`${seed.key.issuer} ${seed.key.type.toUpperCase()} NO. ${seed.key.number} (${seed.key.year})`, {
    x: 50,
    y: 760,
    size: 11,
    font: fontBold,
    color: rgb(0.1, 0.1, 0.1),
  });
  page.drawText(`Memo: ${seed.memo_no}  |  Date Issued: ${seed.date_issued}`, {
    x: 50,
    y: 740,
    size: 9.5,
    font: fontRegular,
    color: rgb(0.35, 0.35, 0.35),
  });
  page.drawLine({ start: { x: 50, y: 728 }, end: { x: 545, y: 728 }, thickness: 1, color: rgb(0.72, 0.53, 0.04) });

  const lines: string[] = [];
  const wrap = (text: string, maxChars: number) => {
    for (const para of text.replace(/\*\*/g, '').replace(/[|#]/g, ' ').split('\n')) {
      const asciiOnly = para.replace(/[^\x20-\x7E]/g, '').trim();
      if (!asciiOnly) {
        lines.push('');
        continue;
      }
      const words = asciiOnly.split(/\s+/);
      let current = '';
      for (const w of words) {
        if ((current + ' ' + w).trim().length > maxChars) {
          lines.push(current.trim());
          current = w;
        } else {
          current = (current + ' ' + w).trim();
        }
      }
      if (current.trim()) lines.push(current.trim());
    }
  };

  wrap(`Subject: ${seed.title_en}`, 82);
  lines.push('');
  wrap(seed.body_en, 86);
  lines.push('');
  wrap('NOTE: This PDF is a synthetic specimen generated for local verification. Drop official PDFs from bb.org.bd into inbox/ to replace.', 86);

  let y = 706;
  for (const line of lines.slice(0, 48)) {
    if (y < 60) break;
    page.drawText(line, { x: 50, y, size: 9, font: fontRegular, color: rgb(0.15, 0.15, 0.15) });
    y -= 13;
  }

  return Buffer.from(await doc.save());
}

async function main() {
  const paths = getDefaultPaths();
  fs.mkdirSync(paths.circularsDir, { recursive: true });
  fs.mkdirSync(paths.publicPdfsDir, { recursive: true });

  // Remove stale sample-fixture records while preserving any real ingested circulars
  const desiredSlugs = new Set(SEEDS.map((s) => s.slug));
  for (const file of fs.readdirSync(paths.circularsDir)) {
    if (!file.endsWith('.json')) continue;
    const full = path.join(paths.circularsDir, file);
    const parsed = JSON.parse(fs.readFileSync(full, 'utf-8')) as Partial<Circular>;
    if (parsed.pipeline?.model === 'sample-fixture' && parsed.slug && !desiredSlugs.has(parsed.slug)) {
      fs.unlinkSync(full);
    }
  }

  // Deduplicate by slug cleanly
  const seen = new Set<string>();
  for (const seed of SEEDS) {
    if (seen.has(seed.slug)) continue;
    seen.add(seed.slug);

    const outJson = path.join(paths.circularsDir, `${seed.slug}.json`);
    if (fs.existsSync(outJson)) {
      const existing = JSON.parse(fs.readFileSync(outJson, 'utf-8')) as Partial<Circular>;
      if (existing.pipeline?.model && existing.pipeline.model !== 'sample-fixture') {
        continue;
      }
    }

    const pdfBuf = await generateSamplePdf(seed);
    const sha256 = sha256Buffer(pdfBuf);
    const pdfName = `${sha256}.pdf`;
    fs.writeFileSync(path.join(paths.publicPdfsDir, pdfName), pdfBuf);

    const circular: Circular = {
      slug: seed.slug,
      key: seed.key,
      memo_no: seed.memo_no,
      title_en: seed.title_en,
      title_bn: seed.title_bn,
      date_issued: seed.date_issued,
      date_effective: seed.date_effective,
      original_language: seed.original_language,
      addressees: seed.addressees,
      signatory: seed.signatory,
      body_en: seed.body_en,
      body_original: seed.body_original,
      summary_en: seed.summary_en,
      key_points_en: seed.key_points_en,
      annexures: seed.annexures,
      topics: seed.topics,
      tags: seed.tags,
      applies_to: seed.applies_to,
      references: seed.references.map((r) => ({ ...r, resolved_slug: null })),
      status: 'active',
      source: {
        sha256,
        pdf_path: `/pdfs/${pdfName}`,
        original_filename: seed.original_filename,
        pages: 1,
      },
      pipeline: {
        model: 'sample-fixture',
        prompt_version: '1.0.0',
        extracted_at: '2026-12-19T00:00:00.000Z',
        qa_warnings: [],
        human_reviewed: false,
      },
    };

    writeJsonFile(path.join(paths.circularsDir, `${seed.slug}.json`), circular);
  }

  const rebuilt = rebuildDerivedData(paths);
  const depts = new Set(rebuilt.circulars.map((c) => c.key.family));
  const subtopics = new Set(rebuilt.circulars.flatMap((c) => c.topics));
  console.log(
    `Seeded ${rebuilt.circulars.length} circular(s), ${depts.size} dept(s), ${subtopics.size} subtopic(s), ${rebuilt.graph.stats.total_edges} edge(s), ${rebuilt.stubs.length} stub(s), ${rebuilt.qaReport.total_warnings} QA warning(s).`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
