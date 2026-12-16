/**
 * Columns Rate Promo block: a pair of different promo panels in one row.
 * A cell with an image and text becomes a photo tile with the text over the image;
 * a cell without an image becomes a rate callout box (big rate heading, text, CTA);
 * a cell with only an image is a plain image column.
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
    row.classList.add('columns-rate-promo-row');
    [...row.children].forEach((cell) => {
      const pic = cell.querySelector('picture');
      if (!pic) {
        cell.classList.add('columns-rate-promo-callout');
        return;
      }
      if (cell.textContent.trim() === '') {
        cell.classList.add('columns-rate-promo-img-col');
        return;
      }
      cell.classList.add('columns-rate-promo-overlay');
      const para = pic.closest('p');
      const holder = para && !para.textContent.trim() ? para : pic;
      const media = document.createElement('div');
      media.className = 'columns-rate-promo-media';
      holder.replaceWith(media);
      media.append(pic);
      const text = document.createElement('div');
      text.className = 'columns-rate-promo-text';
      text.append(...[...cell.childNodes].filter((n) => n !== media));
      cell.append(media, text);
    });
  });
  optimizeImages(block);
}
