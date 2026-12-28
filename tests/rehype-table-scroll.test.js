import assert from 'node:assert/strict';
import test from 'node:test';
import { rehypeTableScroll } from '../src/plugins/rehype-table-scroll.js';

function element(tagName, children = [], properties = {}) {
  return { type: 'element', tagName, children, properties };
}

test('wraps top-level and nested tables without changing their contents or attributes', () => {
  const heading = element('h2', [{ type: 'text', value: 'Results' }]);
  const header = element('th', [{ type: 'text', value: 'Accuracy' }], { align: 'right' });
  const table = element('table', [element('thead', [element('tr', [header])])]);
  const nestedTable = element('table', [], { id: 'details' });
  const quote = element('blockquote', [nestedTable]);
  const tree = { type: 'root', children: [heading, table, quote] };
  const originalTable = structuredClone(table);
  const originalNestedTable = structuredClone(nestedTable);

  rehypeTableScroll()(tree);

  const wrapper = (child) => element('div', [child], { className: ['table-scroll'], tabIndex: 0 });
  assert.deepEqual(tree.children, [heading, wrapper(originalTable), quote]);
  assert.deepEqual(quote.children, [wrapper(originalNestedTable)]);
  assert.equal(tree.children[1].children[0], table);
  assert.equal(quote.children[0].children[0], nestedTable);
});
