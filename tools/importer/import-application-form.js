/* eslint-disable */
/* global WebImporter */

import applicationFormParser from './parsers/application-form.js';
import securfinancialCleanupTransformer from './transformers/securfinancial-cleanup.js';
import securfinancialSectionsTransformer from './transformers/securfinancial-sections.js';

const PAGE_TEMPLATE = {
  "name": "application-form",
  "urls": [
    "https://securfinancial.adobedemosystem.com/en/accounts/new-account",
    "https://securfinancial.adobedemosystem.com/en/credit-cards/credit-card-application",
    "https://securfinancial.adobedemosystem.com/en/loans/home-loan/home-loan-application",
    "https://securfinancial.adobedemosystem.com/en/child-account-application-step-1",
    "https://securfinancial.adobedemosystem.com/en/dashboard/auto-save",
    "https://securfinancial.adobedemosystem.com/en/dashboard/transfer-funds",
    "https://securfinancial.adobedemosystem.com/en/insurance/health-insurance?productId=axHhfaW%24D",
    "https://securfinancial.adobedemosystem.com/en/insurance/life-insurance?productId=1giqnU_GK",
    "https://securfinancial.adobedemosystem.com/en/insurance/vehical-insurance?productId=ySnyarwNY",
    "https://securfinancial.adobedemosystem.com/en/settings/add-external-account",
    "https://securfinancial.adobedemosystem.com/en/settings/add-external-credit-card",
    "https://securfinancial.adobedemosystem.com/en/settings/name-change-request"
  ],
  "description": "Single-purpose page holding one multi-step application form and no other content",
  "blocks": [
    {
      "name": "application-form",
      "instances": [
        "main .application-form.block",
        "main .loan-preapproval-form.block",
        "main .new-account.block",
        "main .child-account-application.block",
        "main .set-up-auto-save.block",
        "main .transfer-funds.block",
        "main .insurance.block",
        "main .add-external.block",
        "main .name-change-request.block"
      ],
      "pageInstances": {
        "https://securfinancial.adobedemosystem.com/en/accounts/new-account": [
          "body > main"
        ],
        "https://securfinancial.adobedemosystem.com/en/credit-cards/credit-card-application": [
          "body > main > div.section.bg-light.application-form-container"
        ],
        "https://securfinancial.adobedemosystem.com/en/loans/home-loan/home-loan-application": [
          "body > main"
        ],
        "https://securfinancial.adobedemosystem.com/en/child-account-application-step-1": [
          "body > main"
        ],
        "https://securfinancial.adobedemosystem.com/en/dashboard/auto-save": [
          "body > main"
        ],
        "https://securfinancial.adobedemosystem.com/en/dashboard/transfer-funds": [
          "body > main"
        ],
        "https://securfinancial.adobedemosystem.com/en/insurance/health-insurance?productId=axHhfaW%24D": [
          "body > main"
        ],
        "https://securfinancial.adobedemosystem.com/en/insurance/life-insurance?productId=1giqnU_GK": [
          "body > main"
        ],
        "https://securfinancial.adobedemosystem.com/en/insurance/vehical-insurance?productId=ySnyarwNY": [
          "body > main"
        ],
        "https://securfinancial.adobedemosystem.com/en/settings/add-external-account": [
          "body > main"
        ],
        "https://securfinancial.adobedemosystem.com/en/settings/add-external-credit-card": [
          "body > main"
        ],
        "https://securfinancial.adobedemosystem.com/en/settings/name-change-request": [
          "body > main"
        ]
      }
    }
  ],
  "sections": [
    {
      "id": "form",
      "name": "application form",
      "selector": [
        "main > .section.bg-light"
      ],
      "style": "bg-light",
      "blocks": [
        "application-form"
      ],
      "defaultContent": []
    },
    {
      "id": "dashboard-form",
      "name": "dashboard form",
      "selector": [
        "main > .section.set-up-auto-save-container",
        "main > .section.transfer-funds-container"
      ],
      "style": null,
      "blocks": [
        "application-form"
      ],
      "defaultContent": []
    }
  ],
  "pageCleanup": {
    "https://securfinancial.adobedemosystem.com/en/accounts/new-account": [
      "#consentModal"
    ],
    "https://securfinancial.adobedemosystem.com/en/credit-cards/credit-card-application": [
      "#consentModal"
    ],
    "https://securfinancial.adobedemosystem.com/en/loans/home-loan/home-loan-application": [
      "#consentModal"
    ],
    "https://securfinancial.adobedemosystem.com/en/child-account-application-step-1": [
      "#consentModal"
    ],
    "https://securfinancial.adobedemosystem.com/en/dashboard/auto-save": [
      "#consentModal"
    ],
    "https://securfinancial.adobedemosystem.com/en/dashboard/transfer-funds": [
      "#consentModal"
    ],
    "https://securfinancial.adobedemosystem.com/en/insurance/health-insurance?productId=axHhfaW%24D": [
      "#consentModal"
    ],
    "https://securfinancial.adobedemosystem.com/en/insurance/life-insurance?productId=1giqnU_GK": [
      "#consentModal"
    ],
    "https://securfinancial.adobedemosystem.com/en/insurance/vehical-insurance?productId=ySnyarwNY": [
      "#consentModal"
    ],
    "https://securfinancial.adobedemosystem.com/en/settings/add-external-account": [
      "#consentModal"
    ],
    "https://securfinancial.adobedemosystem.com/en/settings/add-external-credit-card": [
      "#consentModal"
    ],
    "https://securfinancial.adobedemosystem.com/en/settings/name-change-request": [
      "#consentModal"
    ]
  }
};

const parsers = {
  'application-form': applicationFormParser,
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
