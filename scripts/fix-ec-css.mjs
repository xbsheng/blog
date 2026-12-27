/**
 * 修复 astro-expressive-code 0.44 与 Astro 7 之间的 CSS 哈希错位：
 * 页面渲染阶段固化的样式链接哈希可能落后于最终产物文件名，
 * 导致 HTML 引用一个不存在的 ec.*.css（代码块样式全部丢失）。
 * 本脚本在构建后检查所有 HTML 引用，把不存在的 EC CSS 引用重写为实际产物。
 */
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

let fixed = 0;
const outputDirs = [join(process.cwd(), 'dist'), join(process.cwd(), '.vercel/output/static')];

for (const outputDir of outputDirs) {
  const astroDir = join(outputDir, '_astro');
  if (!existsSync(astroDir)) continue;

  const cssFiles = readdirSync(astroDir).filter((f) => /^ec\.[a-z0-9]+\.css$/.test(f));

  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(p);
      } else if (entry.name.endsWith('.html')) {
        const src = readFileSync(p, 'utf8');
        // 只修复样式链接，保留正文和代码示例中的文件名。
        const next = src.replace(
          /(<link\b(?=[^>]*\srel=["']stylesheet["'])[^>]*\shref=["']\/_astro\/)(ec\.[a-z0-9]+\.css)(?=["'])/g,
          (link, prefix, name) => {
            if (cssFiles.includes(name)) return link;
            if (cssFiles.length !== 1) {
              throw new Error(`${p} 缺少 ${name}，找到 ${cssFiles.length} 个 EC 样式候选`);
            }
            fixed++;
            return prefix + cssFiles[0];
          },
        );
        if (next !== src) writeFileSync(p, next);
      }
    }
  };
  walk(outputDir);
}

console.log(
  fixed > 0
    ? `[fix-ec-css] 修正了 ${fixed} 处 EC CSS 引用`
    : '[fix-ec-css] EC CSS 引用一致，无需修正',
);
