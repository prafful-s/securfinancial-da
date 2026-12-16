/**
 * Loan Calculator block.
 * Purchase price, down payment and term sliders with a computed monthly payment,
 * an "Apply now" call to action and a short description.
 * Authored as key/value rows (see README.md); every row is optional.
 */

import { readBlockConfig, toClassName } from '../../scripts/aem.js';

const DEFAULTS = {
  interestRate: 6.5,
  minPrice: 100000,
  maxPrice: 3000000,
  price: 1028000,
  minDown: 0,
  maxDown: 3000000,
  down: 100000,
  minTerm: 5,
  maxTerm: 30,
  term: 20,
};

const LABELS = {
  price: 'Purchase price',
  down: 'Down payment',
  term: 'Term',
  monthly: 'Monthly payment',
  apply: 'Apply now',
  years: 'years',
};

function parseNumber(value, fallback) {
  if (value === undefined || value === null || value === '') return fallback;
  const n = parseFloat(String(value).replace(/[^0-9.-]/g, ''));
  return Number.isFinite(n) ? n : fallback;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

function monthlyPayment(principal, annualRatePercent, termYears) {
  if (principal <= 0 || termYears <= 0) return 0;
  const r = annualRatePercent / 100 / 12;
  const n = termYears * 12;
  if (r <= 0) return principal / n;
  const growth = (1 + r) ** n;
  return (principal * r * growth) / (growth - 1);
}

/** Text value of a config key; readBlockConfig may return arrays for multi-paragraph cells. */
function text(config, key) {
  const value = config[key];
  if (Array.isArray(value)) return value.join(' ').trim();
  return value === undefined ? '' : String(value).trim();
}

function readRange(config, prefix, fallbackMin, fallbackMax) {
  const a = parseNumber(text(config, `min-${prefix}`), fallbackMin);
  const b = parseNumber(text(config, `max-${prefix}`), fallbackMax);
  return { min: Math.min(a, b), max: Math.max(a, b) };
}

/** Finds the authored CTA link (row keyed "Apply now" / "Apply now link" / "CTA"). */
function findCtaLink(block) {
  const row = [...block.children].find((r) => {
    const key = toClassName(r.children[0]?.textContent || '');
    return ['apply-now', 'apply-now-link', 'cta', 'link'].includes(key);
  });
  return row?.querySelector('a') || block.querySelector('a');
}

function buildSlider(id, label, { min, max, step }, value) {
  const field = document.createElement('div');
  field.className = 'loan-calculator-field';

  const labelEl = document.createElement('label');
  labelEl.className = 'loan-calculator-label';
  labelEl.htmlFor = id;
  labelEl.textContent = label;

  const output = document.createElement('output');
  output.className = 'loan-calculator-value';
  output.htmlFor = id;

  const input = document.createElement('input');
  input.type = 'range';
  input.id = id;
  input.min = min;
  input.max = max;
  input.step = step;
  input.value = value;

  field.append(labelEl, output, input);
  return { field, output, input };
}

function readConfig(block) {
  const config = readBlockConfig(block);
  const price = readRange(config, 'price', DEFAULTS.minPrice, DEFAULTS.maxPrice);
  const down = readRange(config, 'down-payment', DEFAULTS.minDown, DEFAULTS.maxDown);
  const term = readRange(config, 'term', DEFAULTS.minTerm, DEFAULTS.maxTerm);
  return {
    interestRate: parseNumber(text(config, 'interest-rate'), DEFAULTS.interestRate),
    price,
    down,
    term,
    initialPrice: parseNumber(text(config, 'price'), DEFAULTS.price),
    initialDown: parseNumber(text(config, 'down-payment'), DEFAULTS.down),
    initialTerm: parseNumber(text(config, 'term'), DEFAULTS.term),
    heading: text(config, 'heading'),
    description: text(config, 'description'),
    labels: {
      price: text(config, 'purchase-price-label') || LABELS.price,
      down: text(config, 'down-payment-label') || LABELS.down,
      term: text(config, 'term-label') || LABELS.term,
      monthly: text(config, 'monthly-payment-label') || LABELS.monthly,
      years: text(config, 'years-label') || LABELS.years,
    },
  };
}

export default function decorate(block) {
  const cfg = readConfig(block);
  const ctaSource = findCtaLink(block);

  let price = clamp(cfg.initialPrice, cfg.price.min, cfg.price.max);
  let term = clamp(cfg.initialTerm, cfg.term.min, cfg.term.max);
  const downBounds = () => {
    const max = Math.max(cfg.down.min, Math.min(cfg.down.max, price));
    return { min: Math.min(cfg.down.min, max), max };
  };
  let down = clamp(cfg.initialDown, downBounds().min, downBounds().max);

  const uid = `loan-calculator-${Math.random().toString(36).slice(2, 8)}`;
  const formatDown = (v) => {
    const pct = price > 0 ? Math.round((v / price) * 100) : 0;
    return `${currency.format(v)} (${pct}%)`;
  };

  const priceSlider = buildSlider(`${uid}-price`, cfg.labels.price, { ...cfg.price, step: 1000 }, price);
  const downSlider = buildSlider(`${uid}-down`, cfg.labels.down, { ...downBounds(), step: 1000 }, down);
  const termSlider = buildSlider(`${uid}-term`, cfg.labels.term, { ...cfg.term, step: 1 }, term);

  const inputs = document.createElement('div');
  inputs.className = 'loan-calculator-inputs';
  inputs.append(priceSlider.field, downSlider.field, termSlider.field);

  const result = document.createElement('div');
  result.className = 'loan-calculator-result';
  const amount = document.createElement('p');
  amount.className = 'loan-calculator-amount';
  amount.setAttribute('aria-live', 'polite');
  const amountLabel = document.createElement('p');
  amountLabel.className = 'loan-calculator-amount-label';
  amountLabel.textContent = cfg.labels.monthly;
  result.append(amount, amountLabel);

  if (ctaSource) {
    const ctaWrap = document.createElement('p');
    ctaWrap.className = 'loan-calculator-cta';
    const cta = document.createElement('a');
    cta.href = ctaSource.href;
    cta.textContent = ctaSource.textContent.trim() || LABELS.apply;
    if (ctaSource.title) cta.title = ctaSource.title;
    ctaWrap.append(cta);
    result.append(ctaWrap);
  }

  if (cfg.description) {
    const desc = document.createElement('p');
    desc.className = 'loan-calculator-description';
    desc.textContent = cfg.description;
    result.append(desc);
  }

  const update = () => {
    priceSlider.output.textContent = currency.format(price);
    downSlider.output.textContent = formatDown(down);
    termSlider.output.textContent = `${term} ${cfg.labels.years}`;
    const payment = monthlyPayment(Math.max(0, price - down), cfg.interestRate, term);
    amount.textContent = currency.format(Math.round(payment));
  };

  priceSlider.input.addEventListener('input', () => {
    price = Number(priceSlider.input.value);
    const { min, max } = downBounds();
    downSlider.input.min = min;
    downSlider.input.max = max;
    down = clamp(down, min, max);
    downSlider.input.value = down;
    update();
  });
  downSlider.input.addEventListener('input', () => {
    down = Number(downSlider.input.value);
    update();
  });
  termSlider.input.addEventListener('input', () => {
    term = Number(termSlider.input.value);
    update();
  });

  const grid = document.createElement('div');
  grid.className = 'loan-calculator-grid';
  grid.append(inputs, result);

  block.textContent = '';
  if (cfg.heading) {
    const heading = document.createElement('h2');
    heading.className = 'loan-calculator-heading';
    heading.textContent = cfg.heading;
    block.append(heading);
  }
  block.append(grid);
  update();
}
