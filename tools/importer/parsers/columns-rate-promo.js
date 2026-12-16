/* eslint-disable */
/* global WebImporter */
/**
 * Parser: columns-rate-promo.
 * Source: homepage section .wemadeit-section — two .cards blocks side by side:
 * a photo tile (image + heading/text over it) and a black rate callout box.
 * Table: one row, two cells:
 *   [image, ## heading, text] | [## rate, text, **[CTA](href)**]
 * Hidden .cards-config rows are dropped.
 */
function isHidden(el) {
  return /display\s*:\s*none/i.test(el.getAttribute('style') || '');
}

function buildBody(body, document) {
  const out = [];
  if (!body) return out;
  [...body.children].forEach((child) => {
    if (isHidden(child)) return;
    if (/^H[1-6]$/.test(child.tagName)) {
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
        if (child.classList.contains('cta-link')) {
          p.append(link);
        } else {
          const strong = document.createElement('strong');
          strong.append(link);
          p.append(strong);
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
  const row = [];
  element.querySelectorAll('.cards.block > ul > li').forEach((li) => {
    const cell = [];
    const imageWrap = li.querySelector(':scope > .cards-card-image');
    const picture = imageWrap ? (imageWrap.querySelector('picture') || imageWrap.querySelector('img')) : null;
    if (picture) cell.push(picture);
    cell.push(...buildBody(li.querySelector(':scope > .cards-card-body'), document));
    row.push(cell);
  });
  while (row.length < 2) row.push('');

  const cells = [row];
  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-rate-promo', cells });
  element.replaceWith(block);
}
