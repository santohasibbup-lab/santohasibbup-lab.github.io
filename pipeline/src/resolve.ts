import {
  buildStubSlug,
  formatCircularLabel,
  normalizeDepartment,
  normalizeType,
  parseCitationText,
  parseDateString,
} from './citation.js';
import type { Circular, DepartmentDef, StubRecord } from './schema.js';

export interface ResolveResult {
  circulars: Circular[];
  stubs: StubRecord[];
  warningsAdded: Array<{ slug: string; warning: string }>;
}

export function resolveReferences(
  circulars: Circular[],
  departments: DepartmentDef[]
): ResolveResult {
  const byExact = new Map<string, Circular>();
  const byFTN = new Map<string, Circular[]>();

  for (const c of circulars) {
    const exactKey = `${c.key.family}:${c.key.type}:${c.key.number}:${c.key.year}`;
    byExact.set(exactKey, c);
    const ftnKey = `${c.key.family}:${c.key.type}:${c.key.number}`;
    const list = byFTN.get(ftnKey) ?? [];
    list.push(c);
    byFTN.set(ftnKey, list);
  }

  const stubMap = new Map<string, StubRecord>();
  const warningsAdded: Array<{ slug: string; warning: string }> = [];

  const updatedCirculars = circulars.map((c) => {
    const sourceLabel = formatCircularLabel(c.key.issuer, c.key.type, c.key.number, c.key.year);
    const newWarnings = [...(c.pipeline.qa_warnings ?? [])].filter(
      (w) => !w.startsWith('Citation date mismatch:')
    );

    const resolvedRefs = c.references.map((ref) => {
      const parsed = parseCitationText(ref.raw_text, departments);
      const deptFromTarget = normalizeDepartment(ref.target.issuer, departments);
      const family = ref.target.family ?? deptFromTarget?.family ?? parsed.family ?? 'UNKNOWN';
      const issuer =
        deptFromTarget?.issuer ?? (parsed.issuer !== 'UNKNOWN' ? parsed.issuer : ref.target.issuer);
      const type = normalizeType(ref.target.type || parsed.type);
      const number = ref.target.number ?? parsed.number;
      const targetDateParsed = parseDateString(ref.target.date);
      const dateIso = targetDateParsed.iso ?? parsed.date ?? null;
      const year = ref.target.year ?? targetDateParsed.year ?? parsed.year ?? null;

      let matched: Circular | null = null;
      let matchNote: string | undefined;

      // 1. Exact match on (family, type, number, year)
      if (family !== 'UNKNOWN' && number !== null && year !== null) {
        matched = byExact.get(`${family}:${type}:${number}:${year}`) ?? null;
        if (matched) {
          matchNote = 'exact';
        } else if (type === 'circular' || type === 'master-circular') {
          const altType = type === 'circular' ? 'master-circular' : 'circular';
          matched = byExact.get(`${family}:${altType}:${number}:${year}`) ?? null;
          if (matched) matchNote = 'exact-master-equiv';
        }
      }

      // 2. Fallback: unique match on (family, type, number) when year is missing
      if (!matched && family !== 'UNKNOWN' && number !== null && year === null) {
        const candidates = byFTN.get(`${family}:${type}:${number}`) ?? [];
        if (candidates.length === 1) {
          matched = candidates[0];
          matchNote = 'unique-ftn';
        }
      }

      // Never self-link
      if (matched && matched.slug === c.slug) {
        matched = null;
      }

      if (matched) {
        if (dateIso && matched.date_issued && dateIso !== matched.date_issued) {
          const w = `Citation date mismatch: "${ref.raw_text_en}" cites ${dateIso} but ${matched.slug} is dated ${matched.date_issued}.`;
          newWarnings.push(w);
          warningsAdded.push({ slug: c.slug, warning: w });
        }
        return {
          ...ref,
          target: {
            family,
            issuer,
            type,
            number,
            year: year ?? matched.key.year,
            date: dateIso ?? matched.date_issued,
          },
          resolved_slug: matched.slug,
          is_stub: false,
          match_note: matchNote,
        };
      }

      // 3. Unresolved citation -> deterministic stub page
      const stubSlug = buildStubSlug(family, type, number, year, ref.raw_text);
      const existing = stubMap.get(stubSlug);
      if (existing) {
        if (!existing.raw_texts.includes(ref.raw_text)) existing.raw_texts.push(ref.raw_text);
        if (!existing.raw_texts_en.includes(ref.raw_text_en)) existing.raw_texts_en.push(ref.raw_text_en);
        if (!existing.date && dateIso) existing.date = dateIso;
        existing.cited_by.push({
          slug: c.slug,
          label: sourceLabel,
          relation: ref.relation,
          context_en: ref.context_en,
          date_issued: c.date_issued,
        });
        existing.citation_count = existing.cited_by.length;
      } else {
        stubMap.set(stubSlug, {
          slug: stubSlug,
          family,
          issuer: issuer !== 'UNKNOWN' ? issuer : family,
          type,
          number,
          year,
          date: dateIso,
          raw_texts: [ref.raw_text],
          raw_texts_en: [ref.raw_text_en],
          cited_by: [
            {
              slug: c.slug,
              label: sourceLabel,
              relation: ref.relation,
              context_en: ref.context_en,
              date_issued: c.date_issued,
            },
          ],
          citation_count: 1,
        });
      }

      return {
        ...ref,
        target: {
          family,
          issuer,
          type,
          number,
          year,
          date: dateIso,
        },
        resolved_slug: stubSlug,
        is_stub: true,
        match_note: 'stub',
      };
    });

    return {
      ...c,
      references: resolvedRefs,
      pipeline: {
        ...c.pipeline,
        qa_warnings: newWarnings,
      },
    };
  });

  const stubs = [...stubMap.values()].sort(
    (a, b) => b.citation_count - a.citation_count || (b.year ?? 0) - (a.year ?? 0) || a.slug.localeCompare(b.slug)
  );

  return { circulars: updatedCirculars, stubs, warningsAdded };
}
