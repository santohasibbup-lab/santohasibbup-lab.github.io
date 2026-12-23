import { formatCircularLabel } from './citation.js';
import type {
  Circular,
  GraphData,
  GraphEdge,
  GraphNode,
  LineageEntry,
  RelationType,
  StatusType,
  StubRecord,
} from './schema.js';

const LINEAGE_RELATIONS = new Set<RelationType>([
  'supersedes',
  'repeals',
  'in_continuation_of',
  'amends',
  'partially_amends',
  'consolidates',
  'refers_to',
  'clarifies',
]);

export function buildGraph(
  circulars: Circular[],
  stubs: StubRecord[],
  explicitStatuses: Map<string, StatusType> = new Map()
): GraphData {
  const nodes: Record<string, GraphNode> = {};
  const edges: GraphEdge[] = [];
  const outgoing: Record<string, GraphEdge[]> = {};
  const incoming: Record<string, GraphEdge[]> = {};

  for (const c of circulars) {
    nodes[c.slug] = {
      slug: c.slug,
      is_stub: false,
      label: formatCircularLabel(c.key.issuer, c.key.type, c.key.number, c.key.year),
      title_en: c.title_en,
      family: c.key.family,
      issuer: c.key.issuer,
      type: c.key.type,
      number: c.key.number,
      year: c.key.year,
      date_issued: c.date_issued,
      status: 'active',
    };
    outgoing[c.slug] = [];
    incoming[c.slug] = [];
  }

  for (const s of stubs) {
    nodes[s.slug] = {
      slug: s.slug,
      is_stub: true,
      label: formatCircularLabel(s.issuer, s.type, s.number, s.year),
      title_en: s.raw_texts_en[0] ?? s.raw_texts[0] ?? 'Referenced circular (not yet in archive)',
      family: s.family,
      issuer: s.issuer,
      type: s.type,
      number: s.number,
      year: s.year,
      date_issued: s.date,
      status: 'unknown',
    };
    outgoing[s.slug] = [];
    incoming[s.slug] = [];
  }

  for (const c of circulars) {
    for (const ref of c.references) {
      if (!ref.resolved_slug || !nodes[ref.resolved_slug]) continue;
      const edge: GraphEdge = {
        from: c.slug,
        to: ref.resolved_slug,
        relation: ref.relation,
        raw_text: ref.raw_text,
        raw_text_en: ref.raw_text_en,
        context_en: ref.context_en,
        is_stub: Boolean(nodes[ref.resolved_slug].is_stub),
      };
      edges.push(edge);
      outgoing[c.slug].push(edge);
      incoming[ref.resolved_slug].push(edge);
    }
  }

  // Compute statuses from incoming edges: repealed > superseded > amended > active
  const statuses: Record<string, StatusType> = {};
  const byStatus: Record<string, number> = {
    active: 0,
    amended: 0,
    superseded: 0,
    repealed: 0,
    unknown: 0,
  };

  // Guard: sample-fixture incoming edges must never mutate status of real official circulars
  const isFixtureBySlug = new Map(circulars.map((c) => [c.slug, c.pipeline.model === 'sample-fixture']));

  for (const c of circulars) {
    const manual = explicitStatuses.get(c.slug);
    let computed: StatusType = 'active';
    if (manual) {
      computed = manual;
    } else {
      const targetIsFixture = isFixtureBySlug.get(c.slug) ?? false;
      const inc = (incoming[c.slug] ?? []).filter(
        (e) => targetIsFixture || !isFixtureBySlug.get(e.from)
      );
      if (inc.some((e) => e.relation === 'repeals')) {
        computed = 'repealed';
      } else if (inc.some((e) => e.relation === 'supersedes' || e.relation === 'consolidates')) {
        computed = 'superseded';
      } else if (inc.some((e) => e.relation === 'amends' || e.relation === 'partially_amends')) {
        computed = 'amended';
      }
    }
    statuses[c.slug] = computed;
    nodes[c.slug].status = computed;
    byStatus[computed] = (byStatus[computed] ?? 0) + 1;
  }

  for (const s of stubs) {
    statuses[s.slug] = 'unknown';
    byStatus.unknown = (byStatus.unknown ?? 0) + 1;
  }

  // Build cycle-safe lineage chain for each circular:
  // successors (newer circulars pointing to this one) -> self -> ancestors (older circulars this one cites)
  const lineage: Record<string, LineageEntry[]> = {};
  for (const c of circulars) {
    const visited = new Set<string>([c.slug]);
    const successors: LineageEntry[] = [];
    const ancestors: LineageEntry[] = [];

    // Walk up to successors (incoming edges where relation is primary lineage)
    const walkSuccessors = (slug: string, depth: number) => {
      if (depth > 8) return;
      const inc = (incoming[slug] ?? []).filter(
        (e) =>
          e.relation === 'supersedes' ||
          e.relation === 'repeals' ||
          e.relation === 'in_continuation_of' ||
          e.relation === 'amends' ||
          e.relation === 'partially_amends' ||
          e.relation === 'consolidates'
      );
      for (const edge of inc) {
        if (visited.has(edge.from)) continue;
        visited.add(edge.from);
        successors.push({
          slug: edge.from,
          depth,
          direction: 'successor',
          relation_to_next: edge.relation,
          is_stub: Boolean(nodes[edge.from]?.is_stub),
        });
        walkSuccessors(edge.from, depth + 1);
      }
    };

    // Walk down to ancestors (outgoing edges)
    const walkAncestors = (slug: string, depth: number) => {
      if (depth > 8) return;
      const out = (outgoing[slug] ?? []).filter((e) => LINEAGE_RELATIONS.has(e.relation));
      // Sort primary structural relations before refers_to
      const priority: Record<RelationType, number> = {
        supersedes: 1,
        repeals: 2,
        consolidates: 3,
        in_continuation_of: 4,
        amends: 5,
        partially_amends: 6,
        clarifies: 7,
        refers_to: 8,
      };
      const sorted = [...out].sort((a, b) => priority[a.relation] - priority[b.relation]);
      for (const edge of sorted) {
        if (visited.has(edge.to)) continue;
        visited.add(edge.to);
        ancestors.push({
          slug: edge.to,
          depth,
          direction: 'ancestor',
          relation_to_next: edge.relation,
          is_stub: Boolean(nodes[edge.to]?.is_stub),
        });
        if (!nodes[edge.to]?.is_stub) {
          walkAncestors(edge.to, depth + 1);
        }
      }
    };

    walkSuccessors(c.slug, 1);
    walkAncestors(c.slug, 1);

    // Order newest successor first -> self -> ancestors in traversal order
    successors.sort((a, b) => b.depth - a.depth);
    lineage[c.slug] = [
      ...successors,
      {
        slug: c.slug,
        depth: 0,
        direction: 'self',
        is_stub: false,
      },
      ...ancestors,
    ];
  }

  return {
    generated_at: new Date().toISOString(),
    nodes,
    edges,
    outgoing,
    incoming,
    lineage,
    statuses,
    stats: {
      total_circulars: circulars.length,
      total_stubs: stubs.length,
      total_edges: edges.length,
      by_status: byStatus,
    },
  };
}
