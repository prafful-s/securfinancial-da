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

  // Generic cards (e.g. /en/settings link cards): source `.cards` blocks render one <li> per card
  // (heading, text, CTA), no images. Follows the Cards (no images) convention: one row per card,
  // a single text cell [heading, description, CTA]. Used only when there are no product cards.
  if (!cells.length) {
    element.querySelectorAll('.cards li').forEach((li) => {
      const cell = [];
      [...li.querySelectorAll('h1, h2, h3, h4, h5, h6, p')].forEach((el) => {
        if (el.closest('[style*="display: none"], [class$="-config"]')) return;
        if (/^H\d$/.test(el.tagName)) {
          const h = document.createElement('h3');
          h.textContent = el.textContent.trim();
          cell.push(h);
          return;
        }
        const a = el.querySelector('a');
        if (a && el.textContent.trim() === a.textContent.trim()) {
          const p = document.createElement('p');
          const link = document.createElement('a');
          link.href = a.getAttribute('href');
          link.textContent = a.textContent.trim();
          if (el.classList.contains('cta-link')) {
            p.append(link);
          } else {
            const strong = document.createElement('strong');
            strong.append(link);
            p.append(strong);
          }
          cell.push(p);
          return;
        }
        if (el.textContent.trim()) cell.push(el);
      });
      if (cell.length) cells.push([cell]);
    });
  }

  // Keep the table even: pad single-cell rows when any card has an image.
  const width = Math.max(1, ...cells.map((r) => r.length));
  cells.forEach((r) => { while (r.length < width) r.push(''); });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-account', cells });
  element.replaceWith(block);
}
