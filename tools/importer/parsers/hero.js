/* eslint-disable */
/* global WebImporter */
/**
 * Parser: hero (library block blocks/hero).
 * Source: .hero.image-background-text-left (homepage, /en/accounts).
 * Table: row 1 = background image, row 2 = content (eyebrow h2, h1, text, CTA links).
 * Hidden config rows (div style="display: none;") are dropped.
 */
function isHidden(el) {
  return /display\s*:\s*none/i.test(el.getAttribute('style') || '');
}

export default function parse(element, { document }) {
  const block = element.matches('.hero') ? element : (element.querySelector('.hero') || element);
  const rows = [...block.children].filter((r) => r.tagName === 'DIV' && !isHidden(r));

  // Background image: first row holding a picture/img.
  const imageRow = rows.find((r) => r.querySelector('picture, img'));
  const image = imageRow ? (imageRow.querySelector('picture') || imageRow.querySelector('img')) : null;

  // Content: first visible row with a heading or text (not the image row).
  const contentRow = rows.find((r) => r !== imageRow && r.querySelector('h1, h2, h3, h4, h5, h6, p, a'));
  const content = [];
  if (contentRow) {
    const inner = contentRow.querySelector(':scope > div') || contentRow;
    [...inner.children].forEach((child) => {
      if (isHidden(child)) return;
      if (child.matches('p.button-container')) {
        const p = document.createElement('p');
        child.querySelectorAll('a').forEach((a, i) => {
          if (i) p.append(' ');
          const link = document.createElement('a');
          link.href = a.getAttribute('href');
          link.textContent = a.textContent.trim();
          if (a.getAttribute('title')) link.title = a.getAttribute('title');
          if (child.classList.contains('cta-link')) {
            p.append(link);
          } else {
            const strong = document.createElement('strong');
            strong.append(link);
            p.append(strong);
          }
        });
        content.push(p);
        return;
      }
      content.push(child);
    });
  }

  const cells = [];
  cells.push([image || '']);
  cells.push([content]);

  // Variants from the source hero's own settings: a min-height of 600px+ is `tall`,
  // and the source's `hero--text-overlay-off` class is `text-overlay-off`.
  const options = [];
  const minHeight = parseInt((block.getAttribute('style') || '').match(/min-height\s*:\s*(\d+)/i)?.[1] || '0', 10);
  if (minHeight >= 600) options.push('tall');
  if (block.classList.contains('hero--text-overlay-off')) options.push('text-overlay-off');
  const name = options.length ? `hero (${options.join(', ')})` : 'hero';

  const table = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(table);
}
