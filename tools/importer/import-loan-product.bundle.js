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
  var __pow = Math.pow;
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

  // tools/importer/import-loan-product.js
  var import_loan_product_exports = {};
  __export(import_loan_product_exports, {
    default: () => import_loan_product_default
  });

  // tools/importer/parsers/hero-promo.js
  function isHidden(el) {
    return /display\s*:\s*none/i.test(el.getAttribute("style") || "") || [...el.classList].some((c) => /-config$/.test(c));
  }
  function buildCta(container, document) {
    const p = document.createElement("p");
    const isTextLink = container.classList.contains("cta-link");
    container.querySelectorAll("a").forEach((a, i) => {
      if (i) p.append(" ");
      const link = document.createElement("a");
      link.href = a.getAttribute("href");
      link.textContent = a.textContent.trim();
      if (a.getAttribute("title")) link.title = a.getAttribute("title");
      if (isTextLink || !(a.classList.contains("button") || container.classList.contains("cta-button"))) {
        p.append(link);
      } else {
        const strong = document.createElement("strong");
        strong.append(link);
        p.append(strong);
      }
    });
    return p;
  }
  function backgroundImage(element, document) {
    const pic = element.querySelector(":scope > picture.section-bg, :scope > picture");
    if (pic) return pic;
    const bgImg = element.querySelector(":scope > img");
    if (bgImg) return bgImg;
    const style = element.getAttribute("style") || "";
    const m = style.match(/background-image\s*:\s*url\(\s*['"]?([^'")]+)['"]?\s*\)/i);
    const src = m && m[1] || element.getAttribute("data-image");
    if (!src) return null;
    const img = document.createElement("img");
    img.src = src;
    img.alt = "";
    return img;
  }
  function parseCardsBanner(element, document, cardLi) {
    const bg = backgroundImage(element, document);
    const imgWrap = cardLi.querySelector(":scope > .cards-card-image");
    const photo = imgWrap ? imgWrap.querySelector("picture") || imgWrap.querySelector("img") : null;
    const body = cardLi.querySelector(":scope > .cards-card-body") || cardLi;
    const content = [];
    [...body.children].forEach((child) => {
      if (isHidden(child)) return;
      if (/^H[1-6]$/.test(child.tagName)) {
        const h = document.createElement("h2");
        h.textContent = child.textContent.trim();
        content.push(h);
      } else if (child.matches(".button-container, .cta-button, .cta-link") && !child.querySelector("img, picture")) {
        content.push(buildCta(child, document));
      } else {
        content.push(child);
      }
    });
    const cells = [];
    if (bg) cells.push([bg]);
    if (photo) cells.push([photo, content]);
    else cells.push([content]);
    const imageRight = element.classList.contains("reverse-position") || cardLi.classList.contains("image-right");
    const name = imageRight || !photo ? "hero-promo" : "hero-promo (image-left)";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }
  function parseCtaBanner(element, document) {
    const bg = backgroundImage(element, document);
    const content = [];
    element.querySelectorAll("h1, h2, h3, h4, h5, h6").forEach((h) => {
      if (h.closest(".action-button, .button-container")) return;
      const text = h.textContent.trim();
      if (!text) return;
      const heading = document.createElement(h.tagName.toLowerCase());
      heading.textContent = text;
      content.push(heading);
    });
    element.querySelectorAll(".button-container").forEach((bc) => {
      if (bc.querySelector("a")) content.push(buildCta(bc, document));
    });
    const cells = [];
    if (bg) cells.push([bg]);
    cells.push([content]);
    const block = WebImporter.Blocks.createBlock(document, { name: "hero-promo (cta-right)", cells });
    element.replaceWith(block);
  }
  function parse(element, { document }) {
    element.querySelectorAll("[style]").forEach((el) => {
      if (isHidden(el)) el.remove();
    });
    element.querySelectorAll('[class*="-config"]').forEach((el) => {
      if (isHidden(el)) el.remove();
    });
    if (!element.querySelector(".product-card")) {
      const cardLi = element.querySelector(".cards-wrapper .cards > ul > li, .cards.block > ul > li");
      if (cardLi) {
        parseCardsBanner(element, document, cardLi);
        return;
      }
      if (element.classList.contains("section-has-bg") && element.querySelector(".action-button .button-container a, .button-container a")) {
        parseCtaBanner(element, document);
        return;
      }
    }
    const bg = backgroundImage(element, document);
    const card = element.querySelector(".product-card-wrapper li, .product-card li") || element;
    const imgWrap = card.querySelector(".product-card-image");
    const productImg = imgWrap ? imgWrap.querySelector("picture") || imgWrap.querySelector("img") : null;
    const body = card.querySelector(".product-card-body") || card;
    const content = [];
    [...body.children].forEach((child) => {
      if (isHidden(child)) return;
      if (/^H[1-6]$/.test(child.tagName)) {
        const h = document.createElement("h2");
        h.innerHTML = child.innerHTML;
        content.push(h);
      } else if (child.matches(".product-card-description")) {
        [...child.children].forEach((c) => {
          if (!isHidden(c)) content.push(c);
        });
      } else if (child.matches(".button-container, .cta-button, .cta-link")) {
        content.push(buildCta(child, document));
      } else {
        content.push(child);
      }
    });
    const cells = [];
    if (bg) cells.push([bg]);
    if (productImg) cells.push([productImg, content]);
    else cells.push([content]);
    const name = element.classList.contains("reverse-position") ? "hero-promo" : "hero-promo (image-left)";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/loan-calculator.js
  var FALLBACK = {
    rate: 6,
    minPrice: 1e4,
    maxPrice: 3e6,
    price: 1028e3,
    minDown: 0,
    maxDown: 27e3,
    down: 27e3,
    minTerm: 5,
    maxTerm: 40,
    term: 20
  };
  function isHidden2(el) {
    return /display\s*:\s*none/i.test(el.getAttribute("style") || "") || [...el.classList].some((c) => /-config$/.test(c));
  }
  function num(value) {
    if (value === null || value === void 0) return null;
    const m = String(value).replace(/,/g, "").match(/-?\d+(\.\d+)?/);
    return m ? parseFloat(m[0]) : null;
  }
  function pick(...values) {
    return values.find((v) => v !== null && v !== void 0 && Number.isFinite(v));
  }
  function readHiddenConfig(element) {
    const cfg = {};
    const hidden = [...element.querySelectorAll("*")].filter(isHidden2);
    hidden.forEach((el) => {
      const children = [...el.children];
      if (children.length >= 2 && !children[0].children.length) {
        cfg[children[0].textContent.trim().toLowerCase()] = children[1].textContent.trim();
        return;
      }
      const m = el.textContent.trim().match(/^([a-z][a-z\s-]*?)\s*[:=|]\s*(.+)$/i);
      if (m) cfg[m[1].trim().toLowerCase()] = m[2].trim();
    });
    ["data-interest-rate", "data-rate"].forEach((attr) => {
      const host = element.closest(`[${attr}]`) || element.querySelector(`[${attr}]`);
      if (host) cfg["interest rate"] = host.getAttribute(attr);
    });
    return cfg;
  }
  function cfgNum(cfg, ...keys) {
    for (const k of keys) {
      const v = num(cfg[k]);
      if (v !== null) return v;
    }
    return null;
  }
  function readSlider(element, idPart, labelText) {
    var _a;
    const fields = [...element.querySelectorAll(".loan-calculator-field")];
    const field = fields.find((f) => f.querySelector(`input[id*="${idPart}"]`)) || fields.find((f) => {
      var _a2;
      return (((_a2 = f.querySelector(".loan-calculator-label")) == null ? void 0 : _a2.textContent) || "").trim().toLowerCase() === labelText;
    });
    if (!field) return {};
    const input = field.querySelector('input[type="range"], input');
    return {
      min: input ? num(input.getAttribute("min")) : null,
      max: input ? num(input.getAttribute("max")) : null,
      value: pick(
        input ? num(input.getAttribute("value")) : null,
        num((_a = field.querySelector(".loan-calculator-value")) == null ? void 0 : _a.textContent)
      )
    };
  }
  function rateFromMonthly(element, price, down, term) {
    var _a, _b, _c, _d;
    const shown = num((_a = element.querySelector(".loan-calculator-monthly-amount")) == null ? void 0 : _a.textContent);
    const principal = ((_b = price.value) != null ? _b : NaN) - ((_c = down.value) != null ? _c : NaN);
    const n = ((_d = term.value) != null ? _d : NaN) * 12;
    if (!Number.isFinite(shown) || !Number.isFinite(principal) || principal <= 0 || !(n > 0)) return null;
    const pay = (pct) => {
      const r = pct / 100 / 12;
      return r === 0 ? principal / n : principal * r / (1 - __pow(1 + r, -n));
    };
    const matches = [];
    for (let i = 1; i <= 3e3; i += 1) {
      const pct = i / 100;
      if (Math.round(pay(pct)) === Math.round(shown)) matches.push(i);
    }
    if (!matches.length) return null;
    const best = [25, 5, 1].map((step) => matches.filter((i) => i % step === 0)).find((m) => m.length);
    return best[Math.floor(best.length / 2)] / 100;
  }
  function parse2(element, { document }) {
    var _a, _b, _c, _d;
    const cfg = readHiddenConfig(element);
    element.querySelectorAll("*").forEach((el) => {
      if (el.isConnected && isHidden2(el)) el.remove();
    });
    const price = readSlider(element, "purchase", "purchase price");
    const down = readSlider(element, "down", "down payment");
    const term = readSlider(element, "term", "term");
    const rate = pick(
      cfgNum(cfg, "interest rate", "interest-rate", "rate", "interestrate"),
      rateFromMonthly(element, price, down, term),
      FALLBACK.rate
    );
    const root = element.closest(".loan-calculator.block") || element;
    const heading = root.querySelector(".loan-calculator-heading, h1, h2, h3, h4");
    const applyLink = element.querySelector(".loan-calculator-cta a, a.loan-calculator-apply-button, a");
    const description = element.querySelector(".loan-calculator-description");
    const cells = [];
    const row = (key, value) => cells.push([key, value]);
    row("Interest rate", String(rate));
    row("Min price", String(pick(cfgNum(cfg, "min price"), price.min, FALLBACK.minPrice)));
    row("Max price", String(pick(cfgNum(cfg, "max price"), price.max, FALLBACK.maxPrice)));
    row("Price", String(pick(cfgNum(cfg, "price"), price.value, FALLBACK.price)));
    row("Min down payment", String(pick(cfgNum(cfg, "min down payment"), down.min, FALLBACK.minDown)));
    row("Max down payment", String(pick(cfgNum(cfg, "max down payment"), down.max, FALLBACK.maxDown)));
    row("Down payment", String(pick(cfgNum(cfg, "down payment"), down.value, FALLBACK.down)));
    row("Min term", String(pick(cfgNum(cfg, "min term"), term.min, FALLBACK.minTerm)));
    row("Max term", String(pick(cfgNum(cfg, "max term"), term.max, FALLBACK.maxTerm)));
    row("Term", String(pick(cfgNum(cfg, "term"), term.value, FALLBACK.term)));
    if (applyLink) {
      const a = document.createElement("a");
      a.href = applyLink.getAttribute("href");
      a.textContent = applyLink.textContent.trim();
      if (applyLink.getAttribute("title")) a.title = applyLink.getAttribute("title");
      row("Apply now", a);
    }
    if (description && description.textContent.trim()) row("Description", description.textContent.trim());
    if (heading && heading.textContent.trim()) {
      row("Heading", heading.textContent.trim());
      if (!element.contains(heading)) heading.remove();
    }
    const labelOf = (idPart, fallbackText) => {
      var _a2;
      const input = element.querySelector(`input[id*="${idPart}"]`);
      const field = input && input.closest(".loan-calculator-field");
      return (((_a2 = field == null ? void 0 : field.querySelector(".loan-calculator-label")) == null ? void 0 : _a2.textContent) || fallbackText || "").trim();
    };
    const priceLabel = labelOf("purchase");
    const downLabel = labelOf("down");
    const termLabel = labelOf("term");
    const monthlyLabel = (((_a = element.querySelector(".loan-calculator-monthly-label")) == null ? void 0 : _a.textContent) || "").trim();
    const yearsMatch = (((_d = (_c = (_b = element.querySelector('input[id*="term"]')) == null ? void 0 : _b.closest(".loan-calculator-field")) == null ? void 0 : _c.querySelector(".loan-calculator-value")) == null ? void 0 : _d.textContent) || "").trim().match(/^\d+\s+(\D+)$/);
    if (priceLabel) row("Purchase price label", priceLabel);
    if (downLabel) row("Down payment label", downLabel);
    if (termLabel) row("Term label", termLabel);
    if (monthlyLabel) row("Monthly payment label", monthlyLabel);
    if (yearsMatch) row("Years label", yearsMatch[1].trim());
    const block = WebImporter.Blocks.createBlock(document, { name: "loan-calculator", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-teaser.js
  function isHidden3(el) {
    return /display\s*:\s*none/i.test(el.getAttribute("style") || "");
  }
  function isConfig(el) {
    return isHidden3(el) || [...el.classList].some((c) => /-config$/.test(c));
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
  function parse3(element, { document }) {
    if (!element.matches(".hero") && !element.querySelector(".hero")) {
      const li = element.querySelector(".cards-wrapper .cards > ul > li, .cards.block > ul > li");
      if (li) {
        parseCardsTeaser(element, document, li);
        return;
      }
    }
    const hero = element.matches(".hero") ? element : element.querySelector(".hero") || element;
    const rows = [...hero.children].filter((r) => r.tagName === "DIV" && !isHidden3(r));
    const imageRow = rows.find((r) => r.querySelector("picture, img"));
    const picture = imageRow ? imageRow.querySelector("picture") || imageRow.querySelector("img") : null;
    const contentRow = rows.find((r) => r !== imageRow && r.querySelector("h1, h2, h3, h4, h5, h6"));
    const content = [];
    if (contentRow) {
      const inner = contentRow.querySelector(":scope > div") || contentRow;
      [...inner.children].forEach((child) => {
        if (isHidden3(child)) return;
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

  // tools/importer/parsers/columns-product.js
  function isHidden4(el) {
    return /display\s*:\s*none/i.test(el.getAttribute("style") || "") || [...el.classList].some((c) => /-config$/.test(c));
  }
  function buildCta2(container, document) {
    const p = document.createElement("p");
    const isTextLink = container.classList.contains("cta-link");
    container.querySelectorAll("a").forEach((a, i) => {
      if (i) p.append(" ");
      const link = document.createElement("a");
      link.href = a.getAttribute("href");
      link.textContent = a.textContent.trim();
      if (a.getAttribute("title")) link.title = a.getAttribute("title");
      if (isTextLink || !(a.classList.contains("button") || container.classList.contains("cta-button"))) {
        p.append(link);
      } else {
        const strong = document.createElement("strong");
        strong.append(link);
        p.append(strong);
      }
    });
    return p;
  }
  function cardParts(card, document) {
    const imgWrap = card.querySelector(".product-card-image");
    const image = imgWrap ? imgWrap.querySelector("picture") || imgWrap.querySelector("img") : null;
    const body = card.querySelector(".product-card-body") || card;
    const content = [];
    [...body.children].forEach((child) => {
      if (isHidden4(child)) return;
      if (/^H[1-6]$/.test(child.tagName)) {
        const h = document.createElement("h2");
        h.innerHTML = child.innerHTML;
        content.push(h);
      } else if (child.matches(".product-card-description")) {
        [...child.children].forEach((c) => {
          if (!isHidden4(c)) content.push(c);
        });
      } else if (child.matches(".button-container, .cta-button, .cta-link")) {
        content.push(buildCta2(child, document));
      } else {
        content.push(child);
      }
    });
    return { image, content };
  }
  function imageItems(element) {
    const items = [...element.children].filter((c) => !isHidden4(c) && c.tagName !== "PICTURE");
    if (items.length < 2) return [];
    const ok = items.every((c) => c.querySelector("picture, img") && !c.textContent.trim());
    return ok ? items : [];
  }
  function imageCell(item, document) {
    return [...item.querySelectorAll("picture, img")].filter((img) => !(img.tagName === "IMG" && img.closest("picture"))).map((img) => {
      const a = img.closest("a");
      if (!a || !item.contains(a)) return img;
      const link = document.createElement("a");
      link.href = a.getAttribute("href");
      if (a.getAttribute("title")) link.title = a.getAttribute("title");
      link.append(img);
      return link;
    });
  }
  function parse4(element, { document }) {
    element.querySelectorAll('[style], [class*="-config"]').forEach((el) => {
      if (isHidden4(el)) el.remove();
    });
    const cells = [];
    let name = "columns-product";
    const factRows = [...element.querySelectorAll(".columns-row")];
    const cards = [...element.querySelectorAll(".product-card-wrapper")].map((w) => w.querySelector("li") || w);
    if (factRows.length) {
      const rows = factRows.map((row) => [...row.children].filter((c) => !isHidden4(c)).map((col) => {
        const parts = [];
        [...col.children].forEach((child) => {
          if (isHidden4(child)) return;
          if (child.tagName === "P") {
            const p = document.createElement("p");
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
        while (r.length < width) r.push("");
        cells.push(r);
      });
    } else if (cards.length === 1 && (element.querySelector(".product-card-layout-side-by-side") || !element.classList.contains("section-horizontal-widths"))) {
      const { image, content } = cardParts(cards[0], document);
      cells.push(image ? [image, content] : [content]);
      name = "columns-product (dark)";
    } else if (cards.length) {
      cells.push(cards.map((card) => {
        const { image, content } = cardParts(card, document);
        return image ? [image, ...content] : content;
      }));
    } else if (imageItems(element).length) {
      cells.push(imageItems(element).map((item) => imageCell(item, document)));
    } else {
      cells.push([[...element.children].filter((c) => !isHidden4(c))]);
    }
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-account-overview.js
  function isHidden5(el) {
    return /display\s*:\s*none/i.test(el.getAttribute("style") || "") || [...el.classList].some((c) => /-config$/.test(c));
  }
  function plainLink(a, document) {
    const p = document.createElement("p");
    const link = document.createElement("a");
    link.href = a.getAttribute("href") || "#";
    const label = a.querySelector(".button-text") || a;
    link.textContent = label.textContent.trim();
    if (a.getAttribute("title")) link.title = a.getAttribute("title");
    p.append(link);
    return p;
  }
  function columnCell(col, document) {
    const content = [];
    [...col.children].forEach((child) => {
      if (isHidden5(child)) return;
      if (/^H[1-6]$/.test(child.tagName)) {
        const h = document.createElement("h2");
        h.textContent = child.textContent.trim();
        content.push(h);
      } else if (child.tagName === "PICTURE" || child.tagName === "IMG") {
        content.push(child);
      } else if (child.matches(".action-button, .button-container") || child.querySelector("a") && !child.textContent.replace(
        [...child.querySelectorAll("a")].map((a) => a.textContent).join(""),
        ""
      ).trim()) {
        child.querySelectorAll("a").forEach((a) => content.push(plainLink(a, document)));
      } else if (child.tagName === "P") {
        const p = document.createElement("p");
        p.innerHTML = child.innerHTML;
        if (p.textContent.trim() || p.querySelector("img, picture")) content.push(p);
      } else if (child.textContent.trim() || child.querySelector("img, picture")) {
        content.push(child);
      }
    });
    return content;
  }
  function parse5(element, { document }) {
    element.querySelectorAll('[style], [class*="-config"]').forEach((el) => {
      if (isHidden5(el)) el.remove();
    });
    const cols = [...element.querySelectorAll(".columns-row")].flatMap((row2) => [...row2.children].filter((c) => !isHidden5(c)));
    const row = cols.map((col) => columnCell(col, document)).filter((cell) => cell.length);
    const cells = [row.length ? row : [[...element.children].filter((c) => !isHidden5(c))]];
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-account-overview", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-account.js
  function parse6(element, { document }) {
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

  // tools/importer/import-loan-product.js
  var PAGE_TEMPLATE = {
    "name": "loan-product",
    "urls": [
      "https://securfinancial.adobedemosystem.com/en/loans/home-loan",
      "https://securfinancial.adobedemosystem.com/en/accounts/new-account/new-account-form-submitted",
      "https://securfinancial.adobedemosystem.com/en/child-account-application-step-1/child-account-upgrade-submitted",
      "https://securfinancial.adobedemosystem.com/en/credit-cards/credit-card-application/credit-card-application-submitted",
      "https://securfinancial.adobedemosystem.com/en/dashboard",
      "https://securfinancial.adobedemosystem.com/en/loans/car-loan?productId=QCjXPYxvM",
      "https://securfinancial.adobedemosystem.com/en/loans/home-loan-form-submitted",
      "https://securfinancial.adobedemosystem.com/en/loans/personal-loan?productId=Kf0X2T_eN",
      "https://securfinancial.adobedemosystem.com/en/loans/student-loan?productId=wgIr48lxK",
      "https://securfinancial.adobedemosystem.com/en/settings"
    ],
    "description": "Loan product page: hero, intro text, image-and-text rows and an interactive loan calculator",
    "blocks": [
      {
        "name": "hero-promo",
        "instances": [
          "main > .section.product-card-container.section-has-bg",
          "main > .section.section-has-bg.cards-container",
          "main > .section.section-has-bg.action-button-container:not(.cards-container):not(.product-card-container)"
        ],
        "pageInstances": {
          "https://securfinancial.adobedemosystem.com/en/loans/home-loan": [
            "body > main > div.section.custom-text-class.section-has-bg.product-card-container",
            "body > main > div.section.section-has-bg.cards-container"
          ],
          "https://securfinancial.adobedemosystem.com/en/accounts/new-account/new-account-form-submitted": [
            "body > main"
          ],
          "https://securfinancial.adobedemosystem.com/en/child-account-application-step-1/child-account-upgrade-submitted": [
            "body > main"
          ],
          "https://securfinancial.adobedemosystem.com/en/credit-cards/credit-card-application/credit-card-application-submitted": [
            "body > main"
          ],
          "https://securfinancial.adobedemosystem.com/en/loans/car-loan?productId=QCjXPYxvM": [
            "body > main > div.section.custom-text-class.section-has-bg.product-card-container",
            "body > main > div.section.section-has-bg.cards-container"
          ],
          "https://securfinancial.adobedemosystem.com/en/loans/home-loan-form-submitted": [
            "body > main"
          ],
          "https://securfinancial.adobedemosystem.com/en/loans/personal-loan?productId=Kf0X2T_eN": [
            "body > main > div.section.custom-text-class.section-has-bg.product-card-container",
            "body > main > div.section.section-has-bg.cards-container"
          ],
          "https://securfinancial.adobedemosystem.com/en/loans/student-loan?productId=wgIr48lxK": [
            "body > main > div.section.custom-text-class.section-has-bg.product-card-container",
            "body > main > div.section.section-has-bg.cards-container"
          ],
          "https://securfinancial.adobedemosystem.com/en/settings": [
            "body > main > div.section.section-has-bg.cards-container"
          ],
          "https://securfinancial.adobedemosystem.com/en/dashboard": [
            "body > main > div:nth-child(2)"
          ]
        }
      },
      {
        "name": "loan-calculator",
        "instances": [
          "main .section.loan-calculator-container .loan-calculator.block"
        ],
        "pageInstances": {
          "https://securfinancial.adobedemosystem.com/en/loans/home-loan": [
            "body > main > div.section.loan-calculator-container > div > div > div > div"
          ],
          "https://securfinancial.adobedemosystem.com/en/loans/car-loan?productId=QCjXPYxvM": [
            "body > main > div.section.loan-calculator-container > div > div > div > div"
          ],
          "https://securfinancial.adobedemosystem.com/en/loans/personal-loan?productId=Kf0X2T_eN": [
            "body > main > div.section.loan-calculator-container > div > div > div > div"
          ],
          "https://securfinancial.adobedemosystem.com/en/loans/student-loan?productId=wgIr48lxK": [
            "body > main > div.section.loan-calculator-container > div > div > div > div"
          ]
        }
      },
      {
        "name": "columns-teaser",
        "instances": [
          "main > .section.cards-container[data-sec-full-width='true']:not(.section-has-bg)"
        ],
        "pageInstances": {
          "https://securfinancial.adobedemosystem.com/en/loans/home-loan": [
            "body > main > div:nth-child(3)"
          ],
          "https://securfinancial.adobedemosystem.com/en/loans/car-loan?productId=QCjXPYxvM": [
            "body > main > div:nth-child(3)"
          ],
          "https://securfinancial.adobedemosystem.com/en/loans/personal-loan?productId=Kf0X2T_eN": [
            "body > main > div:nth-child(3)"
          ],
          "https://securfinancial.adobedemosystem.com/en/loans/student-loan?productId=wgIr48lxK": [
            "body > main > div:nth-child(3)"
          ]
        }
      },
      {
        "name": "columns-product",
        "instances": [
          "main > .section.columns-container:not(.section-horizontal-widths):not(.bg-light)",
          "main > .section.section-horizontal-widths[data-sec-item-widths]:not(.columns-container):not(.product-card-container)"
        ],
        "pageInstances": {
          "https://securfinancial.adobedemosystem.com/en/dashboard": [
            "body > main > div:nth-child(3)",
            "body > main > div:nth-child(5)"
          ]
        }
      },
      {
        "name": "columns-account-overview",
        "instances": [
          "main > .section.columns-container.action-button-container:not(.section-has-bg)"
        ],
        "pageInstances": {
          "https://securfinancial.adobedemosystem.com/en/dashboard": [
            "body > main > div:nth-child(4)"
          ]
        }
      },
      {
        "name": "cards-account",
        "instances": [
          "main > .section.cards-container:not(.section-has-bg):not([data-sec-full-width='true'])"
        ]
      }
    ],
    "sections": [
      {
        "id": "loan-banner",
        "name": "loan banner",
        "selector": [
          "main > .section.product-card-container.section-has-bg"
        ],
        "style": null,
        "blocks": [
          "hero-promo"
        ],
        "defaultContent": []
      },
      {
        "id": "welcome",
        "name": "dashboard welcome",
        "selector": [
          "main > .section.columns-container.action-button-container.section-has-bg"
        ],
        "style": null,
        "blocks": [
          "hero-promo"
        ],
        "defaultContent": []
      },
      {
        "id": "calculator",
        "name": "loan calculator",
        "selector": [
          "main > .section.loan-calculator-container"
        ],
        "style": null,
        "blocks": [
          "loan-calculator"
        ],
        "defaultContent": []
      },
      {
        "id": "teaser",
        "name": "teaser",
        "selector": [
          "main > .section.cards-container[data-sec-full-width='true']:not(.section-has-bg)"
        ],
        "style": null,
        "blocks": [
          "columns-teaser"
        ],
        "defaultContent": []
      },
      {
        "id": "primary-account",
        "name": "primary account",
        "selector": [
          "main > .section.columns-container:not(.section-horizontal-widths):not(.bg-light)"
        ],
        "style": null,
        "blocks": [
          "columns-product"
        ],
        "defaultContent": []
      },
      {
        "id": "account-overview",
        "name": "account overview",
        "selector": [
          "main > .section.columns-container.action-button-container:not(.section-has-bg)"
        ],
        "style": null,
        "blocks": [
          "columns-account-overview"
        ],
        "defaultContent": []
      },
      {
        "id": "promo-images",
        "name": "promo images",
        "selector": [
          "main > .section.section-horizontal-widths[data-sec-item-widths]:not(.columns-container):not(.product-card-container)"
        ],
        "style": null,
        "blocks": [
          "columns-product"
        ],
        "defaultContent": []
      },
      {
        "id": "app-banner",
        "name": "banner",
        "selector": [
          "main > .section.section-has-bg.cards-container"
        ],
        "style": null,
        "blocks": [
          "hero-promo"
        ],
        "defaultContent": []
      },
      {
        "id": "settings-links",
        "name": "settings links",
        "selector": [
          "main > .section.cards-container:not(.section-has-bg):not([data-sec-full-width='true'])"
        ],
        "style": null,
        "blocks": [
          "cards-account"
        ],
        "defaultContent": []
      }
    ],
    "pageCleanup": {
      "https://securfinancial.adobedemosystem.com/en/loans/home-loan": [
        "#consentModal"
      ],
      "https://securfinancial.adobedemosystem.com/en/accounts/new-account/new-account-form-submitted": [
        "#consentModal"
      ],
      "https://securfinancial.adobedemosystem.com/en/child-account-application-step-1/child-account-upgrade-submitted": [
        "#consentModal"
      ],
      "https://securfinancial.adobedemosystem.com/en/credit-cards/credit-card-application/credit-card-application-submitted": [
        "#consentModal"
      ],
      "https://securfinancial.adobedemosystem.com/en/dashboard": [
        "#consentModal"
      ],
      "https://securfinancial.adobedemosystem.com/en/loans/car-loan?productId=QCjXPYxvM": [
        "#consentModal"
      ],
      "https://securfinancial.adobedemosystem.com/en/loans/home-loan-form-submitted": [
        "#consentModal"
      ],
      "https://securfinancial.adobedemosystem.com/en/loans/personal-loan?productId=Kf0X2T_eN": [
        "#consentModal"
      ],
      "https://securfinancial.adobedemosystem.com/en/loans/student-loan?productId=wgIr48lxK": [
        "#consentModal"
      ],
      "https://securfinancial.adobedemosystem.com/en/settings": [
        "#consentModal"
      ]
    }
  };
  var parsers = {
    "hero-promo": parse,
    "loan-calculator": parse2,
    "columns-teaser": parse3,
    "columns-product": parse4,
    "columns-account-overview": parse5,
    "cards-account": parse6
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
  var import_loan_product_default = {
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
  return __toCommonJS(import_loan_product_exports);
})();
