/* eslint-disable */
/* global WebImporter */
// Site: securfinancial (da)

/**
 * Cleanup transformer for securfinancial.adobedemosystem.com (all templates).
 *
 * beforeTransform: ONLY replays catalog cleanup captured with chrome in place:
 *   1. payload.template.pageCleanup[pageUrl] selectors, in order; each selector
 *      removes its element only when it matches exactly one element.
 *   2. Site-wide catalog cleanup rules (catalog-template.json cleanup.rules[]),
 *      applied outside <main>, skipped on pages the rule lists as excluded.
 * afterTransform: removes site chrome and leftover non-authorable markup.
 */

// Mirrors migration-work/catalog-template.json -> cleanup.rules[].
// Each rule: { selector, type?, pages?: string[] (excluded pages) }.
const CATALOG_CLEANUP_RULES = [];

function normalizeUrl(u) {
  if (!u) return '';
  try {
    const url = new URL(u);
    let path = url.pathname.replace(/\.html?$/, '').replace(/\/index$/, '');
    if (path.length > 1) path = path.replace(/\/+$/, '');
    return `${url.origin}${path || '/'}`;
  } catch (e) {
    return String(u).split(/[?#]/)[0].replace(/\/+$/, '');
  }
}

function getPageUrl(document, payload) {
  const candidates = [
    payload && payload.params && payload.params.originalURL,
    payload && payload.url,
    payload && payload.originalURL,
  ];
  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) candidates.push(canonical.getAttribute('href'));
  try {
    if (document.location && /^https?:/.test(document.location.href)) {
      candidates.push(document.location.href);
    }
  } catch (e) { /* ignore */ }
  return candidates.filter(Boolean).map(normalizeUrl);
}

function safeQueryAll(root, selector) {
  try {
    return [...root.querySelectorAll(selector)];
  } catch (e) {
    return [];
  }
}

function findPageEntry(map, pageUrls) {
  if (!map || typeof map !== 'object') return null;
  const keys = Object.keys(map);
  const key = keys.find((k) => pageUrls.includes(normalizeUrl(k)));
  return key ? { key, value: map[key] } : null;
}

function replayPageCleanup(document, template, pageUrls) {
  const entry = findPageEntry(template && template.pageCleanup, pageUrls);
  if (!entry || !Array.isArray(entry.value)) return;
  entry.value.forEach((item) => {
    const selector = typeof item === 'string' ? item : item && item.selector;
    if (!selector) return;
    const matches = safeQueryAll(document, selector);
    if (matches.length === 1) matches[0].remove();
  });
}

function applyCatalogRules(document, pageUrls) {
  const main = document.querySelector('main');
  CATALOG_CLEANUP_RULES.forEach((rule) => {
    const selector = typeof rule === 'string' ? rule : rule && rule.selector;
    if (!selector) return;
    const excluded = (rule.pages || rule.excludePages || rule.exceptPages || [])
      .map(normalizeUrl);
    if (excluded.some((p) => pageUrls.includes(p))) return;
    safeQueryAll(document, selector).forEach((el) => {
      if (main && (main === el || main.contains(el) || el.contains(main))) return;
      el.remove();
    });
  });
}

function isInsideBlockTable(el) {
  return !!el.closest('table');
}

export default function transform(hookName, element, payload) {
  const document = (payload && payload.document) || element.ownerDocument || element;
  const template = (payload && payload.template) || {};

  if (hookName === 'beforeTransform') {
    const pageUrls = getPageUrl(document, payload);
    replayPageCleanup(document, template, pageUrls);
    applyCatalogRules(document, pageUrls);
  }

  if (hookName === 'afterTransform') {
    // Site chrome and non-authorable widgets.
    WebImporter.DOMUtils.remove(element, [
      'header',
      '.header-wrapper',
      'footer',
      '.footer-wrapper',
      'nav',
      '#nav',
      '.breadcrumb',
      '.breadcrumbs',
      '#profile-viewer-container',
      '#consentModal',
      '.modal',
      '.modal-backdrop',
      '.search-overlay',
      'script',
      'style',
      'noscript',
      'iframe',
      'link',
    ]);

    // Leftover hidden AEM config wrappers in default content (blocks are
    // tables by now and were handled by their parsers).
    safeQueryAll(element, '[style*="display: none"], [style*="display:none"]')
      .forEach((el) => {
        if (isInsideBlockTable(el)) return;
        el.remove();
      });

    // Empty config wrapper divs left behind.
    safeQueryAll(element, '.cards-config, [class$="-config"]').forEach((el) => {
      if (isInsideBlockTable(el)) return;
      if (!el.textContent.trim() && !el.querySelector('img, picture, a')) el.remove();
    });

    // Tracking / editor attributes.
    safeQueryAll(element, '*').forEach((el) => {
      [...el.attributes].forEach((attr) => {
        if (/^data-(aue|analytics|track|cmp)/.test(attr.name) || attr.name === 'onclick') {
          el.removeAttribute(attr.name);
        }
      });
    });

    // Source action buttons in default content (button-container default-button / cta-button)
    // stay buttons: EDS makes a lone bold link a primary button.
    safeQueryAll(element, '.button-container.default-button a.button, .button-container.cta-button a.button')
      .forEach((a) => {
        if (a.closest('table') || a.closest('strong')) return;
        const strong = document.createElement('strong');
        a.replaceWith(strong);
        strong.append(a);
      });

    // Same-site absolute links become site-relative (keeps query and hash).
    safeQueryAll(element, 'a[href]').forEach((a) => {
      const href = a.getAttribute('href');
      try {
        const u = new URL(href);
        if (SITE_HOSTS.includes(u.hostname)) {
          a.setAttribute('href', `${u.pathname}${u.search}${u.hash}` || '/');
        }
      } catch (e) {
        // relative or invalid href: leave as is
      }
    });
  }
}

const SITE_HOSTS = ['securfinancial.adobedemosystem.com'];
