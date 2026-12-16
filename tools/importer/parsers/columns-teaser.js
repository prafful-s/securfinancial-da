/* eslint-disable */
/* global WebImporter */
/**
 * Parser: columns-teaser.
 * Source: a .hero.image-right block (image + heading/text/CTA) inside a
 * .hero-container section. Table: one row, two cells: [image] | [heading, text, link].
 * Source .hero.image-right -> 'columns-teaser (image-right)'.
 * Hidden config rows (div style="display: none;") are dropped.
 */
function isHidden(el) {
  return /display\s*:\s*none/i.test(el.getAttribute('style') || '');
}

function isConfig(el) {
  return isHidden(el) || [...el.classList].some((c) => /-config$/.test(c));
}

function ctaParagraph(child, document) {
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
  return p;
}

/**
 * Source `cards` block with one card (li > .cards-card-image + .cards-card-body),
 * e.g. the "Savings Accounts" teaser on /en/loans/home-loan. Hidden div.cards-config
 * siblings are AEM config, not items. Image left (default) -> 'columns-teaser'.
 * Table: one row, two columns: [image] | [h2, text, link].
 */
function parseCardsTeaser(element, document, li) {
  li.querySelectorAll('*').forEach((el) => { if (el.isConnected && isConfig(el)) el.remove(); });
  const imgWrap = li.querySelector(':scope > .cards-card-image');
  const picture = imgWrap ? (imgWrap.querySelector('picture') || imgWrap.querySelector('img')) : null;
  const body = li.querySelector(':scope > .cards-card-body') || li;

  const content = [];
  [...body.children].forEach((child) => {
    if (isConfig(child)) return;
    if (/^H[1-6]$/.test(child.tagName)) {
      const h = document.createElement('h2');
      h.textContent = child.textContent.trim();
      content.push(h);
    } else if (child.matches('p.button-container, .cta-link, .cta-button') && child.querySelector('a')) {
      content.push(ctaParagraph(child, document));
    } else {
      content.push(child);
    }
  });

  const name = li.classList.contains('image-right') ? 'columns-teaser (image-right)' : 'columns-teaser';
  const block = WebImporter.Blocks.createBlock(document, { name, cells: [[picture || '', content]] });
  element.replaceWith(block);
}

export default function parse(element, { document }) {
  // New path: source `cards` block (no .hero). The .hero path below is unchanged.
  if (!element.matches('.hero') && !element.querySelector('.hero')) {
    const li = element.querySelector('.cards-wrapper .cards > ul > li, .cards.block > ul > li');
    if (li) {
      parseCardsTeaser(element, document, li);
      return;
    }
  }

  const hero =element.matches('.hero') ? element : (element.querySelector('.hero') || element);
  const rows = [...hero.children].filter((r) => r.tagName === 'DIV' && !isHidden(r));

  const imageRow = rows.find((r) => r.querySelector('picture, img'));
  const picture = imageRow ? (imageRow.querySelector('picture') || imageRow.querySelector('img')) : null;

  const contentRow = rows.find((r) => r !== imageRow && r.querySelector('h1, h2, h3, h4, h5, h6'));
  const content = [];
  if (contentRow) {
    const inner = contentRow.querySelector(':scope > div') || contentRow;
    [...inner.children].forEach((child) => {
      if (isHidden(child)) return;
      if (/^H[1-6]$/.test(child.tagName)) {
        const h = document.createElement(child.tagName.toLowerCase());
        h.textContent = child.textContent.trim();
        content.push(h);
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
        content.push(p);
        return;
      }
      content.push(child);
    });
  }

  const cells = [[picture || '', content]];
  const name = hero.classList.contains('image-right') ? 'columns-teaser (image-right)' : 'columns-teaser';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
