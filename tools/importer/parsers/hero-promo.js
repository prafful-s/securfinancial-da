/* eslint-disable */
/* global WebImporter */
/**
 * Parser: hero-promo (custom block blocks/hero-promo).
 * Source: main > .section.reverse-position.product-card-container (/en/credit-cards):
 * section background picture + one product card (image, h3, description, CTA).
 * Table:
 *   row 1 (optional) = background image alone
 *   row 2 = [product image] | [h2, text, list, CTA]
 * Option: source `reverse-position` puts the image right = block default;
 * without it the image is on the left -> `image-left`.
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

function backgroundImage(element, document) {
  const pic = element.querySelector(':scope > picture.section-bg, :scope > picture');
  if (pic) return pic;
  const bgImg = element.querySelector(':scope > img');
  if (bgImg) return bgImg;
  const style = element.getAttribute('style') || '';
  const m = style.match(/background-image\s*:\s*url\(\s*['"]?([^'")]+)['"]?\s*\)/i);
  const src = (m && m[1]) || element.getAttribute('data-image');
  if (!src) return null;
  const img = document.createElement('img');
  img.src = src;
  img.alt = '';
  return img;
}

/**
 * Banner built from a source `cards` block inside a .section-has-bg section
 * (e.g. /en/loans/home-loan app-download banner): li > .cards-card-image + .cards-card-body.
 * The div.cards-config siblings are hidden AEM config (dropped above), not repeating items.
 * Badge images wrapped in links are kept as <a><img></a>.
 */
function parseCardsBanner(element, document, cardLi) {
  const bg = backgroundImage(element, document);
  const imgWrap = cardLi.querySelector(':scope > .cards-card-image');
  const photo = imgWrap ? (imgWrap.querySelector('picture') || imgWrap.querySelector('img')) : null;
  const body = cardLi.querySelector(':scope > .cards-card-body') || cardLi;

  const content = [];
  [...body.children].forEach((child) => {
    if (isHidden(child)) return;
    if (/^H[1-6]$/.test(child.tagName)) {
      const h = document.createElement('h2');
      h.textContent = child.textContent.trim();
      content.push(h);
    } else if (child.matches('.button-container, .cta-button, .cta-link')
      && !child.querySelector('img, picture')) {
      content.push(buildCta(child, document));
    } else {
      content.push(child);
    }
  });

  const cells = [];
  if (bg) cells.push([bg]);
  if (photo) cells.push([photo, content]);
  else cells.push([content]);

  const imageRight = element.classList.contains('reverse-position') || cardLi.classList.contains('image-right');
  const name = imageRight ? 'hero-promo' : 'hero-promo (image-left)';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}

export default function parse(element, { document }) {
  element.querySelectorAll('[style]').forEach((el) => { if (isHidden(el)) el.remove(); });
  element.querySelectorAll('[class*="-config"]').forEach((el) => { if (isHidden(el)) el.remove(); });

  // New path: section with a plain `cards` block (no product-card). The product-card
  // path below is unchanged.
  if (!element.querySelector('.product-card')) {
    const cardLi = element.querySelector('.cards-wrapper .cards > ul > li, .cards.block > ul > li');
    if (cardLi) {
      parseCardsBanner(element, document, cardLi);
      return;
    }
  }

  const bg = backgroundImage(element, document);
  const card = element.querySelector('.product-card-wrapper li, .product-card li') || element;

  const imgWrap = card.querySelector('.product-card-image');
  const productImg = imgWrap ? (imgWrap.querySelector('picture') || imgWrap.querySelector('img')) : null;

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

  const cells = [];
  if (bg) cells.push([bg]);
  if (productImg) cells.push([productImg, content]);
  else cells.push([content]);

  const name = element.classList.contains('reverse-position') ? 'hero-promo' : 'hero-promo (image-left)';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
