/* eslint-disable */
/* global WebImporter */

import heroParser from './parsers/hero.js';
import heroPromoParser from './parsers/hero-promo.js';
import columnsProductParser from './parsers/columns-product.js';
import securfinancialCleanupTransformer from './transformers/securfinancial-cleanup.js';
import securfinancialSectionsTransformer from './transformers/securfinancial-sections.js';

const PAGE_TEMPLATE = {
  "name": "product-detail",
  "urls": [
    "https://securfinancial.adobedemosystem.com/en/credit-cards",
    "https://securfinancial.adobedemosystem.com/en/credit-cards/credit-card-basic",
    "https://securfinancial.adobedemosystem.com/en/credit-cards/credit-card-gold",
    "https://securfinancial.adobedemosystem.com/en/credit-cards/credit-card-premium",
    "https://securfinancial.adobedemosystem.com/en/how-to-consolidate-bank-accounts"
  ],
  "description": "Product or article page: background-image hero with stacked headings, then image-and-text product rows and/or a two-up product grid",
  "blocks": [
    {
      "name": "hero",
      "instances": [
        "main .section.hero-container .hero.image-background-text-left"
      ]
    },
    {
      "name": "hero-promo",
      "instances": [
        "main > .section.reverse-position.product-card-container"
      ],
      "pageInstances": {
        "https://securfinancial.adobedemosystem.com/en/credit-cards": [
          "body > main > div.section.custom-text-class.reverse-position.section-has-bg.product-card-container"
        ]
      }
    },
    {
      "name": "columns-product",
      "instances": [
        "main > .section.product-card-container:not(.section-horizontal-widths):not(.reverse-position)",
        "main > .section.section-horizontal-widths.product-card-container",
        "main > .section.bg-light.columns-container:has(.columns-4-cols)"
      ],
      "pageInstances": {
        "https://securfinancial.adobedemosystem.com/en/credit-cards": [
          "body > main > div.section.section-horizontal-widths.product-card-container"
        ],
        "https://securfinancial.adobedemosystem.com/en/credit-cards/credit-card-basic": [
          "body > main > div.section.product-card-container",
          "body > main > div:nth-child(4)"
        ],
        "https://securfinancial.adobedemosystem.com/en/credit-cards/credit-card-gold": [
          "body > main > div.section.product-card-container",
          "body > main > div:nth-child(4)"
        ],
        "https://securfinancial.adobedemosystem.com/en/credit-cards/credit-card-premium": [
          "body > main > div.section.product-card-container",
          "body > main > div:nth-child(4)"
        ]
      }
    }
  ],
  "sections": [
    {
      "id": "hero",
      "name": "hero",
      "selector": [
        "main > .section.hero-container"
      ],
      "style": null,
      "blocks": [
        "hero"
      ],
      "defaultContent": []
    },
    {
      "id": "breadcrumb",
      "name": "breadcrumb",
      "selector": [
        "main > .section.bg-light.columns-container:has(.columns-1-cols)"
      ],
      "style": "bg-light",
      "blocks": [],
      "defaultContent": [
        "main > .section.bg-light.columns-container:has(.columns-1-cols)"
      ]
    },
    {
      "id": "promo-banner",
      "name": "promo banner",
      "selector": [
        "main > .section.reverse-position.product-card-container"
      ],
      "style": null,
      "blocks": [
        "hero-promo"
      ],
      "defaultContent": []
    },
    {
      "id": "product",
      "name": "product row",
      "selector": [
        "main > .section.product-card-container:not(.section-horizontal-widths):not(.reverse-position)"
      ],
      "style": null,
      "blocks": [
        "columns-product"
      ],
      "defaultContent": []
    },
    {
      "id": "products-grid",
      "name": "products grid",
      "selector": [
        "main > .section.section-horizontal-widths.product-card-container"
      ],
      "style": null,
      "blocks": [
        "columns-product"
      ],
      "defaultContent": []
    },
    {
      "id": "key-facts",
      "name": "key facts",
      "selector": [
        "main > .section.bg-light.columns-container:has(.columns-4-cols)"
      ],
      "style": "bg-light",
      "blocks": [
        "columns-product"
      ],
      "defaultContent": []
    },
    {
      "id": "article",
      "name": "article body",
      "selector": [
        "main > .section:not([class*='-container']):not(:empty)"
      ],
      "style": null,
      "blocks": [],
      "defaultContent": [
        "main > .section:not([class*='-container'])"
      ]
    }
  ],
  "pageCleanup": {
    "https://securfinancial.adobedemosystem.com/en/credit-cards/credit-card-gold": [
      "#consentModal"
    ],
    "https://securfinancial.adobedemosystem.com/en/credit-cards/credit-card-premium": [
      "#consentModal"
    ],
    "https://securfinancial.adobedemosystem.com/en/how-to-consolidate-bank-accounts": [
      "#consentModal"
    ]
  }
};

const parsers = {
  'hero': heroParser,
  'hero-promo': heroPromoParser,
  'columns-product': columnsProductParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [securfinancialSectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections ({sitename}-page-corrections.js, when it exists) run last.
const correctionTransformers = [];
const transformers = [securfinancialCleanupTransformer, ...lateTransformers, ...correctionTransformers];
const earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
// Catalog selectors (pageInstances, pageCleanup) count the <script> and <hr> elements the importer
// removes before transform, so a catalog template finds its targets in preprocess.
const CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));

function executeTransformers(hookName, element, payload, list = transformers) {
  const enhancedPayload = { ...payload, template: payload.params?.targets?.template || PAGE_TEMPLATE };
  list.forEach((fn) => {
    try { fn(hookName, element, enhancedPayload); }
    catch (e) { console.error(`Transformer failed at ${hookName}:`, e); }
  });
}

function findBlocksOnPage(document, template, url) {
  const pageBlocks = [];
  const pageKey = (u) => {
    try { const { origin, pathname } = new URL(u); return `${origin}${pathname.replace(/\/$/, '')}`; }
    catch { return u; }
  };
  const key = pageKey(url);
  const claim = (blockDef, selector) => {
    let matches = [];
    try { matches = document.querySelectorAll(selector); } catch { return; }
    matches.forEach((element) => {
      if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
      pageBlocks.push({ name: blockDef.name, selector, element });
    });
  };
  template.blocks.forEach((blockDef) => {
    const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey(u) === key);
    (entry ? entry[1] : []).forEach((selector) => claim(blockDef, selector));
  });
  template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
  return pageBlocks;
}

// Runs the early transformers, then marks each block and section target with an attribute: the
// importer re-creates the body before transform, so only attributes survive, not element references.
function markPageTargets(payload) {
  const { document, params } = payload;
  executeTransformers('beforeTransform', document.body, payload, earlyTransformers);
  const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
    element.setAttribute('data-excat-block', String(i));
    return { name, selector };
  });
  const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
    const target = (section.selector || []).map((s) => { try { return document.querySelector(s); } catch { return null; } }).find(Boolean);
    if (!target) return section;
    target.setAttribute('data-excat-section', String(i));
    return { ...section, selector: [`[data-excat-section="${i}"]`] };
  });
  params.targets = { blocks, template: { ...PAGE_TEMPLATE, sections } };
}

export default {
  preprocess: (payload) => {
    if (CATALOG) markPageTargets(payload);
  },
  transform: (payload) => {
    const { document, url, params } = payload;
    const main = document.body;
    params.fragments = [];

    if (!params.targets) markPageTargets(payload);
    const pageBlocks = params.targets.blocks
      .map((block, i) => ({ ...block, element: document.querySelector(`[data-excat-block="${i}"]`) }))
      .filter((block) => block.element);
    executeTransformers('beforeTransform', main, { ...payload, pageBlocks }, lateTransformers);

    // A catalog page instance can be the whole <main>/<body>: narrow it to the first element inside
    // that matches one of the block's generic instances, so the page's sections survive parsing.
    pageBlocks.forEach((block) => {
      if (!['MAIN', 'BODY'].includes(block.element.tagName)) return;
      const def = PAGE_TEMPLATE.blocks.find((b) => b.name === block.name);
      const inner = (def?.instances || []).map((s) => { try { return block.element.querySelector(s); } catch { return null; } }).find(Boolean);
      if (inner) block.element = inner;
    });

    pageBlocks.forEach((block) => {
      if (!main.contains(block.element)) return;
      const parser = parsers[block.name];
      if (!parser) return;
      try { parser(block.element, { document, url, params }); }
      catch (e) { console.error(`Failed to parse ${block.name} (${block.selector}):`, e); }
    });

    executeTransformers('afterTransform', main, payload);

    main.appendChild(document.createElement('hr'));
    WebImporter.rules.createMetadata(main, document);
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    // A fragment's nodes left `main` before afterTransform: finalize it the same way, without the
    // page-only section breaks and metadata.
    params.fragments.forEach(({ element }) => {
      executeTransformers('afterTransform', element, payload, earlyTransformers);
      WebImporter.rules.transformBackgroundImages(element, document);
      WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
    });

    const rawPath = new URL(params.originalURL).pathname
      .replace(/\/$/, '')
      .replace(/\.html?$/, '');
    const path = WebImporter.FileUtils.sanitizePath(rawPath === '' ? '/index' : rawPath);

    return [{
      element: main,
      path,
      report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) },
    }, ...params.fragments];
  },
};
