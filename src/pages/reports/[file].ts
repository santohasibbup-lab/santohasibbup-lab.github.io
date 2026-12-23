import type { APIRoute, GetStaticPaths } from 'astro';
import { getReportFiles, readReportFile } from '../../lib/data.js';

export const getStaticPaths: GetStaticPaths = () =>
  getReportFiles().map((file) => ({ params: { file } }));

export const GET: APIRoute = ({ params }) =>
  new Response(readReportFile(String(params.file)), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Content-Disposition': `attachment; filename="${params.file}"`,
    },
  });
