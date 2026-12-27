import { getPosts } from '../lib/posts';
import { postPath } from '../utils';

export async function GET() {
  const posts = await getPosts();
  return Response.json(posts.map(({ id, data }) => ({ title: data.title, url: postPath(id) })));
}
