export interface SearchItem {
  title: string;
  url: string;
  hint?: string;
  excerpt?: string;
}

interface Pagefind {
  search(query: string): Promise<{
    results: {
      data(): Promise<{ url: string; meta: { title?: string }; content: string; excerpt: string }>;
    }[];
  }>;
}

let titles: Promise<SearchItem[]> | undefined;

async function matchingTitles(query: string) {
  // 只下载公开标题。分词边界可能割断中文短语，标题子串命中优先。
  titles ??= fetch('/search-titles.json')
    .then((response) => {
      if (!response.ok) throw new Error('标题加载失败');
      return response.json();
    })
    .catch((error) => {
      titles = undefined;
      throw error;
    });
  const term = query.toLowerCase();
  return (await titles).filter(({ title }) => title.toLowerCase().includes(term));
}

async function fullText(query: string, limit?: number): Promise<SearchItem[]> {
  const path = '/pagefind/pagefind.js';
  const pagefind: Pagefind = await import(/* @vite-ignore */ path);
  const { results } = await pagefind.search(query);
  // Pagefind 的前缀近似匹配会把 categoryId 匹配到 cat。单个英文标识符
  // 在已取回的正文中再核对一次，保留前缀搜索，也不改变多词和中文分词方式。
  const identifier = /^\w+$/.test(query) ? query.toLowerCase() : '';
  const items: SearchItem[] = [];
  const batchSize = limit ?? results.length;
  for (let start = 0; start < results.length; start += batchSize) {
    const batch = results.slice(start, start + batchSize);
    const data = await Promise.all(batch.map((result) => result.data()));
    for (const { url, meta, content, excerpt } of data) {
      if (identifier && !content.toLowerCase().includes(identifier)) continue;
      items.push({ title: meta.title ?? url, url, excerpt });
    }
    if (limit && items.length >= limit) break;
  }
  return items;
}

export async function search(query: string, limit?: number) {
  const [matches, results] = await Promise.allSettled([
    matchingTitles(query),
    fullText(query, limit),
  ]);
  if (matches.status === 'rejected' && results.status === 'rejected') {
    throw results.reason;
  }

  const items = new Map<string, SearchItem>();
  // Map 更新命中项的摘要时保留标题优先的顺序。
  for (const source of [matches, results]) {
    if (source.status === 'fulfilled') {
      for (const item of source.value) items.set(item.url, item);
    }
  }
  const notice = results.status === 'rejected' ? '全文索引暂不可用，仅搜索文章标题。' : '';
  const empty = items.size ? '' : `没有找到与「${query}」相关的内容。`;
  return { items: [...items.values()].slice(0, limit), notice: notice + empty };
}
