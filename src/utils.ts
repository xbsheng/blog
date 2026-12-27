/** 格式化日期为 YYYY-MM-DD */
export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * 估算阅读时长：中文按字数 / 350 字每分钟，英文按词数 / 220 词每分钟。
 * 代码块与行内代码只按一半权重计入。
 */
export function readingTime(text: string): { minutes: number; words: number } {
  const withoutCode = text
    .replace(/```[\s\S]*?```/g, (m) => m.slice(Math.floor(m.length / 2)))
    .replace(/`[^`]*`/g, (m) => m.slice(Math.floor(m.length / 2)));
  const cjk = (withoutCode.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) ?? []).length;
  const latin = (
    withoutCode.replace(/[\u4e00-\u9fff\u3400-\u4dbf]/g, ' ').match(/[a-zA-Z][a-zA-Z0-9'-]*/g) ?? []
  ).length;
  const words = cjk + latin;
  const minutes = Math.max(1, Math.round(cjk / 350 + latin / 220));
  return { minutes, words };
}

export function postPath(id: string): string {
  return `/posts/${id}/`;
}
