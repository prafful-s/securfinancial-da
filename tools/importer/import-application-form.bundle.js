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

  // tools/importer/import-application-form.js
  var import_application_form_exports = {};
  __export(import_application_form_exports, {
    default: () => import_application_form_default
  });

  // tools/importer/parsers/application-form.js
  var US_STATES = [
    "AL",
    "AK",
    "AZ",
    "AR",
    "CA",
    "CO",
    "CT",
    "DE",
    "FL",
    "GA",
    "HI",
    "ID",
    "IL",
    "IN",
    "IA",
    "KS",
    "KY",
    "LA",
    "ME",
    "MD",
    "MA",
    "MI",
    "MN",
    "MS",
    "MO",
    "MT",
    "NE",
    "NV",
    "NH",
    "NJ",
    "NM",
    "NY",
    "NC",
    "ND",
    "OH",
    "OK",
    "OR",
    "PA",
    "RI",
    "SC",
    "SD",
    "TN",
    "TX",
    "UT",
    "VT",
    "VA",
    "WA",
    "WV",
    "WI",
    "WY"
  ];
  function isHidden(el) {
    return /display\s*:\s*none/i.test(el.getAttribute("style") || "") || el.hidden === true;
  }
  function text(el) {
    return el ? el.textContent.replace(/\s+/g, " ").trim() : "";
  }
  function isHalf(el) {
    return [...el.classList].some((c) => /^col-(?:(?:xs|sm|md|lg|xl)-)?6$/.test(c));
  }
  function isRequired(wrapper, control) {
    return wrapper.getAttribute("data-required") === "true" || control && (control.required || control.hasAttribute("required"));
  }
  function usable(v) {
    return v && v.trim() && v.trim() !== "undefined" && v.trim() !== "null";
  }
  function fieldType(control, wrapper, label) {
    const tag = control.tagName.toLowerCase();
    if (tag === "select") return "select";
    if (tag === "textarea") return "textarea";
    const t = (control.getAttribute("type") || "text").toLowerCase();
    if (["email", "tel", "number", "date", "checkbox", "radio", "file"].includes(t)) return t;
    const name = (control.getAttribute("name") || "").toLowerCase();
    const hint = `${name} ${label.toLowerCase()} ${wrapper.className.toLowerCase()}`;
    const placeholder = (control.getAttribute("placeholder") || "").toUpperCase();
    if (/\bssn\b|social security/.test(hint)) return "ssn";
    if (/^mm\/dd\/yyyy$/i.test(placeholder) || /date ?of ?birth|dateofbirth|\bdob\b|date\b/.test(hint)) return "date";
    if (/e-?mail/.test(hint)) return "email";
    if (/phone|mobile|\btel\b/.test(hint)) return "tel";
    return "text";
  }
  function typeCell(type, wrapper, control, name, placeholder) {
    const tokens = [type];
    if (isHalf(wrapper)) tokens.push("half");
    if (isRequired(wrapper, control)) tokens.push("required");
    if (name) tokens.push(`name=${name}`);
    if (placeholder) tokens.push(`placeholder=${placeholder}`);
    return tokens.join(", ");
  }
  function selectOptions(select) {
    const opts = [...select.querySelectorAll("option")].filter((o) => {
      const v = (o.getAttribute("value") || "").trim();
      const t = text(o);
      return t && v !== "" && !/^select\b/i.test(t) && !/^select\b/i.test(v);
    }).map((o) => text(o));
    const values = opts.map((o) => o.toUpperCase());
    if (values.length === US_STATES.length && US_STATES.every((s) => values.includes(s))) {
      return "us-states";
    }
    return opts.join(", ");
  }
  function parse(element, { document }) {
    const form = element.querySelector("form") || element;
    const cells = [];
    const settings = { submit: "", back: "", next: "", stepLabel: "" };
    let inStep = false;
    const fieldRow = (label, type, options) => {
      cells.push([label, type, options || ""]);
    };
    const noteRow = (nodes) => {
      if (!nodes.length) return;
      const cell = document.createElement("div");
      nodes.forEach((n) => cell.append(n));
      cells.push([cell]);
    };
    const handleButtons = (wrap) => {
      wrap.querySelectorAll("button").forEach((btn) => {
        const label = text(btn);
        if (!label) return;
        const holder = btn.closest(".button-wrapper") || btn;
        const cls = `${holder.className} ${btn.getAttribute("name") || ""}`.toLowerCase();
        if (btn.getAttribute("type") === "submit" || /submit/.test(cls)) settings.submit = settings.submit || label;
        else if (/prev|back/.test(cls)) settings.back = settings.back || label;
        else if (/next/.test(cls)) settings.next = settings.next || label;
      });
      const counter = [...wrap.querySelectorAll("span, p, div")].find((el) => !el.querySelector("button") && /\d+\s*(?:\/|of)\s*\d+/i.test(text(el)));
      if (counter && !settings.stepLabel) {
        let i = 0;
        settings.stepLabel = text(counter).replace(/\d+/g, (m) => {
          i += 1;
          if (i === 1) return "{current}";
          if (i === 2) return "{total}";
          return m;
        });
      }
    };
    const handleField = (wrapper) => {
      const groupInputs = [...wrapper.querySelectorAll('input[type="radio"], input[type="checkbox"]')];
      if (wrapper.matches(".radio-group-wrapper, .checkbox-group-wrapper") || groupInputs.length > 1) {
        const legend = wrapper.querySelector(":scope > legend, :scope > label.field-label");
        const label2 = text(legend);
        const name2 = groupInputs[0] ? groupInputs[0].getAttribute("name") : "";
        const isRadio = groupInputs.some((i) => i.type === "radio");
        const optionLabels = groupInputs.map((input) => {
          const id2 = input.getAttribute("id");
          const l = id2 && wrapper.querySelector(`label[for="${id2}"]`) || input.closest("label") || input.parentElement.querySelector("label");
          return text(l) || input.getAttribute("value") || "";
        }).filter(Boolean);
        if (isRadio) {
          fieldRow(label2, typeCell("radio", wrapper, groupInputs[0], name2, ""), optionLabels.join(", "));
        } else {
          groupInputs.forEach((input, i) => {
            const n = input.getAttribute("name");
            fieldRow(optionLabels[i] || label2, typeCell("checkbox", wrapper, input, n ? `${n}${groupInputs.length > 1 ? `-${i + 1}` : ""}` : "", ""), "");
          });
        }
        return;
      }
      const control = wrapper.querySelector('input:not([type="hidden"]):not([type="button"]):not([type="submit"]), select, textarea');
      if (!control) return;
      const id = control.getAttribute("id");
      const labelEl = id && wrapper.querySelector(`label[for="${id}"]`) || wrapper.querySelector("label, legend");
      const label = text(labelEl);
      const type = fieldType(control, wrapper, label);
      const name = control.getAttribute("name") || "";
      const placeholder = control.tagName !== "SELECT" ? (control.getAttribute("placeholder") || "").trim() : "";
      let options = "";
      if (type === "select") options = selectOptions(control);
      if (type === "file") options = (control.getAttribute("accept") || "").split(",").map((s) => s.trim()).filter(Boolean).join(", ");
      fieldRow(label, typeCell(type, wrapper, control, name, placeholder), options);
    };
    const walk = (container, parentIsWizard) => {
      [...container.children].forEach((child) => {
        if (isHidden(child)) return;
        const tag = child.tagName.toLowerCase();
        if (tag === "legend" || tag === "label" && container.matches("fieldset")) return;
        if (child.matches("ul.wizard-menu-items")) return;
        if (child.matches(".wizard-button-wrapper")) {
          handleButtons(child);
          return;
        }
        if (child.matches(".button-wrapper")) {
          handleButtons(child);
          return;
        }
        if (child.matches(".heading-wrapper")) {
          const h = child.querySelector("h1, h2, h3, h4, h5, h6");
          if (!h) return;
          const heading = document.createElement(h.tagName.toLowerCase());
          heading.textContent = text(h);
          noteRow([heading]);
          return;
        }
        if (child.matches(".plain-text-wrapper, .text-wrapper:not(:has(input, select, textarea))")) {
          const ps = [...child.querySelectorAll("p")];
          const nodes = ps.length ? ps.map((p) => {
            const np = document.createElement("p");
            np.innerHTML = p.innerHTML;
            return np;
          }) : text(child) ? [Object.assign(document.createElement("p"), { textContent: text(child) })] : [];
          noteRow(nodes);
          return;
        }
        if (tag === "fieldset" && child.matches(".panel-wrapper")) {
          if (child.matches(".wizard")) {
            walk(child, true);
            return;
          }
          if (parentIsWizard) {
            const legend = child.querySelector(":scope > legend");
            const name = text(legend) || child.getAttribute("name") || `Step ${cells.filter((c) => c[0] === "Step").length + 1}`;
            cells.push(["Step", name, ""]);
            inStep = true;
            walk(child, false);
            return;
          }
          walk(child, false);
          return;
        }
        if (child.matches(".field-wrapper, .radio-group-wrapper, .checkbox-group-wrapper")) {
          handleField(child);
          return;
        }
        if (child.querySelector(".field-wrapper, fieldset")) walk(child, parentIsWizard);
      });
    };
    walk(form, false);
    if (settings.submit) cells.push(["Submit", settings.submit, ""]);
    if (settings.back) cells.push(["Back", settings.back, ""]);
    if (settings.next) cells.push(["Next", settings.next, ""]);
    if (settings.stepLabel && inStep) cells.push(["Step label", settings.stepLabel, ""]);
    const action = form.getAttribute && form.getAttribute("data-action");
    if (usable(action)) {
      const a = document.createElement("a");
      a.href = action.trim();
      a.textContent = action.trim();
      cells.push(["Action", a, ""]);
    }
    const redirect = form.getAttribute && form.getAttribute("data-redirect-url");
    if (usable(redirect)) {
      const a = document.createElement("a");
      a.href = redirect.trim();
      a.textContent = redirect.trim();
      cells.push(["Redirect", a, ""]);
    }
    const thanks = form.getAttribute && form.getAttribute("data-thank-you-msg");
    if (usable(thanks)) {
      const p = document.createElement("p");
      p.textContent = thanks.trim();
      cells.push(["Thank you", p, ""]);
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "application-form", cells });
    const target = form.closest(".block") || (form !== element ? form : element);
    (element.contains(target) ? target : element).replaceWith(block);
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
    const top = TOP_SPACING[(src.getAttribute("data-sec-spacing") || "").trim()];
    const bottom = BOTTOM_SPACING[(src.getAttribute("data-sec-spacing-bottom") || "").trim()];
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

  // tools/importer/import-application-form.js
  var PAGE_TEMPLATE = {
    "name": "application-form",
    "urls": [
      "https://securfinancial.adobedemosystem.com/en/accounts/new-account",
      "https://securfinancial.adobedemosystem.com/en/credit-cards/credit-card-application",
      "https://securfinancial.adobedemosystem.com/en/loans/home-loan/home-loan-application"
    ],
    "description": "Single-purpose page holding one multi-step application form and no other content",
    "blocks": [
      {
        "name": "application-form",
        "instances": [
          "main .application-form.block",
          "main .loan-preapproval-form.block",
          "main .new-account.block"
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
      ]
    }
  };
  var parsers = {
    "application-form": parse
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
  var import_application_form_default = {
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
  return __toCommonJS(import_application_form_exports);
})();
