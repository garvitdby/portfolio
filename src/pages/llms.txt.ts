import type { APIRoute } from 'astro';
import { llmsTxt } from '../lib/llms';
import { getPublishedPosts } from '../lib/writing-content';

export const GET: APIRoute = async () => {
  const posts = (await getPublishedPosts()).map((p) => ({ slug: p.id, title: p.data.title, summary: p.data.summary, date: p.data.date }));
  return new Response(llmsTxt(posts), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
