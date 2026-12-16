/* eslint-disable */
/* global WebImporter */
/**
 * Parser: promo-mosaic.
 * Source: homepage section .get-offer-container — a sequence of .cards blocks
 * (one li tile each) with a .get-offer email form block after the feature tile.
 * Table (4 columns, see blocks/promo-mosaic/README.md):
 *   tile row: [image] | [heading, text, link]  (image last for image-right tiles)
 *   Email capture | <placeholder> | <button label> | <success message>
 * Hidden .cards-config rows are dropped.
 */
const COLS = 4;
const DEFAULT_SUCCESS = 'Thank you! We will email your offer shortly.';

function isHidden(el) {
  return /display\s*:\s*none/i.test(el.getAttribute('style') || '');
}

function pad(row) {
  while (row.length < COLS) row.push('');
  return row;
}

function buildBody(body, document) {
  const out = [];
  if (!body) return out;
  [...body.children].forEach((child) => {
    if (isHidden(child)) return;
    if (/^H[1-6]$/.test(child.tagName)) {
      // Tile titles are h2 in the block (avoid a second page h1).
      const level = child.tagName === 'H1' ? 'h2' : child.tagName.toLowerCase();
      const h = document.createElement(level);
      h.textContent = child.textContent.trim();
      out.push(h);
      return;
    }
    if (child.matches('p.button-container')) {
      const p = document.createElement('p');
      child.querySelectorAll('a').forEach((a, i) => {
        if (i) p.append(' ');
        const link = document.createElement('a');
        link.href = a.getAttribute('href');
        link.textContent = a.textContent.trim();
        if (child.classList.contains('cta-button')) {
          const strong = document.createElement('strong');
          strong.append(link);
          p.append(strong);
        } else {
          p.append(link);
        }
      });
      out.push(p);
      return;
    }
    out.push(child);
  });
  return out;
}

export default function parse(element, { document }) {
  const cells = [];

  // Document order: cards blocks and get-offer blocks.
  const parts = [...element.querySelectorAll('.cards.block > ul > li, .get-offer.block')];
  parts.forEach((part) => {
    if (part.matches('.get-offer.block')) {
      const input = part.querySelector('input');
      const button = part.querySelector('button, .get-offer-button');
      cells.push(pad([
        'Email capture',
        (input && input.getAttribute('placeholder')) || '',
        (button && button.textContent.trim()) || 'Get offer',
        DEFAULT_SUCCESS,
      ]));
      return;
    }
    const imageWrap = part.querySelector(':scope > .cards-card-image');
    const picture = imageWrap ? (imageWrap.querySelector('picture') || imageWrap.querySelector('img')) : null;
    const body = buildBody(part.querySelector(':scope > .cards-card-body'), document);
    const imageRight = part.classList.contains('image-right');
    let row;
    if (!picture) row = [body];
    else row = imageRight ? [body, picture] : [picture, body];
    cells.push(pad(row));
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'promo-mosaic', cells });
  element.replaceWith(block);
}
