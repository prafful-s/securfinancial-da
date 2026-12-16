/**
 * Cards Account block: boxed account cards (title, tagline, benefits list, CTA).
 * Each row is one card. A card usually has one cell (heading, text, list, link);
 * an optional extra cell holding only an image becomes the card image.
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
  const ul = document.createElement('ul');
  ul.className = 'cards-account-list';
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-account-card';
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((cell) => {
      const pictureOnly = cell.querySelector('picture') && cell.textContent.trim() === '';
      cell.className = pictureOnly ? 'cards-account-card-image' : 'cards-account-card-body';
    });
    const image = li.querySelector('.cards-account-card-image');
    if (image) li.prepend(image);
    ul.append(li);
  });
  block.textContent = '';
  block.append(ul);
  optimizeImages(block);
}
