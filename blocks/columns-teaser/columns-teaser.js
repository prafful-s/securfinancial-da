/**
 * Columns Teaser block: a boxed teaser with an image beside a heading, text and link.
 * Each row is one teaser: [image] | [heading, text, link] (cell order does not matter).
 * Options: `image-right` shows the image right of the text (default: left).
 */

import { createOptimizedPicture } from '../../scripts/aem.js';

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [
      { media: '(min-width: 900px)', width: '1200' },
      { width: '750' },
    ]));
  });
}

export default function decorate(block) {
  [...block.children].forEach((row) => {
    row.classList.add('columns-teaser-row');
    [...row.children].forEach((cell) => {
      const pictureOnly = cell.querySelector('picture') && cell.textContent.trim() === '';
      cell.classList.add(pictureOnly ? 'columns-teaser-img-col' : 'columns-teaser-content');
    });
  });
  optimizeImages(block);
}
