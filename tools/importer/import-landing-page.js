/* eslint-disable */
/* global WebImporter */

import heroParser from './parsers/hero.js';
import promoMosaicParser from './parsers/promo-mosaic.js';
import columnsRatePromoParser from './parsers/columns-rate-promo.js';
import columnsTeaserParser from './parsers/columns-teaser.js';
import cardsAccountParser from './parsers/cards-account.js';
import securfinancialCleanupTransformer from './transformers/securfinancial-cleanup.js';
import securfinancialSectionsTransformer from './transformers/securfinancial-sections.js';

const PAGE_TEMPLATE = {
  "name": "landing-page",
  "urls": [
    "https://securfinancial.adobedemosystem.com/",
    "https://securfinancial.adobedemosystem.com/en/accounts"
  ],
  "description": "Section landing page: full-width hero banner followed by a heading and a grid of promo tiles, teasers or cards",
  "blocks": [
    {
      "name": "hero",
      "instances": [
        "main .section.hero-container .hero.image-background-text-left"
      ]
    },
    {
      "name": "promo-mosaic",
      "instances": [
        "main > .section.get-offer-container"
      ],
      "pageInstances": {
        "https://securfinancial.adobedemosystem.com/": [
          "body > main > div.section.home-getoffer-container.cards-container.get-offer-container"
        ]
      }
    },
    {
      "name": "columns-rate-promo",
      "instances": [
        "main > .section.wemadeit-section"
      ],
      "pageInstances": {
        "https://securfinancial.adobedemosystem.com/": [
          "body > main > div.section.wemadeit-section.section-horizontal-widths.cards-container"
        ]
      }
    },
    {
      "name": "columns-teaser",
      "instances": [
        "main .section.hero-container .hero.image-right"
      ],
      "pageInstances": {
        "https://securfinancial.adobedemosystem.com/": [
          "body > main > div:nth-child(5)"
        ]
      }
    },
    {
      "name": "cards-account",
      "instances": [
        "main > .section.product-card-container"
      ],
      "pageInstances": {
        "https://securfinancial.adobedemosystem.com/en/accounts": [
          "body > main > div.section.section-horizontal-widths.product-card-container"
        ]
      }
    }
  ],
  "sections": [
    {
      "id": "hero",
      "name": "hero",
      "selector": [
        "main > .section.hero-container:has(.hero.image-background-text-left)"
      ],
      "style": null,
      "blocks": [
        "hero"
      ],
      "defaultContent": []
    },
    {
      "id": "offers-intro",
      "name": "offers intro heading",
      "selector": [
        "main > .section:not([class*='-container']):not(.wemadeit-section)"
      ],
      "style": "centered",
      "blocks": [],
      "defaultContent": [
        "main > .section:not([class*='-container']):not(.wemadeit-section) .default-content-wrapper"
      ]
    },
    {
      "id": "promo-mosaic",
      "name": "promo mosaic",
      "selector": [
        "main > .section.get-offer-container"
      ],
      "style": null,
      "blocks": [
        "promo-mosaic"
      ],
      "defaultContent": []
    },
    {
      "id": "rate-promo",
      "name": "rate promo",
      "selector": [
        "main > .section.wemadeit-section"
      ],
      "style": null,
      "blocks": [
        "columns-rate-promo"
      ],
      "defaultContent": []
    },
    {
      "id": "teaser",
      "name": "teaser",
      "selector": [
        "main > .section.hero-container:has(.hero.image-right)"
      ],
      "style": null,
      "blocks": [
        "columns-teaser"
      ],
      "defaultContent": []
    },
    {
      "id": "account-cards",
      "name": "account cards",
      "selector": [
        "main > .section.product-card-container"
      ],
      "style": null,
      "blocks": [
        "cards-account"
      ],
      "defaultContent": []
    }
  ],
  "pageCleanup": {
    "https://securfinancial.adobedemosystem.com/": [
      "#consentModal"
    ]
  }
};

const parsers = {
  'hero': heroParser,
  'promo-mosaic': promoMosaicParser,
  'columns-rate-promo': columnsRatePromoParser,
  'columns-teaser': columnsTeaserParser,
  'cards-account': cardsAccountParser,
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
