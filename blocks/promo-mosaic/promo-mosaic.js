/**
 * Promo Mosaic block: a fixed mosaic of promo tiles. The first tile is the tall
 * feature tile (image on top); the following tiles stack beside it with the image
 * beside the text. A tile can carry an email lead-capture form.
 *
 * Rows:
 *   - tile row: [image] | [heading, text, link]  (cell order sets the image side)
 *     or a single cell holding the image and the text
 *   - "Email capture" | <placeholder> | <button label> | <success message or link>
 *     adds an email form to the tile authored just above it
 */

import { createOptimizedPicture, toClassName } from '../../scripts/aem.js';

const DEFAULT_SUCCESS = 'Thank you! We will email your offer shortly.';

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}

function isPictureOnly(cell) {
  return !!cell.querySelector('picture') && cell.textContent.trim() === '';
}

/** Moves the first picture out of a mixed cell (and drops its now empty paragraph). */
function extractPicture(cell) {
  const pic = cell.querySelector('picture');
  if (!pic) return null;
  const parent = pic.parentElement;
  pic.remove();
  if (parent !== cell && parent.tagName === 'P' && !parent.textContent.trim() && !parent.children.length) {
    parent.remove();
  }
  return pic;
}

let captureCount = 0;

function buildCapture(cells) {
  captureCount += 1;
  const id = `promo-mosaic-email-${captureCount}`;
  const placeholder = cells[1]?.textContent.trim() || 'me@example.com';
  const buttonLabel = cells[2]?.textContent.trim() || 'Get offer';
  const link = cells[3]?.querySelector('a');
  const successText = (!link && cells[3]?.textContent.trim()) || DEFAULT_SUCCESS;

  const form = document.createElement('form');
  form.className = 'promo-mosaic-capture';
  form.noValidate = true;

  const input = document.createElement('input');
  input.type = 'email';
  input.id = id;
  input.setAttribute('aria-label', 'Email address');
  input.name = 'email';
  input.required = true;
  input.autocomplete = 'email';
  input.placeholder = placeholder;

  const button = document.createElement('button');
  button.type = 'submit';
  button.className = 'button';
  button.textContent = buttonLabel;

  const status = document.createElement('p');
  status.className = 'promo-mosaic-capture-status';
  status.setAttribute('role', 'status');

  form.append(input, button, status);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!input.checkValidity()) {
      input.reportValidity();
      return;
    }
    form.dispatchEvent(new CustomEvent('promo-mosaic:submit', {
      detail: { email: input.value },
      bubbles: true,
    }));
    if (link) {
      const target = new URL(link.href, window.location.href);
      target.searchParams.set('email', input.value);
      window.location.href = target.href;
      return;
    }
    status.textContent = successText;
    form.classList.add('submitted');
    input.value = '';
  });
  return form;
}

export default function decorate(block) {
  const tiles = [];
  [...block.children].forEach((row) => {
    const cells = [...row.children];
    if (!cells.length) return;

    if (toClassName(cells[0].textContent) === 'email-capture' && cells.length > 1) {
      const target = tiles[tiles.length - 1];
      if (target) target.querySelector('.promo-mosaic-body').append(buildCapture(cells));
      return;
    }

    const tile = document.createElement('div');
    tile.className = 'promo-mosaic-tile';
    let media = null;
    let body = null;
    let mediaFirst = true;
    cells.forEach((cell, i) => {
      if (!media && isPictureOnly(cell)) {
        media = cell;
        mediaFirst = !body;
      } else if (!body) {
        body = cell;
      } else {
        body.append(...cell.childNodes);
      }
      if (i === cells.length - 1 && !media && body) {
        const pic = extractPicture(body);
        if (pic) {
          media = document.createElement('div');
          media.append(pic);
          mediaFirst = true;
        }
      }
    });

    body = body || document.createElement('div');
    body.className = 'promo-mosaic-body';
    if (media) media.className = 'promo-mosaic-media';
    tile.append(...(mediaFirst ? [media, body] : [body, media]).filter(Boolean));
    tile.classList.add(media ? `promo-mosaic-media-${mediaFirst ? 'first' : 'last'}` : 'promo-mosaic-no-media');
    tiles.push(tile);
  });

  tiles.forEach((tile, i) => tile.classList.add(i === 0 ? 'promo-mosaic-feature' : 'promo-mosaic-side'));
  block.style.setProperty('--promo-mosaic-side-count', Math.max(tiles.length - 1, 1));
  block.textContent = '';
  block.append(...tiles);
  optimizeImages(block);
}
