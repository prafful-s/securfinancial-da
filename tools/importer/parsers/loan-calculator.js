/* eslint-disable */
/* global WebImporter */
/**
 * Parser: loan-calculator (custom block blocks/loan-calculator).
 * Source: main .section.loan-calculator-container .loan-calculator.block (/en/loans/home-loan):
 * rendered calculator (h2 heading, three range inputs with value read-outs, monthly amount,
 * Apply now link, description). Hidden AEM config (display:none / *-config) is read first
 * for values (e.g. interest rate) and then dropped.
 * Table: key/value rows (see blocks/loan-calculator/README.md).
 */
const FALLBACK = {
  rate: 6,
  minPrice: 10000,
  maxPrice: 3000000,
  price: 1028000,
  minDown: 0,
  maxDown: 27000,
  down: 27000,
  minTerm: 5,
  maxTerm: 40,
  term: 20,
};

function isHidden(el) {
  return /display\s*:\s*none/i.test(el.getAttribute('style') || '')
    || [...el.classList].some((c) => /-config$/.test(c));
}

function num(value) {
  if (value === null || value === undefined) return null;
  const m = String(value).replace(/,/g, '').match(/-?\d+(\.\d+)?/);
  return m ? parseFloat(m[0]) : null;
}

function pick(...values) {
  return values.find((v) => v !== null && v !== undefined && Number.isFinite(v));
}

/** Reads key/value pairs from hidden config elements (e.g. "Interest rate | 6" or "interest-rate: 6"). */
function readHiddenConfig(element) {
  const cfg = {};
  const hidden = [...element.querySelectorAll('*')].filter(isHidden);
  hidden.forEach((el) => {
    const children = [...el.children];
    if (children.length >= 2 && !children[0].children.length) {
      cfg[children[0].textContent.trim().toLowerCase()] = children[1].textContent.trim();
      return;
    }
    const m = el.textContent.trim().match(/^([a-z][a-z\s-]*?)\s*[:=|]\s*(.+)$/i);
    if (m) cfg[m[1].trim().toLowerCase()] = m[2].trim();
  });
  ['data-interest-rate', 'data-rate'].forEach((attr) => {
    const host = element.closest(`[${attr}]`) || element.querySelector(`[${attr}]`);
    if (host) cfg['interest rate'] = host.getAttribute(attr);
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
  const fields = [...element.querySelectorAll('.loan-calculator-field')];
  const field = fields.find((f) => f.querySelector(`input[id*="${idPart}"]`))
    || fields.find((f) => (f.querySelector('.loan-calculator-label')?.textContent || '').trim().toLowerCase() === labelText);
  if (!field) return {};
  const input = field.querySelector('input[type="range"], input');
  return {
    min: input ? num(input.getAttribute('min')) : null,
    max: input ? num(input.getAttribute('max')) : null,
    value: pick(
      input ? num(input.getAttribute('value')) : null,
      num(field.querySelector('.loan-calculator-value')?.textContent),
    ),
  };
}

/**
 * Annual rate (%) whose monthly payment (same formula as blocks/loan-calculator) rounds to the
 * rendered `.loan-calculator-monthly-amount`. Among matching rates in 0.01 steps the "roundest"
 * one wins (multiple of 0.25, then 0.05, then 0.01). Returns null when nothing matches.
 */
function rateFromMonthly(element, price, down, term) {
  const shown = num(element.querySelector('.loan-calculator-monthly-amount')?.textContent);
  const principal = (price.value ?? NaN) - (down.value ?? NaN);
  const n = (term.value ?? NaN) * 12;
  if (!Number.isFinite(shown) || !Number.isFinite(principal) || principal <= 0 || !(n > 0)) return null;
  const pay = (pct) => {
    const r = pct / 100 / 12;
    return r === 0 ? principal / n : (principal * r) / (1 - (1 + r) ** -n);
  };
  const matches = [];
  for (let i = 1; i <= 3000; i += 1) {
    const pct = i / 100;
    if (Math.round(pay(pct)) === Math.round(shown)) matches.push(i);
  }
  if (!matches.length) return null;
  const best = [25, 5, 1].map((step) => matches.filter((i) => i % step === 0)).find((m) => m.length);
  return best[Math.floor(best.length / 2)] / 100;
}

export default function parse(element, { document }) {
  const cfg = readHiddenConfig(element);
  element.querySelectorAll('*').forEach((el) => { if (el.isConnected && isHidden(el)) el.remove(); });

  const price = readSlider(element, 'purchase', 'purchase price');
  const down = readSlider(element, 'down', 'down payment');
  const term = readSlider(element, 'term', 'term');

  // The source loads the rate from a product fragment (not in the DOM); when no config rate is
  // present, back-solve it from the page's own rendered monthly payment, then the fallback.
  const rate = pick(
    cfgNum(cfg, 'interest rate', 'interest-rate', 'rate', 'interestrate'),
    rateFromMonthly(element, price, down, term),
    FALLBACK.rate,
  );

  // The matched element may be the block or its inner grid; the heading sits beside the grid.
  const root = element.closest('.loan-calculator.block') || element;
  const heading = root.querySelector('.loan-calculator-heading, h1, h2, h3, h4');
  const applyLink = element.querySelector('.loan-calculator-cta a, a.loan-calculator-apply-button, a');
  const description = element.querySelector('.loan-calculator-description');

  const cells = [];
  const row = (key, value) => cells.push([key, value]);
  row('Interest rate', String(rate));
  row('Min price', String(pick(cfgNum(cfg, 'min price'), price.min, FALLBACK.minPrice)));
  row('Max price', String(pick(cfgNum(cfg, 'max price'), price.max, FALLBACK.maxPrice)));
  row('Price', String(pick(cfgNum(cfg, 'price'), price.value, FALLBACK.price)));
  row('Min down payment', String(pick(cfgNum(cfg, 'min down payment'), down.min, FALLBACK.minDown)));
  row('Max down payment', String(pick(cfgNum(cfg, 'max down payment'), down.max, FALLBACK.maxDown)));
  row('Down payment', String(pick(cfgNum(cfg, 'down payment'), down.value, FALLBACK.down)));
  row('Min term', String(pick(cfgNum(cfg, 'min term'), term.min, FALLBACK.minTerm)));
  row('Max term', String(pick(cfgNum(cfg, 'max term'), term.max, FALLBACK.maxTerm)));
  row('Term', String(pick(cfgNum(cfg, 'term'), term.value, FALLBACK.term)));

  if (applyLink) {
    const a = document.createElement('a');
    a.href = applyLink.getAttribute('href');
    a.textContent = applyLink.textContent.trim();
    if (applyLink.getAttribute('title')) a.title = applyLink.getAttribute('title');
    row('Apply now', a);
  }
  if (description && description.textContent.trim()) row('Description', description.textContent.trim());
  if (heading && heading.textContent.trim()) {
    row('Heading', heading.textContent.trim());
    if (!element.contains(heading)) heading.remove();
  }

  // Visible labels kept verbatim as label-override rows (README optional rows).
  const labelOf = (idPart, fallbackText) => {
    const input = element.querySelector(`input[id*="${idPart}"]`);
    const field = input && input.closest('.loan-calculator-field');
    return (field?.querySelector('.loan-calculator-label')?.textContent || fallbackText || '').trim();
  };
  const priceLabel = labelOf('purchase');
  const downLabel = labelOf('down');
  const termLabel = labelOf('term');
  const monthlyLabel = (element.querySelector('.loan-calculator-monthly-label')?.textContent || '').trim();
  const yearsMatch = (element.querySelector('input[id*="term"]')?.closest('.loan-calculator-field')
    ?.querySelector('.loan-calculator-value')?.textContent || '').trim().match(/^\d+\s+(\D+)$/);
  if (priceLabel) row('Purchase price label', priceLabel);
  if (downLabel) row('Down payment label', downLabel);
  if (termLabel) row('Term label', termLabel);
  if (monthlyLabel) row('Monthly payment label', monthlyLabel);
  if (yearsMatch) row('Years label', yearsMatch[1].trim());

  const block = WebImporter.Blocks.createBlock(document, { name: 'loan-calculator', cells });
  element.replaceWith(block);
}
