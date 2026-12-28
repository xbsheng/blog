export function rehypeTableScroll() {
  function wrapTables(node) {
    if (!node.children) return;

    node.children = node.children.map((child) => {
      wrapTables(child);
      if (child.type !== 'element' || child.tagName !== 'table') return child;

      return {
        type: 'element',
        tagName: 'div',
        properties: { className: ['table-scroll'], tabIndex: 0 },
        children: [child],
      };
    });
  }

  return wrapTables;
}
