/* eslint-disable */
/* global WebImporter */
/**
 * Parser: cards-account.
 * Source: /en/accounts section .product-card-container — one .product-card block
 * per account (h3 title, tagline, benefits list, Open Account CTA, hidden image slot).
 * Table: one row per card, one cell: [### title, tagline, list, **[CTA](href)**].
 */
export default function parse(element, { document }) {
  const cells = [];
  element.querySelectorAll('.product-card.block').forEach((card) => {
    const body = card.querySelector('.product-card-body');
    if (!body) return;
    const cell = [];

    const heading = body.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading) {
      const h = document.createElement('h3');
      h.textContent = heading.textContent.trim();
      cell.push(h);
    }

    const description = body.querySelector('.product-card-description');
    if (description) {
      [...description.children].forEach((child) => {
        if (!child.textContent.trim() && !child.querySelector('img, picture, a')) return;
        cell.push(child);
      });
    }

    body.querySelectorAll(':scope > p.button-container a, :scope > a.button').forEach((a) => {
      const p = document.createElement('p');
      const strong = document.createElement('strong');
      const link = document.createElement('a');
      link.href = a.getAttribute('href');
      link.textContent = a.textContent.trim();
      strong.append(link);
      p.append(strong);
      cell.push(p);
    });

    // Optional image cell (only when the source card shows a real image).
    const imageWrap = card.querySelector('.product-card-image:not(.product-card-image--hidden)');
    const picture = imageWrap ? (imageWrap.querySelector('picture') || imageWrap.querySelector('img')) : null;
    cells.push(picture ? [cell, picture] : [cell]);
  });

  // Keep the table even: pad single-cell rows when any card has an image.
  const width = Math.max(1, ...cells.map((r) => r.length));
  cells.forEach((r) => { while (r.length < width) r.push(''); });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-account', cells });
  element.replaceWith(block);
}
