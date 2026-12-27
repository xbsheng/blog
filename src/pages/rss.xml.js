import rss from '@astrojs/rss';
import { SITE } from '../config';
import { getPosts } from '../lib/posts';
import { postPath } from '../utils';

export async function GET(context) {
  const posts = await getPosts();
  return rss({
    title: SITE.title,
    description: SITE.description,
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      categories: post.data.tags,
      link: postPath(post.id),
    })),
    customData: '<language>zh-CN</language>',
  });
}
