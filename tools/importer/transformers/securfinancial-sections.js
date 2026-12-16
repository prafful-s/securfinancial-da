/* eslint-disable */
/* global WebImporter */
// Site: securfinancial (da)

/**
 * Section transformer for securfinancial.adobedemosystem.com.
 * Uses payload.template.sections ({ id, selector: string[], style }).
 * Effective style = template section.style tokens + per-page spacing tokens read
 *   from the source section (data-sec-spacing / data-sec-spacing-bottom).
 * beforeTransform: inserts <hr> before every non-first section found
 *   (and a temporary marker <hr> before a styled first section); styled markers
 *   carry the effective style as an attribute.
 * afterTransform: adds Section Metadata for every marker <hr> (styled sections).
 */

const MARKER = 'data-excat-section-id';
const STYLE_ATTR = 'data-excat-section-style';
const FIRST_ATTR = 'data-excat-first-section';

// Whitelist: only these source spacing values map to section styles.
const TOP_SPACING = {
  'section-huge': 'spacing-huge',
  'section-xhuge': 'spacing-xhuge',
};
const BOTTOM_SPACING = {
  'section-small': 'spacing-bottom-small',
};
// Emitted only when source sections actually touch (see effectiveStyle).
const BOTTOM_NONE = 'spacing-bottom-none';

function findSectionElement(document, section) {
  const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
  for (const sel of selectors) {
    if (!sel) continue;
    try {
      const el = document.querySelector(sel);
      if (el) return el;
    } catch (e) { /* invalid selector, try next */ }
  }
  return null;
}

function splitTokens(style) {
  return (style || '').split(',').map((t) => t.trim()).filter(Boolean);
}

function findSpacingSource(el) {
  if (el.hasAttribute('data-sec-spacing') || el.hasAttribute('data-sec-spacing-bottom')) return el;
  const closest = el.closest && el.closest('[data-sec-spacing], [data-sec-spacing-bottom]');
  return closest || el;
}

function hasContent(el) {
  if ((el.textContent || '').trim()) return true;
  return !!el.querySelector('img, picture, video, iframe, svg');
}

function effectiveStyle(section, el) {
  // An empty section (e.g. a header spacer) never gets a style marker or metadata.
  if (!hasContent(el)) return '';
  const tokens = splitTokens(section.style);
  const src = findSpacingSource(el);
  // The source's first section top spacing only clears its fixed header (ours is in-flow).
  const isFirstSourceSection = src.parentElement
    && [...src.parentElement.children].find((c) => c.classList && c.classList.contains('section')) === src;
  const top = isFirstSourceSection ? undefined : TOP_SPACING[(src.getAttribute('data-sec-spacing') || '').trim()];
  const bottomAttr = (src.getAttribute('data-sec-spacing-bottom') || '').trim();
  let bottom = BOTTOM_SPACING[bottomAttr];
  // Source sections only touch when this one has no bottom margin AND the next
  // source section adds no top spacing of its own (absent or section-none).
  if (!bottom && bottomAttr === 'section-none') {
    let next = src.nextElementSibling;
    while (next && !(next.classList && next.classList.contains('section'))) next = next.nextElementSibling;
    if (next) {
      const nextTop = (next.getAttribute('data-sec-spacing') || '').trim();
      if (!next.hasAttribute('data-sec-spacing') || nextTop === 'section-none') bottom = BOTTOM_NONE;
    }
  }
  [top, bottom].forEach((t) => { if (t) tokens.push(t); });
  return [...new Set(tokens)].join(', ');
}

export default function transform(hookName, element, payload) {
  const document = (payload && payload.document) || element.ownerDocument || element;
  const sections = (payload && payload.template && payload.template.sections) || [];
  if (!sections.length) return;

  if (hookName === 'beforeTransform') {
    const found = sections
      .map((section) => ({ section, el: findSectionElement(document, section) }))
      .filter((s) => s.el);
    for (let i = found.length - 1; i >= 0; i -= 1) {
      const { section, el } = found[i];
      const style = effectiveStyle(section, el);
      if (i === 0 && !style) continue;
      const hr = document.createElement('hr');
      if (style) {
        hr.setAttribute(MARKER, section.id);
        hr.setAttribute(STYLE_ATTR, style);
      }
      if (i === 0) hr.setAttribute(FIRST_ATTR, 'true');
      el.parentNode.insertBefore(hr, el);
    }
  }

  if (hookName === 'afterTransform') {
    const markers = [...document.querySelectorAll(`hr[${MARKER}]`)];
    for (let i = markers.length - 1; i >= 0; i -= 1) {
      const marker = markers[i];
      const style = marker.getAttribute(STYLE_ATTR);
      if (style) {
        const meta = WebImporter.Blocks.createBlock(document, {
          name: 'Section Metadata',
          cells: { style },
        });
        // Place metadata at end of this section: just before the next <hr>.
        let anchor = marker.nextElementSibling;
        let insertAfter = null;
        while (anchor && anchor.tagName !== 'HR') {
          insertAfter = anchor;
          anchor = anchor.nextElementSibling;
        }
        // No content between this marker and the next <hr>: emit no metadata.
        if (insertAfter) insertAfter.after(meta);
      }
      if (marker.hasAttribute(FIRST_ATTR)) marker.remove();
      else {
        marker.removeAttribute(MARKER);
        marker.removeAttribute(STYLE_ATTR);
      }
    }
  }
}
