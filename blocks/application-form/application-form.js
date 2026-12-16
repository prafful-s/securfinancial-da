/**
 * Application Form block: an authorable multi-step (wizard) form.
 *
 * Each page authors its own fields, so one block serves the new-account,
 * credit-card and home-loan applications. Row types (first cell, case-insensitive):
 *   - single-cell row before the first step: form intro (title, text)
 *   - "Step" | <step label>: starts a new step
 *   - <field label> | <type and modifiers> | <options>: a field in the current step
 *   - single-cell row inside a step: a note paragraph in that step
 *   - "Submit" | <label>, "Back" | <label>, "Next" | <label>, "Step label" | <pattern>
 *   - "Action" | <link>: optional endpoint the data is POSTed to as JSON
 *   - "Redirect" | <link>: optional page to open after a successful submit
 *   - "Thank you" | <rich text>: optional message shown after submit
 * See README.md for the full authoring contract.
 */

import { toCamelCase, toClassName } from '../../scripts/aem.js';

const US_STATES = ['AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'HI', 'ID', 'IL',
  'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH',
  'NJ', 'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT',
  'VA', 'WA', 'WV', 'WI', 'WY'];

const FIELD_TYPES = ['text', 'email', 'tel', 'number', 'date', 'ssn', 'select', 'checkbox',
  'radio', 'file', 'textarea'];

const CONFIG_KEYS = ['submit', 'back', 'next', 'step-label', 'action', 'redirect', 'thank-you'];

let formCount = 0;

/** Unwraps a lone paragraph so cell content can sit inside a label. */
function inlineNodes(cell) {
  const els = [...cell.children];
  if (els.length === 1 && els[0].tagName === 'P' && cell.textContent.trim() === els[0].textContent.trim()) {
    return [...els[0].childNodes];
  }
  return [...cell.childNodes];
}

/** Parses "select, half, required, name=state, placeholder=Select..." */
function parseTypeCell(raw) {
  const spec = {
    type: 'text', half: false, required: false, name: '', placeholder: '',
  };
  raw.split(',').map((t) => t.trim()).filter(Boolean).forEach((token) => {
    const [key, ...rest] = token.split('=');
    const k = key.trim().toLowerCase();
    const v = rest.join('=').trim();
    if (v && k === 'name') spec.name = v;
    else if (v && k === 'placeholder') spec.placeholder = v;
    else if (k === 'half') spec.half = true;
    else if (k === 'required') spec.required = true;
    else if (FIELD_TYPES.includes(k)) spec.type = k;
  });
  return spec;
}

/** Options cell: list items, paragraphs or a comma list; "us-states" expands to US states. */
function parseOptions(cell) {
  if (!cell) return [];
  const items = cell.querySelectorAll('li');
  let values = items.length
    ? [...items].map((li) => li.textContent.trim())
    : cell.textContent.split(/[,\n]/).map((v) => v.trim());
  values = values.filter(Boolean);
  if (values.length === 1 && toClassName(values[0]) === 'us-states') return US_STATES;
  return values;
}

function parseBlock(block) {
  const model = {
    intro: [], steps: [], config: {}, thankYou: null,
  };
  [...block.children].forEach((row) => {
    const cells = [...row.children];
    if (!cells.length) return;
    const key = toClassName(cells[0].textContent);
    const current = model.steps[model.steps.length - 1];

    if (cells.length === 1) {
      const content = [...cells[0].childNodes];
      if (current) current.items.push({ kind: 'note', content });
      else model.intro.push(...content);
      return;
    }
    if (key === 'step') {
      model.steps.push({ label: cells[1].textContent.trim(), items: [] });
      return;
    }
    if (CONFIG_KEYS.includes(key)) {
      if (key === 'thank-you') model.thankYou = [...cells[1].childNodes];
      else if (['action', 'redirect'].includes(key)) {
        model.config[key] = cells[1].querySelector('a')?.href || cells[1].textContent.trim();
      } else model.config[key] = cells[1].textContent.trim();
      return;
    }
    // field row
    if (!current) model.steps.push({ label: '', items: [] });
    const spec = parseTypeCell(cells[1].textContent);
    const label = cells[0].textContent.trim();
    model.steps[model.steps.length - 1].items.push({
      kind: 'field',
      label,
      labelNodes: inlineNodes(cells[0]),
      ...spec,
      name: spec.name || toCamelCase(label) || `field${Math.random().toString(36).slice(2, 6)}`,
      options: parseOptions(cells[2]),
    });
  });
  return model;
}

function maskDate(input) {
  input.addEventListener('input', () => {
    const d = input.value.replace(/\D/g, '').slice(0, 8);
    let out = d.slice(0, 2);
    if (d.length > 2) out += `/${d.slice(2, 4)}`;
    if (d.length > 4) out += `/${d.slice(4, 8)}`;
    if (input.value !== out) input.value = out;
  });
}

function digitsOnly(input) {
  input.addEventListener('input', () => {
    const d = input.value.replace(/\D/g, '');
    if (input.value !== d) input.value = d;
  });
}

function buildControl(field, id) {
  let control;
  switch (field.type) {
    case 'select': {
      control = document.createElement('select');
      const placeholder = document.createElement('option');
      placeholder.value = '';
      placeholder.textContent = field.placeholder || 'Select...';
      control.append(placeholder);
      field.options.forEach((opt) => {
        const o = document.createElement('option');
        o.value = opt;
        o.textContent = opt;
        control.append(o);
      });
      break;
    }
    case 'textarea':
      control = document.createElement('textarea');
      control.rows = 4;
      break;
    case 'checkbox':
      control = document.createElement('input');
      control.type = 'checkbox';
      control.value = 'on';
      break;
    case 'file':
      control = document.createElement('input');
      control.type = 'file';
      control.accept = field.options.length ? field.options.join(',') : 'image/*,application/pdf';
      break;
    default:
      control = document.createElement('input');
      control.type = ['email', 'tel', 'number'].includes(field.type) ? field.type : 'text';
      if (field.type === 'date') {
        control.placeholder = 'MM/DD/YYYY';
        control.inputMode = 'numeric';
        control.pattern = '\\d{2}/\\d{2}/\\d{4}';
        maskDate(control);
      }
      if (field.type === 'ssn') {
        control.inputMode = 'numeric';
        control.maxLength = 9;
        control.autocomplete = 'off';
        digitsOnly(control);
      }
  }
  control.id = id;
  control.name = field.name;
  if (field.required) control.required = true;
  if (field.placeholder && field.type !== 'select') control.placeholder = field.placeholder;
  return control;
}

function buildRadioGroup(field, id) {
  const group = document.createElement('fieldset');
  group.className = 'application-form-radio-group';
  const legend = document.createElement('legend');
  legend.className = 'application-form-label';
  legend.append(...field.labelNodes);
  group.append(legend);
  field.options.forEach((opt, i) => {
    const wrap = document.createElement('div');
    wrap.className = 'application-form-option';
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = field.name;
    input.value = opt;
    input.id = `${id}-${i}`;
    if (field.required) input.required = true;
    const label = document.createElement('label');
    label.htmlFor = input.id;
    label.textContent = opt;
    wrap.append(input, label);
    group.append(wrap);
  });
  return group;
}

function buildField(field, formId) {
  const id = `${formId}-${toClassName(field.name)}`;
  const wrapper = document.createElement('div');
  wrapper.className = `application-form-field application-form-field-${field.type}`;
  if (field.half) wrapper.classList.add('application-form-field-half');

  if (field.type === 'radio') {
    wrapper.append(buildRadioGroup(field, id));
    return wrapper;
  }

  const label = document.createElement('label');
  label.className = 'application-form-label';
  label.htmlFor = id;
  label.append(...field.labelNodes);
  const control = buildControl(field, id);
  if (field.type === 'checkbox') wrapper.append(control, label);
  else wrapper.append(label, control);
  return wrapper;
}

function makeButton(label, className, type = 'button') {
  const button = document.createElement('button');
  button.type = type;
  button.className = `button ${className}`;
  button.textContent = label;
  return button;
}

function collectData(form) {
  const data = {};
  [...form.elements].forEach((el) => {
    if (!el.name || el.tagName === 'BUTTON') return;
    if (el.type === 'checkbox') data[el.name] = el.checked;
    else if (el.type === 'radio') {
      if (el.checked) data[el.name] = el.value;
    } else if (el.type === 'file') {
      data[el.name] = [...el.files].map((f) => f.name);
    } else data[el.name] = el.value;
  });
  return data;
}

export default function decorate(block) {
  formCount += 1;
  const formId = `application-form-${formCount}`;
  const model = parseBlock(block);
  const { config } = model;
  const steps = model.steps.length ? model.steps : [{ label: '', items: [] }];
  const total = steps.length;
  const stepLabel = config['step-label'] || '{current}/{total} step';

  const form = document.createElement('form');
  form.className = 'application-form-form';
  form.noValidate = true;

  if (model.intro.length) {
    const intro = document.createElement('div');
    intro.className = 'application-form-intro';
    intro.append(...model.intro);
    form.append(intro);
  }

  const progress = document.createElement('ol');
  progress.className = 'application-form-progress';
  progress.setAttribute('aria-label', 'Form progress');

  const panels = steps.map((step, index) => {
    const dot = document.createElement('li');
    dot.className = 'application-form-progress-step';
    const dotLabel = document.createElement('span');
    dotLabel.className = 'application-form-progress-label';
    dotLabel.textContent = step.label || `Step ${index + 1}`;
    dot.append(dotLabel);
    progress.append(dot);

    const panel = document.createElement('fieldset');
    panel.className = 'application-form-step';
    panel.dataset.step = index + 1;
    if (step.label) {
      const legend = document.createElement('legend');
      legend.className = 'application-form-step-title';
      legend.textContent = step.label;
      panel.append(legend);
    }
    const grid = document.createElement('div');
    grid.className = 'application-form-fields';
    step.items.forEach((item) => {
      if (item.kind === 'note') {
        const note = document.createElement('div');
        note.className = 'application-form-note';
        note.append(...item.content);
        grid.append(note);
      } else grid.append(buildField(item, formId));
    });
    panel.append(grid);
    return panel;
  });
  if (total > 1) form.append(progress);
  form.append(...panels);

  const nav = document.createElement('div');
  nav.className = 'application-form-nav';
  const back = makeButton(config.back || 'Back', 'application-form-back');
  const status = document.createElement('span');
  status.className = 'application-form-step-status';
  status.setAttribute('aria-live', 'polite');
  const next = makeButton(config.next || 'Next', 'application-form-next');
  const submit = makeButton(config.submit || 'Submit', 'application-form-submit', 'submit');
  nav.append(back, status, next, submit);
  form.append(nav);

  const message = document.createElement('div');
  message.className = 'application-form-message';
  message.setAttribute('role', 'status');
  message.hidden = true;

  let current = 0;
  const show = (index) => {
    current = index;
    panels.forEach((panel, i) => {
      panel.hidden = i !== index;
      panel.disabled = i !== index;
    });
    [...progress.children].forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
      dot.classList.toggle('complete', i < index);
      if (i === index) dot.setAttribute('aria-current', 'step');
      else dot.removeAttribute('aria-current');
    });
    back.hidden = index === 0;
    next.hidden = index === total - 1;
    submit.hidden = index !== total - 1;
    status.textContent = total > 1
      ? stepLabel.replace('{current}', index + 1).replace('{total}', total)
      : '';
    block.dataset.step = index + 1;
  };

  const validateStep = () => {
    const invalid = [...panels[current].querySelectorAll('input, select, textarea')]
      .find((el) => !el.checkValidity());
    if (invalid) {
      invalid.reportValidity();
      invalid.focus();
      return false;
    }
    return true;
  };

  back.addEventListener('click', () => {
    if (current > 0) show(current - 1);
  });
  next.addEventListener('click', () => {
    if (!validateStep()) return;
    show(current + 1);
    panels[current].querySelector('input, select, textarea')?.focus();
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validateStep()) return;
    panels.forEach((panel) => { panel.disabled = false; });
    const data = collectData(form);
    submit.disabled = true;
    block.dispatchEvent(new CustomEvent('application-form:submit', { detail: data, bubbles: true }));

    if (config.action) {
      try {
        const resp = await fetch(config.action, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data }),
        });
        if (!resp.ok) throw new Error(`${resp.status}`);
      } catch {
        submit.disabled = false;
        show(current);
        message.hidden = false;
        message.classList.add('error');
        message.textContent = 'Sorry, your application could not be sent. Please try again.';
        return;
      }
    }

    if (config.redirect) {
      window.location.href = config.redirect;
      return;
    }
    message.classList.remove('error');
    message.textContent = '';
    if (model.thankYou) message.append(...model.thankYou);
    else message.textContent = 'Thank you. Your application has been submitted.';
    form.hidden = true;
    message.hidden = false;
  });

  block.textContent = '';
  block.append(form, message);
  show(0);
}
