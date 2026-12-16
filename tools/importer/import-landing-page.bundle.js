/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // tools/importer/import-landing-page.js
  var import_landing_page_exports = {};
  __export(import_landing_page_exports, {
    default: () => import_landing_page_default
  });

  // tools/importer/parsers/hero.js
  function isHidden(el) {
    return /display\s*:\s*none/i.test(el.getAttribute("style") || "");
  }
  function parse(element, { document }) {
    var _a;
    const block = element.matches(".hero") ? element : element.querySelector(".hero") || element;
    const rows = [...block.children].filter((r) => r.tagName === "DIV" && !isHidden(r));
    const imageRow = rows.find((r) => r.querySelector("picture, img"));
    const image = imageRow ? imageRow.querySelector("picture") || imageRow.querySelector("img") : null;
    const contentRow = rows.find((r) => r !== imageRow && r.querySelector("h1, h2, h3, h4, h5, h6, p, a"));
    const content = [];
    if (contentRow) {
      const inner = contentRow.querySelector(":scope > div") || contentRow;
      [...inner.children].forEach((child) => {
        if (isHidden(child)) return;
        if (child.matches("p.button-container")) {
          const p = document.createElement("p");
          child.querySelectorAll("a").forEach((a, i) => {
            if (i) p.append(" ");
            const link = document.createElement("a");
            link.href = a.getAttribute("href");
            link.textContent = a.textContent.trim();
            if (a.getAttribute("title")) link.title = a.getAttribute("title");
            if (child.classList.contains("cta-link")) {
              p.append(link);
            } else {
              const strong = document.createElement("strong");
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
    cells.push([image || ""]);
    cells.push([content]);
    const options = [];
    const minHeight = parseInt(((_a = (block.getAttribute("style") || "").match(/min-height\s*:\s*(\d+)/i)) == null ? void 0 : _a[1]) || "0", 10);
    if (minHeight >= 600) options.push("tall");
    if (block.classList.contains("hero--text-overlay-off")) options.push("text-overlay-off");
    const name = options.length ? `hero (${options.join(", ")})` : "hero";
    const table = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(table);
  }

  // tools/importer/parsers/promo-mosaic.js
  var COLS = 4;
  var DEFAULT_SUCCESS = "Thank you! We will email your offer shortly.";
  function isHidden2(el) {
    return /display\s*:\s*none/i.test(el.getAttribute("style") || "");
  }
  function pad(row) {
    while (row.length < COLS) row.push("");
    return row;
  }
  function buildBody(body, document) {
    const out = [];
    if (!body) return out;
    [...body.children].forEach((child) => {
      if (isHidden2(child)) return;
      if (/^H[1-6]$/.test(child.tagName)) {
        const level = child.tagName === "H1" ? "h2" : child.tagName.toLowerCase();
        const h = document.createElement(level);
        h.textContent = child.textContent.trim();
        out.push(h);
        return;
      }
      if (child.matches("p.button-container")) {
        const p = document.createElement("p");
        child.querySelectorAll("a").forEach((a, i) => {
          if (i) p.append(" ");
          const link = document.createElement("a");
          link.href = a.getAttribute("href");
          link.textContent = a.textContent.trim();
          if (child.classList.contains("cta-button")) {
            const strong = document.createElement("strong");
            strong.append(link);
            p.append(strong);
          } else {
            p.append(link);
          }
        });
        out.push(p);
        return;
      }
      out.push(child);
    });
    return out;
  }
  function parse2(element, { document }) {
    const cells = [];
    const parts = [...element.querySelectorAll(".cards.block > ul > li, .get-offer.block")];
    parts.forEach((part) => {
      if (part.matches(".get-offer.block")) {
        const input = part.querySelector("input");
        const button = part.querySelector("button, .get-offer-button");
        cells.push(pad([
          "Email capture",
          input && input.getAttribute("placeholder") || "",
          button && button.textContent.trim() || "Get offer",
          DEFAULT_SUCCESS
        ]));
        return;
      }
      const imageWrap = part.querySelector(":scope > .cards-card-image");
      const picture = imageWrap ? imageWrap.querySelector("picture") || imageWrap.querySelector("img") : null;
      const body = buildBody(part.querySelector(":scope > .cards-card-body"), document);
      const imageRight = part.classList.contains("image-right");
      let row;
      if (!picture) row = [body];
      else row = imageRight ? [body, picture] : [picture, body];
      cells.push(pad(row));
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "promo-mosaic", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-rate-promo.js
  function isHidden3(el) {
    return /display\s*:\s*none/i.test(el.getAttribute("style") || "");
  }
  function buildBody2(body, document) {
    const out = [];
    if (!body) return out;
    [...body.children].forEach((child) => {
      if (isHidden3(child)) return;
      if (/^H[1-6]$/.test(child.tagName)) {
        const level = child.tagName === "H1" ? "h2" : child.tagName.toLowerCase();
        const h = document.createElement(level);
        h.textContent = child.textContent.trim();
        out.push(h);
        return;
      }
      if (child.matches("p.button-container")) {
        const p = document.createElement("p");
        child.querySelectorAll("a").forEach((a, i) => {
          if (i) p.append(" ");
          const link = document.createElement("a");
          link.href = a.getAttribute("href");
          link.textContent = a.textContent.trim();
          if (child.classList.contains("cta-link")) {
            p.append(link);
          } else {
            const strong = document.createElement("strong");
            strong.append(link);
            p.append(strong);
          }
        });
        out.push(p);
        return;
      }
      out.push(child);
    });
    return out;
  }
  function parse3(element, { document }) {
    const row = [];
    element.querySelectorAll(".cards.block > ul > li").forEach((li) => {
      const cell = [];
      const imageWrap = li.querySelector(":scope > .cards-card-image");
      const picture = imageWrap ? imageWrap.querySelector("picture") || imageWrap.querySelector("img") : null;
      if (picture) cell.push(picture);
      cell.push(...buildBody2(li.querySelector(":scope > .cards-card-body"), document));
      row.push(cell);
    });
    while (row.length < 2) row.push("");
    const cells = [row];
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-rate-promo", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-teaser.js
  function isHidden4(el) {
    return /display\s*:\s*none/i.test(el.getAttribute("style") || "");
  }
  function isConfig(el) {
    return isHidden4(el) || [...el.classList].some((c) => /-config$/.test(c));
  }
  function ctaParagraph(child, document) {
    const p = document.createElement("p");
    child.querySelectorAll("a").forEach((a, i) => {
      if (i) p.append(" ");
      const link = document.createElement("a");
      link.href = a.getAttribute("href");
      link.textContent = a.textContent.trim();
      if (a.getAttribute("title")) link.title = a.getAttribute("title");
      if (child.classList.contains("cta-link")) {
        p.append(link);
      } else {
        const strong = document.createElement("strong");
        strong.append(link);
        p.append(strong);
      }
    });
    return p;
  }
  function parseCardsTeaser(element, document, li) {
    li.querySelectorAll("*").forEach((el) => {
      if (el.isConnected && isConfig(el)) el.remove();
    });
    const imgWrap = li.querySelector(":scope > .cards-card-image");
    const picture = imgWrap ? imgWrap.querySelector("picture") || imgWrap.querySelector("img") : null;
    const body = li.querySelector(":scope > .cards-card-body") || li;
    const content = [];
    [...body.children].forEach((child) => {
      if (isConfig(child)) return;
      if (/^H[1-6]$/.test(child.tagName)) {
        const h = document.createElement("h2");
        h.textContent = child.textContent.trim();
        content.push(h);
      } else if (child.matches("p.button-container, .cta-link, .cta-button") && child.querySelector("a")) {
        content.push(ctaParagraph(child, document));
      } else {
        content.push(child);
      }
    });
    const name = li.classList.contains("image-right") ? "columns-teaser (image-right)" : "columns-teaser";
    const block = WebImporter.Blocks.createBlock(document, { name, cells: [[picture || "", content]] });
    element.replaceWith(block);
  }
  function parse4(element, { document }) {
    if (!element.matches(".hero") && !element.querySelector(".hero")) {
      const li = element.querySelector(".cards-wrapper .cards > ul > li, .cards.block > ul > li");
      if (li) {
        parseCardsTeaser(element, document, li);
        return;
      }
    }
    const hero = element.matches(".hero") ? element : element.querySelector(".hero") || element;
    const rows = [...hero.children].filter((r) => r.tagName === "DIV" && !isHidden4(r));
    const imageRow = rows.find((r) => r.querySelector("picture, img"));
    const picture = imageRow ? imageRow.querySelector("picture") || imageRow.querySelector("img") : null;
    const contentRow = rows.find((r) => r !== imageRow && r.querySelector("h1, h2, h3, h4, h5, h6"));
    const content = [];
    if (contentRow) {
      const inner = contentRow.querySelector(":scope > div") || contentRow;
      [...inner.children].forEach((child) => {
        if (isHidden4(child)) return;
        if (/^H[1-6]$/.test(child.tagName)) {
          const h = document.createElement(child.tagName.toLowerCase());
          h.textContent = child.textContent.trim();
          content.push(h);
          return;
        }
        if (child.matches("p.button-container")) {
          const p = document.createElement("p");
          child.querySelectorAll("a").forEach((a, i) => {
            if (i) p.append(" ");
            const link = document.createElement("a");
            link.href = a.getAttribute("href");
            link.textContent = a.textContent.trim();
            if (child.classList.contains("cta-link")) {
              p.append(link);
            } else {
              const strong = document.createElement("strong");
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
    const cells = [[picture || "", content]];
    const name = hero.classList.contains("image-right") ? "columns-teaser (image-right)" : "columns-teaser";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-account.js
  function parse5(element, { document }) {
    const cells = [];
    element.querySelectorAll(".product-card.block").forEach((card) => {
      const body = card.querySelector(".product-card-body");
      if (!body) return;
      const cell = [];
      const heading = body.querySelector("h1, h2, h3, h4, h5, h6");
      if (heading) {
        const h = document.createElement("h3");
        h.textContent = heading.textContent.trim();
        cell.push(h);
      }
      const description = body.querySelector(".product-card-description");
      if (description) {
        [...description.children].forEach((child) => {
          if (!child.textContent.trim() && !child.querySelector("img, picture, a")) return;
          cell.push(child);
        });
      }
      body.querySelectorAll(":scope > p.button-container a, :scope > a.button").forEach((a) => {
        const p = document.createElement("p");
        const strong = document.createElement("strong");
        const link = document.createElement("a");
        link.href = a.getAttribute("href");
        link.textContent = a.textContent.trim();
        strong.append(link);
        p.append(strong);
        cell.push(p);
      });
      const imageWrap = card.querySelector(".product-card-image:not(.product-card-image--hidden)");
      const picture = imageWrap ? imageWrap.querySelector("picture") || imageWrap.querySelector("img") : null;
      cells.push(picture ? [cell, picture] : [cell]);
    });
    if (!cells.length) {
      element.querySelectorAll(".cards li").forEach((li) => {
        const cell = [];
        [...li.querySelectorAll("h1, h2, h3, h4, h5, h6, p")].forEach((el) => {
          if (el.closest('[style*="display: none"], [class$="-config"]')) return;
          if (/^H\d$/.test(el.tagName)) {
            const h = document.createElement("h3");
            h.textContent = el.textContent.trim();
            cell.push(h);
            return;
          }
          const a = el.querySelector("a");
          if (a && el.textContent.trim() === a.textContent.trim()) {
            const p = document.createElement("p");
            const link = document.createElement("a");
            link.href = a.getAttribute("href");
            link.textContent = a.textContent.trim();
            if (el.classList.contains("cta-link")) {
              p.append(link);
            } else {
              const strong = document.createElement("strong");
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
    const width = Math.max(1, ...cells.map((r) => r.length));
    cells.forEach((r) => {
      while (r.length < width) r.push("");
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-account", cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/securfinancial-cleanup.js
  var CATALOG_CLEANUP_RULES = [];
  function normalizeUrl(u) {
    if (!u) return "";
    try {
      const url = new URL(u);
      let path = url.pathname.replace(/\.html?$/, "").replace(/\/index$/, "");
      if (path.length > 1) path = path.replace(/\/+$/, "");
      return `${url.origin}${path || "/"}`;
    } catch (e) {
      return String(u).split(/[?#]/)[0].replace(/\/+$/, "");
    }
  }
  function getPageUrl(document, payload) {
    const candidates = [
      payload && payload.params && payload.params.originalURL,
      payload && payload.url,
      payload && payload.originalURL
    ];
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) candidates.push(canonical.getAttribute("href"));
    try {
      if (document.location && /^https?:/.test(document.location.href)) {
        candidates.push(document.location.href);
      }
    } catch (e) {
    }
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
    if (!map || typeof map !== "object") return null;
    const keys = Object.keys(map);
    const key = keys.find((k) => pageUrls.includes(normalizeUrl(k)));
    return key ? { key, value: map[key] } : null;
  }
  function replayPageCleanup(document, template, pageUrls) {
    const entry = findPageEntry(template && template.pageCleanup, pageUrls);
    if (!entry || !Array.isArray(entry.value)) return;
    entry.value.forEach((item) => {
      const selector = typeof item === "string" ? item : item && item.selector;
      if (!selector) return;
      const matches = safeQueryAll(document, selector);
      if (matches.length === 1) matches[0].remove();
    });
  }
  function applyCatalogRules(document, pageUrls) {
    const main = document.querySelector("main");
    CATALOG_CLEANUP_RULES.forEach((rule) => {
      const selector = typeof rule === "string" ? rule : rule && rule.selector;
      if (!selector) return;
      const excluded = (rule.pages || rule.excludePages || rule.exceptPages || []).map(normalizeUrl);
      if (excluded.some((p) => pageUrls.includes(p))) return;
      safeQueryAll(document, selector).forEach((el) => {
        if (main && (main === el || main.contains(el) || el.contains(main))) return;
        el.remove();
      });
    });
  }
  function isInsideBlockTable(el) {
    return !!el.closest("table");
  }
  function transform(hookName, element, payload) {
    const document = payload && payload.document || element.ownerDocument || element;
    const template = payload && payload.template || {};
    if (hookName === "beforeTransform") {
      const pageUrls = getPageUrl(document, payload);
      replayPageCleanup(document, template, pageUrls);
      applyCatalogRules(document, pageUrls);
    }
    if (hookName === "afterTransform") {
      WebImporter.DOMUtils.remove(element, [
        "header",
        ".header-wrapper",
        "footer",
        ".footer-wrapper",
        "nav",
        "#nav",
        ".breadcrumb",
        ".breadcrumbs",
        "#profile-viewer-container",
        "#consentModal",
        ".modal",
        ".modal-backdrop",
        ".search-overlay",
        "script",
        "style",
        "noscript",
        "iframe",
        "link"
      ]);
      safeQueryAll(element, '[style*="display: none"], [style*="display:none"]').forEach((el) => {
        if (isInsideBlockTable(el)) return;
        el.remove();
      });
      safeQueryAll(element, '.cards-config, [class$="-config"]').forEach((el) => {
        if (isInsideBlockTable(el)) return;
        if (!el.textContent.trim() && !el.querySelector("img, picture, a")) el.remove();
      });
      safeQueryAll(element, "*").forEach((el) => {
        [...el.attributes].forEach((attr) => {
          if (/^data-(aue|analytics|track|cmp)/.test(attr.name) || attr.name === "onclick") {
            el.removeAttribute(attr.name);
          }
        });
      });
      safeQueryAll(element, ".button-container.default-button a.button, .button-container.cta-button a.button").forEach((a) => {
        if (a.closest("table") || a.closest("strong")) return;
        const strong = document.createElement("strong");
        a.replaceWith(strong);
        strong.append(a);
      });
      safeQueryAll(element, "a[href]").forEach((a) => {
        const href = a.getAttribute("href");
        try {
          const u = new URL(href);
          if (SITE_HOSTS.includes(u.hostname)) {
            a.setAttribute("href", `${u.pathname}${u.search}${u.hash}` || "/");
          }
        } catch (e) {
        }
      });
    }
  }
  var SITE_HOSTS = ["securfinancial.adobedemosystem.com"];

  // tools/importer/transformers/securfinancial-sections.js
  var MARKER = "data-excat-section-id";
  var STYLE_ATTR = "data-excat-section-style";
  var FIRST_ATTR = "data-excat-first-section";
  var TOP_SPACING = {
    "section-huge": "spacing-huge",
    "section-xhuge": "spacing-xhuge"
  };
  var BOTTOM_SPACING = {
    "section-small": "spacing-bottom-small"
  };
  var BOTTOM_NONE = "spacing-bottom-none";
  function findSectionElement(document, section) {
    const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
    for (const sel of selectors) {
      if (!sel) continue;
      try {
        const el = document.querySelector(sel);
        if (el) return el;
      } catch (e) {
      }
    }
    return null;
  }
  function splitTokens(style) {
    return (style || "").split(",").map((t) => t.trim()).filter(Boolean);
  }
  function findSpacingSource(el) {
    if (el.hasAttribute("data-sec-spacing") || el.hasAttribute("data-sec-spacing-bottom")) return el;
    const closest = el.closest && el.closest("[data-sec-spacing], [data-sec-spacing-bottom]");
    return closest || el;
  }
  function hasContent(el) {
    if ((el.textContent || "").trim()) return true;
    return !!el.querySelector("img, picture, video, iframe, svg");
  }
  function effectiveStyle(section, el) {
    if (!hasContent(el)) return "";
    const tokens = splitTokens(section.style);
    const src = findSpacingSource(el);
    const isFirstSourceSection = src.parentElement && [...src.parentElement.children].find((c) => c.classList && c.classList.contains("section")) === src;
    const top = isFirstSourceSection ? void 0 : TOP_SPACING[(src.getAttribute("data-sec-spacing") || "").trim()];
    const bottomAttr = (src.getAttribute("data-sec-spacing-bottom") || "").trim();
    let bottom = BOTTOM_SPACING[bottomAttr];
    if (!bottom && bottomAttr === "section-none") {
      let next = src.nextElementSibling;
      while (next && !(next.classList && next.classList.contains("section"))) next = next.nextElementSibling;
      if (next) {
        const nextTop = (next.getAttribute("data-sec-spacing") || "").trim();
        if (!next.hasAttribute("data-sec-spacing") || nextTop === "section-none") bottom = BOTTOM_NONE;
      }
    }
    [top, bottom].forEach((t) => {
      if (t) tokens.push(t);
    });
    return [...new Set(tokens)].join(", ");
  }
  function transform2(hookName, element, payload) {
    const document = payload && payload.document || element.ownerDocument || element;
    const sections = payload && payload.template && payload.template.sections || [];
    if (!sections.length) return;
    if (hookName === "beforeTransform") {
      const found = sections.map((section) => ({ section, el: findSectionElement(document, section) })).filter((s) => s.el);
      for (let i = found.length - 1; i >= 0; i -= 1) {
        const { section, el } = found[i];
        const style = effectiveStyle(section, el);
        if (i === 0 && !style) continue;
        const hr = document.createElement("hr");
        if (style) {
          hr.setAttribute(MARKER, section.id);
          hr.setAttribute(STYLE_ATTR, style);
        }
        if (i === 0) hr.setAttribute(FIRST_ATTR, "true");
        el.parentNode.insertBefore(hr, el);
      }
    }
    if (hookName === "afterTransform") {
      const markers = [...document.querySelectorAll(`hr[${MARKER}]`)];
      for (let i = markers.length - 1; i >= 0; i -= 1) {
        const marker = markers[i];
        const style = marker.getAttribute(STYLE_ATTR);
        if (style) {
          const meta = WebImporter.Blocks.createBlock(document, {
            name: "Section Metadata",
            cells: { style }
          });
          let anchor = marker.nextElementSibling;
          let insertAfter = null;
          while (anchor && anchor.tagName !== "HR") {
            insertAfter = anchor;
            anchor = anchor.nextElementSibling;
          }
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

  // tools/importer/import-landing-page.js
  var PAGE_TEMPLATE = {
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
  var parsers = {
    "hero": parse,
    "promo-mosaic": parse2,
    "columns-rate-promo": parse3,
    "columns-teaser": parse4,
    "cards-account": parse5
  };
  var sectionTransformers = [transform2];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [];
  var transformers = [transform, ...lateTransformers, ...correctionTransformers];
  var earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
  var CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));
  function executeTransformers(hookName, element, payload, list = transformers) {
    var _a, _b;
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), { template: ((_b = (_a = payload.params) == null ? void 0 : _a.targets) == null ? void 0 : _b.template) || PAGE_TEMPLATE });
    list.forEach((fn) => {
      try {
        fn(hookName, element, enhancedPayload);
      } catch (e) {
        console.error(`Transformer failed at ${hookName}:`, e);
      }
    });
  }
  function findBlocksOnPage(document, template, url) {
    const pageBlocks = [];
    const pageKey = (u) => {
      try {
        const { origin, pathname } = new URL(u);
        return `${origin}${pathname.replace(/\/$/, "")}`;
      } catch (e) {
        return u;
      }
    };
    const key = pageKey(url);
    const claim = (blockDef, selector) => {
      let matches = [];
      try {
        matches = document.querySelectorAll(selector);
      } catch (e) {
        return;
      }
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
  function markPageTargets(payload) {
    const { document, params } = payload;
    executeTransformers("beforeTransform", document.body, payload, earlyTransformers);
    const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
      element.setAttribute("data-excat-block", String(i));
      return { name, selector };
    });
    const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
      const target = (section.selector || []).map((s) => {
        try {
          return document.querySelector(s);
        } catch (e) {
          return null;
        }
      }).find(Boolean);
      if (!target) return section;
      target.setAttribute("data-excat-section", String(i));
      return __spreadProps(__spreadValues({}, section), { selector: [`[data-excat-section="${i}"]`] });
    });
    params.targets = { blocks, template: __spreadProps(__spreadValues({}, PAGE_TEMPLATE), { sections }) };
  }
  var import_landing_page_default = {
    preprocess: (payload) => {
      if (CATALOG) markPageTargets(payload);
    },
    transform: (payload) => {
      const { document, url, params } = payload;
      const main = document.body;
      params.fragments = [];
      if (!params.targets) markPageTargets(payload);
      const pageBlocks = params.targets.blocks.map((block, i) => __spreadProps(__spreadValues({}, block), { element: document.querySelector(`[data-excat-block="${i}"]`) })).filter((block) => block.element);
      executeTransformers("beforeTransform", main, __spreadProps(__spreadValues({}, payload), { pageBlocks }), lateTransformers);
      pageBlocks.forEach((block) => {
        if (!["MAIN", "BODY"].includes(block.element.tagName)) return;
        const def = PAGE_TEMPLATE.blocks.find((b) => b.name === block.name);
        const inner = ((def == null ? void 0 : def.instances) || []).map((s) => {
          try {
            return block.element.querySelector(s);
          } catch (e) {
            return null;
          }
        }).find(Boolean);
        if (inner) block.element = inner;
      });
      pageBlocks.forEach((block) => {
        if (!main.contains(block.element)) return;
        const parser = parsers[block.name];
        if (!parser) return;
        try {
          parser(block.element, { document, url, params });
        } catch (e) {
          console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
        }
      });
      executeTransformers("afterTransform", main, payload);
      main.appendChild(document.createElement("hr"));
      WebImporter.rules.createMetadata(main, document);
      WebImporter.rules.transformBackgroundImages(main, document);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      params.fragments.forEach(({ element }) => {
        executeTransformers("afterTransform", element, payload, earlyTransformers);
        WebImporter.rules.transformBackgroundImages(element, document);
        WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
      });
      const rawPath = new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html?$/, "");
      const path = WebImporter.FileUtils.sanitizePath(rawPath === "" ? "/index" : rawPath);
      return [{
        element: main,
        path,
        report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) }
      }, ...params.fragments];
    }
  };
  return __toCommonJS(import_landing_page_exports);
})();
