export interface PostLike {
  data: { draft?: boolean };
}

/** Writing shows only when SHOW_WRITING is on AND at least one non-draft post exists. Anything else: hidden. */
export function isWritingVisible(flag: unknown, posts: readonly PostLike[]): boolean {
  return (flag === true || flag === 'true') && posts.some((p) => !p.data.draft);
}
