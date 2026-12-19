import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { sections, entryPath } from '../components/site/collections';

export const GET: APIRoute = async ({ site }) => {
  const origin = site ?? new URL('https://www.mutantesenlasombra.es');
  const urls: { path: string; updated?: string }[] = [{ path: '/' }];
  for (const section of sections) {
    urls.push({ path: `/${section.id}/` });
    const entries = await getCollection(section.id);
    for (const entry of entries.filter((entry) => !entry.data.hidden)) {
      urls.push({ path: entryPath(section.id, entry.id), updated: entry.data.updated });
    }
  }
  const escapeXml = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const body = urls.map(({ path, updated }) => `<url><loc>${escapeXml(new URL(path, origin).href)}</loc>${updated && /^\d{4}-\d{2}-\d{2}$/.test(updated) ? `<lastmod>${updated}</lastmod>` : ''}</url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
