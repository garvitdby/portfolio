import { getCollection } from 'astro:content';
import { isWritingVisible } from './writing';

/** Published posts, newest first, or [] while writing is hidden. Every writing page and link goes through this. */
export async function getPublishedPosts() {
  const posts = await getCollection('writing', (p) => !p.data.draft);
  if (!isWritingVisible(import.meta.env.SHOW_WRITING, posts)) return [];
  return posts.sort((a, b) => b.data.date.localeCompare(a.data.date));
}
