/**
 * Hero Promo block: full-width promo banner with an optional background image,
 * a content column (heading, text, list, CTA) and a product / photo image.
 *
 * Rows:
 *   1. (optional) background image: a row with a single cell holding only an image
 *   2. [product image] | [heading, text, list, CTA]  (cell order does not matter)
 * Options: `image-left` places the product image left of the text (default: right).
 */

import { createOptimizedPicture } from '../../scripts/aem.js';

function optimizeImages(root, eager) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) {
      if (eager) img.loading = 'eager';
      return;
    }
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, eager, [
      { media: '(min-width: 900px)', width: '2000' },
      { width: '750' },
    ]));
  });
}

function isPictureOnly(cell) {
  return !!cell?.querySelector('picture') && cell.textContent.trim() === '';
}

export default function decorate(block) {
  const rows = [...block.children];
  const firstSection = block.closest('.section') === block.closest('main')?.querySelector('.section');

  let background = null;
  if (rows.length > 1 && rows[0].children.length === 1 && isPictureOnly(rows[0].children[0])) {
    [background] = rows.shift().children;
    background.className = 'hero-promo-background';
  }

  const inner = document.createElement('div');
  inner.className = 'hero-promo-inner';
  const content = document.createElement('div');
  content.className = 'hero-promo-content';
  let media = null;

  rows.forEach((row) => {
    [...row.children].forEach((cell) => {
      if (!media && isPictureOnly(cell)) {
        media = cell;
        media.className = 'hero-promo-media';
      } else {
        content.append(...cell.childNodes);
      }
    });
  });

  inner.append(content);
  if (media) inner.append(media);
  else block.classList.add('hero-promo-no-media');

  block.textContent = '';
  if (background) block.append(background);
  block.append(inner);
  optimizeImages(block, firstSection);
}
