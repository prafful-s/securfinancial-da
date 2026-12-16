/**
 * Columns Product block: side-by-side product or key-fact columns.
 * Each row is a set of columns; a cell can hold an optional image, heading, text,
 * bullet list and CTA. A cell holding only an image becomes an image column beside
 * the text (single product row); an image inside a text cell stacks above the text.
 * Options: `dark` switches the block to its dark colour scheme hook.
 */

import { createOptimizedPicture } from '../../scripts/aem.js';

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}

export default function decorate(block) {
  const cols = block.firstElementChild ? block.firstElementChild.children.length : 0;
  block.classList.add(`columns-product-${cols}-cols`);

  [...block.children].forEach((row) => {
    row.classList.add('columns-product-row');
    [...row.children].forEach((cell) => {
      const pic = cell.querySelector('picture');
      if (pic && cell.textContent.trim() === '') {
        cell.classList.add('columns-product-img-col');
        return;
      }
      cell.classList.add('columns-product-item');
      if (pic) {
        const para = pic.closest('p');
        const holder = para && !para.textContent.trim() ? para : pic;
        const media = document.createElement('div');
        media.className = 'columns-product-media';
        holder.replaceWith(media);
        media.append(pic);
        cell.prepend(media);
      }
    });
  });
  optimizeImages(block);
}
