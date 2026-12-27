/** 日期型 frontmatter 解析为 UTC 零点，避免构建机时区改变日历日期。 */
export function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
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
