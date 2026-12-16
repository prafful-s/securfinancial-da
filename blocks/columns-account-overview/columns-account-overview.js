/**
 * Columns Account Overview block: a dashboard strip with the account balance,
 * quick-action links and the card image with its card actions.
 * Each row is one strip; each cell is one column, classified by its content:
 *   - a cell holding only a picture: the card image
 *   - a cell holding a heading: the balance (label paragraph + heading amount)
 *   - a cell holding only links: an action list (one link per paragraph or a bullet list)
 *   - anything else: plain text
 * Authored link buttons are shown as text links in action cells.
 */

import { createOptimizedPicture } from '../../scripts/aem.js';

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [
      { media: '(min-width: 900px)', width: '600' },
      { width: '750' },
    ]));
  });
}

function textWithoutLinks(cell) {
  const clone = cell.cloneNode(true);
  clone.querySelectorAll('a').forEach((a) => a.remove());
  return clone.textContent.trim();
}

function classifyCell(cell) {
  if (cell.querySelector('picture') && cell.textContent.trim() === '') return 'image';
  if (cell.querySelector('h1, h2, h3, h4, h5, h6')) return 'balance';
  if (cell.querySelector('a') && textWithoutLinks(cell) === '') return 'actions';
  return 'text';
}

/** Turn decorated buttons back into plain text links inside an action cell. */
function plainLinks(cell) {
  cell.querySelectorAll('a').forEach((a) => {
    a.classList.remove('button', 'primary', 'secondary');
    a.classList.add('columns-account-overview-link');
    const container = a.closest('.button-container');
    if (container && cell.contains(container)) container.classList.remove('button-container');
  });
}

export default function decorate(block) {
  [...block.children].forEach((row) => {
    row.classList.add('columns-account-overview-row');
    const cells = [...row.children];
    row.style.setProperty('--columns-account-overview-cols', cells.length);
    cells.forEach((cell) => {
      const kind = classifyCell(cell);
      cell.classList.add(`columns-account-overview-${kind}`);
      if (kind === 'actions') plainLinks(cell);
    });
  });
  optimizeImages(block);
}
