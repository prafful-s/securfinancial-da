/* eslint-disable */
/* global WebImporter */
/**
 * Parser: columns-product (custom block blocks/columns-product).
 * Shapes (detected from the source DOM):
 *   1. product grid: .product-card-container with 2+ product cards
 *      -> one row, each cell = image (above), h2, text, list, CTA
 *   2. single product row: .product-card-container with one side-by-side card
 *      -> `columns-product (dark)`, one row = [image only] | [h2, text, list, CTA]
 *   3. key facts strip: .columns-container .columns-row items
 *      -> one row per .columns-row, each cell = <p><strong>label</strong></p><p>value</p>
 * Hidden AEM config elements (display:none / *-config) are dropped.
 */
function isHidden(el) {
  return /display\s*:\s*none/i.test(el.getAttribute('style') || '')
    || [...el.classList].some((c) => /-config$/.test(c));
}

function buildCta(container, document) {
  const p = document.createElement('p');
  const isTextLink = container.classList.contains('cta-link');
  container.querySelectorAll('a').forEach((a, i) => {
    if (i) p.append(' ');
    const link = document.createElement('a');
    link.href = a.getAttribute('href');
    link.textContent = a.textContent.trim();
    if (a.getAttribute('title')) link.title = a.getAttribute('title');
    if (isTextLink || !(a.classList.contains('button') || container.classList.contains('cta-button'))) {
      p.append(link);
    } else {
      const strong = document.createElement('strong');
      strong.append(link);
      p.append(strong);
    }
  });
  return p;
}

function cardParts(card, document) {
  const imgWrap = card.querySelector('.product-card-image');
  const image = imgWrap ? (imgWrap.querySelector('picture') || imgWrap.querySelector('img')) : null;
  const body = card.querySelector('.product-card-body') || card;
  const content = [];
  [...body.children].forEach((child) => {
    if (isHidden(child)) return;
    if (/^H[1-6]$/.test(child.tagName)) {
      const h = document.createElement('h2');
      h.innerHTML = child.innerHTML;
      content.push(h);
    } else if (child.matches('.product-card-description')) {
      [...child.children].forEach((c) => { if (!isHidden(c)) content.push(c); });
    } else if (child.matches('.button-container, .cta-button, .cta-link')) {
      content.push(buildCta(child, document));
    } else {
      content.push(child);
    }
  });
  return { image, content };
}

/**
 * Image strip items: visible direct children of the section that hold an image and no text
 * (e.g. /en/dashboard `.section-horizontal-widths` with two 50% picture columns).
 * Returns [] unless every visible child qualifies, so other shapes never match.
 */
function imageItems(element) {
  const items = [...element.children].filter((c) => !isHidden(c) && c.tagName !== 'PICTURE');
  if (items.length < 2) return [];
  const ok = items.every((c) => c.querySelector('picture, img') && !c.textContent.trim());
  return ok ? items : [];
}

function imageCell(item, document) {
  return [...item.querySelectorAll('picture, img')]
    .filter((img) => !(img.tagName === 'IMG' && img.closest('picture')))
    .map((img) => {
      const a = img.closest('a');
      if (!a || !item.contains(a)) return img;
      const link = document.createElement('a');
      link.href = a.getAttribute('href');
      if (a.getAttribute('title')) link.title = a.getAttribute('title');
      link.append(img);
      return link;
    });
}

export default function parse(element, { document }) {
  element.querySelectorAll('[style], [class*="-config"]').forEach((el) => { if (isHidden(el)) el.remove(); });

  const cells = [];
  let name = 'columns-product';

  const factRows = [...element.querySelectorAll('.columns-row')];
  const cards = [...element.querySelectorAll('.product-card-wrapper')]
    .map((w) => w.querySelector('li') || w);

  if (factRows.length) {
    // Shape 3: key facts strip
    const rows = factRows.map((row) => [...row.children].filter((c) => !isHidden(c)).map((col) => {
      const parts = [];
      [...col.children].forEach((child) => {
        if (isHidden(child)) return;
        if (child.tagName === 'P') {
          const p = document.createElement('p');
          p.innerHTML = child.innerHTML;
          parts.push(p);
        } else {
          parts.push(child);
        }
      });
      return parts;
    }));
    const width = Math.max(...rows.map((r) => r.length));
    rows.forEach((r) => {
      while (r.length < width) r.push('');
      cells.push(r);
    });
  } else if (cards.length === 1
    && (element.querySelector('.product-card-layout-side-by-side') || !element.classList.contains('section-horizontal-widths'))) {
    // Shape 2: single product row, image column beside content
    const { image, content } = cardParts(cards[0], document);
    cells.push(image ? [image, content] : [content]);
    name = 'columns-product (dark)';
  } else if (cards.length) {
    // Shape 1: product grid, image stacked above text inside each cell
    cells.push(cards.map((card) => {
      const { image, content } = cardParts(card, document);
      return image ? [image, ...content] : content;
    }));
  } else if (imageItems(element).length) {
    // Shape 4: image strip (/en/dashboard .section-horizontal-widths): one row, each cell = image only
    cells.push(imageItems(element).map((item) => imageCell(item, document)));
  } else {
    // Fallback: keep visible content in a single cell
    cells.push([[...element.children].filter((c) => !isHidden(c))]);
  }

  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
