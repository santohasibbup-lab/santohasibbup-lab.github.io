import type { APIRoute } from 'astro';
import { getAllCirculars, getCircularLabel, getGraph, getUnresolved } from '../lib/data.js';

export const GET: APIRoute = () => {
  const circulars = getAllCirculars();
  const unresolved = getUnresolved();
  const graph = getGraph();

  const items = [
    ...circulars.map((c) => ({
      slug: c.slug,
      label: getCircularLabel(c),
      title_en: c.title_en,
      title_bn: c.title_bn ?? '',
      family: c.key.family,
      status: c.status,
      year: c.key.year,
      date_issued: c.date_issued,
      tags: c.tags,
      is_stub: false,
    })),
    ...unresolved.stubs.map((s) => ({
      slug: s.slug,
      label: graph.nodes[s.slug]?.label ?? s.slug,
      title_en: s.raw_texts_en[0] ?? s.raw_texts[0] ?? 'Missing circular',
      title_bn: s.raw_texts[0] ?? '',
      family: s.family,
      status: 'unknown',
      year: s.year ?? 0,
      date_issued: s.date ?? '',
      tags: ['missing', 'stub'],
      is_stub: true,
    })),
  ];

  return new Response(JSON.stringify(items), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
