import type { SearchItem } from './search';

export function bindSearch(
  input: HTMLInputElement,
  body: HTMLElement,
  shortcuts: SearchItem[] = [],
) {
  let timer = 0;
  let revision = 0;
  let composing = false;
  let pending = false;
  let submit = false;
  let links: HTMLAnchorElement[] = [];
  let active = -1;

  function select(index: number, scroll = false) {
    links[active]?.classList.remove('active');
    active = index;
    links[active]?.classList.add('active');
    if (scroll) links[active]?.scrollIntoView({ block: 'nearest' });
  }

  function element<K extends keyof HTMLElementTagNameMap>(tag: K, name: string, text = '') {
    const el = document.createElement(tag);
    el.className = name;
    el.textContent = text;
    return el;
  }

  function render(items: SearchItem[], message = '') {
    body.replaceChildren();
    if (message) body.append(element('p', 'palette-empty', message));
    const list = element('ul', 'palette-list');
    links = items.map(({ title, url, hint, excerpt }, index) => {
      const row = document.createElement('li');
      const link = document.createElement('a');
      link.href = url;
      link.dataset.paletteItem = '';
      link.append(element('span', 'palette-item-title', title));
      if (hint) link.append(element('span', 'palette-item-hint', hint));
      if (excerpt) {
        const detail = element('span', 'palette-item-excerpt');
        detail.innerHTML = excerpt; // Pagefind 返回带 <mark> 的摘要
        link.append(detail);
      }
      link.addEventListener('mousemove', () => select(index));
      link.addEventListener('focus', () => select(index));
      row.append(link);
      list.append(row);
      return link;
    });
    if (links.length) body.append(list);
    select(links.length ? 0 : -1);
    body.scrollTop = 0;
  }

  function reset() {
    composing = false;
    input.value = '';
    update();
  }

  function update() {
    clearTimeout(timer);
    const current = ++revision;
    const query = input.value.trim();
    submit = false;
    pending = !!query && !composing;
    if (!pending) {
      render(composing ? [] : shortcuts);
      return;
    }
    // 输入即撤下旧链接，异步返回时再次验证，包含清空、关闭和重复输入同一词。
    render([], '搜索中…');
    timer = window.setTimeout(async () => {
      try {
        const module = await import('./search');
        const { items, notice } = await module.search(query, shortcuts.length ? 8 : undefined);
        if (current !== revision) return;
        pending = false;
        render(items, notice);
        if (submit && document.activeElement === input) links[active]?.click();
      } catch {
        if (current !== revision) return;
        pending = false;
        render([], '搜索暂时不可用，请稍后重试。');
      }
    }, 140);
  }

  input.addEventListener('compositionstart', () => {
    composing = true;
    update();
  });
  input.addEventListener('compositionend', () => {
    composing = false;
    update();
  });
  input.addEventListener('input', update);
  input.addEventListener('blur', () => {
    submit = false;
  });
  input.addEventListener('keydown', (event) => {
    if (composing || event.isComposing) {
      event.stopPropagation();
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      if (pending) submit = true;
      else links[active]?.click();
    } else if (links.length && ['ArrowUp', 'ArrowDown'].includes(event.key)) {
      event.preventDefault();
      select((active + (event.key === 'ArrowUp' ? -1 : 1) + links.length) % links.length, true);
    }
  });
  return reset;
}
