// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import expressiveCode from 'astro-expressive-code';
import pagefind from 'astro-pagefind';
import sitemap from '@astrojs/sitemap';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';
import { unified } from '@astrojs/markdown-remark';
import { rehypeCallouts } from './src/plugins/remark-callouts.js';
import { rehypeImageCaptions } from './src/plugins/rehype-image-captions.js';
import { rehypeMermaid } from './src/plugins/rehype-mermaid.js';
import { rehypeTableScroll } from './src/plugins/rehype-table-scroll.js';

// https://astro.build/config
export default defineConfig({
  site: 'https://www.quarkcode.cn',
  output: 'static',
  adapter: vercel(),
  image: {
    // 对 src/ 内的 Markdown 图片生成响应式尺寸，并注入适配容器的基础样式。
    layout: 'constrained',
    responsiveStyles: true,
    // 正文约 632px，覆盖窄屏到 3x；constrained 另保留原宽供查看器放大。
    breakpoints: [384, 512, 640, 768, 1024, 1280, 1920],
  },
  integrations: [expressiveCode(), sitemap(), pagefind()],
  markdown: {
    processor: unified({
      gfm: true,
      remarkPlugins: [remarkMath],
      rehypePlugins: [
        rehypeCallouts,
        rehypeImageCaptions,
        [rehypeKatex, { throwOnError: false }],
        rehypeMermaid,
        rehypeTableScroll,
      ],
    }),
    shikiConfig: {
      wrap: true,
    },
  },
});
