import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

/** 按发布日期倒序返回文章，仅开发环境包含草稿。 */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}

export async function getPostsByTag() {
  const groups = new Map<string, Post[]>();
  for (const post of await getPosts()) {
    for (const tag of new Set(post.data.tags)) {
      const group = groups.get(tag);
      if (group) group.push(post);
      else groups.set(tag, [post]);
    }
  }
  return [...groups].sort(
    ([a, left], [b, right]) => right.length - left.length || a.localeCompare(b, 'zh'),
  );
}
