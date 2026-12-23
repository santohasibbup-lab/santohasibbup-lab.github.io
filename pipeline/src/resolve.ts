import {
  buildStubSlug,
  canonicalCircularKey,
  canonicalFtnKey,
  canonicalIssuerKey,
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

function pickBestCandidate(
  candidates: Circular[] | undefined,
  issuer: string,
  family: string,
  dateIso: string | null,
  selfSlug: string
): Circular | null {
  if (!candidates || candidates.length === 0) return null;
  const pool = candidates.filter((cand) => cand.slug !== selfSlug);
  if (pool.length === 0) return null;
  if (pool.length === 1) return pool[0];

  const targetIssuerKey = canonicalIssuerKey(issuer, family);
  const exactWing = pool.filter(
    (cand) => canonicalIssuerKey(cand.key.issuer, cand.key.family) === targetIssuerKey
  );
  if (exactWing.length === 1) return exactWing[0];

  const wingPool = exactWing.length > 0 ? exactWing : pool;
  if (dateIso) {
    const exactDate = wingPool.filter((cand) => cand.date_issued === dateIso);
    if (exactDate.length === 1) return exactDate[0];
  }

  return exactWing.length > 0 ? null : pool.length === 1 ? pool[0] : null;
}

export function resolveReferences(
  circulars: Circular[],
  departments: DepartmentDef[]
): ResolveResult {
  const byExact = new Map<string, Circular[]>();
  const byFamilyExact = new Map<string, Circular[]>();
  const byFTN = new Map<string, Circular[]>();
  const byFamilyFTN = new Map<string, Circular[]>();

  const pushMap = (map: Map<string, Circular[]>, key: string, c: Circular) => {
    const list = map.get(key) ?? [];
    list.push(c);
    map.set(key, list);
  };

  for (const c of circulars) {
    pushMap(byExact, canonicalCircularKey(c.key), c);
    pushMap(byFamilyExact, `${c.key.family}:${c.key.type}:${c.key.number}:${c.key.year}`, c);
    pushMap(byFTN, canonicalFtnKey(c.key), c);
    pushMap(byFamilyFTN, `${c.key.family}:${c.key.type}:${c.key.number}`, c);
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

      // 1. Exact canonical issuer-aware match (keeps wings like BRPD-1 vs BRPD-2 distinct)
      if (family !== 'UNKNOWN' && number !== null && year !== null) {
        const ck = canonicalCircularKey({ family, issuer, type, number, year });
        matched = pickBestCandidate(byExact.get(ck), issuer, family, dateIso, c.slug);
        if (matched) {
          matchNote = 'exact';
        } else {
          // Fallback to family-level exact match when reference omits wing suffix
          const famKey = `${family}:${type}:${number}:${year}`;
          matched = pickBestCandidate(byFamilyExact.get(famKey), issuer, family, dateIso, c.slug);
          if (matched) {
            matchNote = 'exact-family';
          } else if (type === 'circular' || type === 'master-circular') {
            const altType = type === 'circular' ? 'master-circular' : 'circular';
            const altCk = canonicalCircularKey({ family, issuer, type: altType, number, year });
            matched =
              pickBestCandidate(byExact.get(altCk), issuer, family, dateIso, c.slug) ??
              pickBestCandidate(
                byFamilyExact.get(`${family}:${altType}:${number}:${year}`),
                issuer,
                family,
                dateIso,
                c.slug
              );
            if (matched) matchNote = 'exact-master-equiv';
          }
        }
      }

      // 2. Fallback: unique match on (family, issuer, type, number) or (family, type, number) when year is missing
      if (!matched && family !== 'UNKNOWN' && number !== null && year === null) {
        const issuerFtn = byFTN.get(canonicalFtnKey({ family, issuer, type, number })) ?? [];
        if (issuerFtn.length === 1 && issuerFtn[0].slug !== c.slug) {
          matched = issuerFtn[0];
          matchNote = 'unique-ftn';
        } else {
          const candidates = (byFamilyFTN.get(`${family}:${type}:${number}`) ?? []).filter(
            (cand) => cand.slug !== c.slug
          );
          if (candidates.length === 1) {
            matched = candidates[0];
            matchNote = 'unique-ftn';
          }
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
