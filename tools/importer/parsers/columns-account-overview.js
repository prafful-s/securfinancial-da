/* eslint-disable */
/* global WebImporter */
/**
 * Parser: columns-account-overview (custom block blocks/columns-account-overview).
 * Source: /en/dashboard `main > .section.columns-container.action-button-container:not(.section-has-bg)`:
 * two .columns-wrapper > .columns.block, each with one .columns-row of two .columns-item-vertical.
 * Table: one row, one cell per source column in document order:
 *   [label <p> + amount <h2>] | [action links] | [card image] | [card action links]
 * Links (p.button-container > a.button, and action-button blocks
 * .action-button .button-container > a > span.button-text) become plain <a>, one per <p>:
 * the block renders action cells as text links.
 * Hidden AEM config elements (display:none / *-config) are dropped.
 */
function isHidden(el) {
  return /display\s*:\s*none/i.test(el.getAttribute('style') || '')
    || [...el.classList].some((c) => /-config$/.test(c));
}

function plainLink(a, document) {
  const p = document.createElement('p');
  const link = document.createElement('a');
  link.href = a.getAttribute('href') || '#';
  const label = a.querySelector('.button-text') || a;
  link.textContent = label.textContent.trim();
  if (a.getAttribute('title')) link.title = a.getAttribute('title');
  p.append(link);
  return p;
}

function columnCell(col, document) {
  const content = [];
  [...col.children].forEach((child) => {
    if (isHidden(child)) return;
    if (/^H[1-6]$/.test(child.tagName)) {
      const h = document.createElement('h2');
      h.textContent = child.textContent.trim();
      content.push(h);
    } else if (child.tagName === 'PICTURE' || child.tagName === 'IMG') {
      content.push(child);
    } else if (child.matches('.action-button, .button-container')
      || (child.querySelector('a') && !child.textContent.replace(
        [...child.querySelectorAll('a')].map((a) => a.textContent).join(''), '',
      ).trim())) {
      child.querySelectorAll('a').forEach((a) => content.push(plainLink(a, document)));
    } else if (child.tagName === 'P') {
      const p = document.createElement('p');
      p.innerHTML = child.innerHTML;
      if (p.textContent.trim() || p.querySelector('img, picture')) content.push(p);
    } else if (child.textContent.trim() || child.querySelector('img, picture')) {
      content.push(child);
    }
  });
  return content;
}

export default function parse(element, { document }) {
  element.querySelectorAll('[style], [class*="-config"]').forEach((el) => { if (isHidden(el)) el.remove(); });

  const cols = [...element.querySelectorAll('.columns-row')]
    .flatMap((row) => [...row.children].filter((c) => !isHidden(c)));

  const row = cols.map((col) => columnCell(col, document)).filter((cell) => cell.length);
  const cells = [row.length ? row : [[...element.children].filter((c) => !isHidden(c))]];

  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-account-overview', cells });
  element.replaceWith(block);
}
