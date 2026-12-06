/** Minutes to read a Markdown post at `wpm` words per minute (code blocks, links and markup don't count as words). Never less than 1. */
export function readingTime(markdown: string, wpm = 220): number {
  const text = markdown
    .replace(/^---[\s\S]*?---/, ' ') // front matter
    .replace(/```[\s\S]*?```/g, ' ') // fenced code
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ') // images
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // links → their text
    .replace(/<[^>]+>/g, ' ') // HTML tags
    .replace(/[#>*_`~|-]/g, ' ');
  const words = text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  return Math.max(1, Math.round(words / wpm));
}
