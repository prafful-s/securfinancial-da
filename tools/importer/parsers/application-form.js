/* eslint-disable */
/* global WebImporter */
/**
 * Parser: application-form.
 * Source: rendered AEM adaptive-form wizard (.new-account / .application-form /
 * .loan-preapproval-form block) -> form > heading-wrapper, fieldset.wizard with
 * step fieldsets (legend + field-wrapper divs), wizard-button-wrapper.
 * Table (see blocks/application-form/README.md):
 *   intro (one cell)            e.g. ## New Account
 *   Step | <step name>
 *   <label> | <type, modifiers> | <options>
 *   note (one cell)             in-step help / consent paragraph
 *   Submit | Back | Next | Step label | Action | Redirect | Thank you  settings rows
 * Hidden config divs (style="display: none;") and the heading wrapper's
 * duplicate hidden <label> are dropped.
 */

const US_STATES = ['AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'HI', 'ID', 'IL',
  'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH',
  'NJ', 'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT',
  'VA', 'WA', 'WV', 'WI', 'WY'];

function isHidden(el) {
  return /display\s*:\s*none/i.test(el.getAttribute('style') || '') || el.hidden === true;
}

function text(el) {
  return el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
}

function isHalf(el) {
  return [...el.classList].some((c) => /^col-(?:(?:xs|sm|md|lg|xl)-)?6$/.test(c));
}

function isRequired(wrapper, control) {
  return wrapper.getAttribute('data-required') === 'true'
    || (control && (control.required || control.hasAttribute('required')));
}

function usable(v) {
  return v && v.trim() && v.trim() !== 'undefined' && v.trim() !== 'null';
}

/** Maps a source control to a block field type. */
function fieldType(control, wrapper, label) {
  const tag = control.tagName.toLowerCase();
  if (tag === 'select') return 'select';
  if (tag === 'textarea') return 'textarea';
  const t = (control.getAttribute('type') || 'text').toLowerCase();
  if (['email', 'tel', 'number', 'date', 'checkbox', 'radio', 'file'].includes(t)) return t;
  const name = (control.getAttribute('name') || '').toLowerCase();
  const hint = `${name} ${label.toLowerCase()} ${wrapper.className.toLowerCase()}`;
  const placeholder = (control.getAttribute('placeholder') || '').toUpperCase();
  if (/\bssn\b|social security/.test(hint)) return 'ssn';
  if (/^mm\/dd\/yyyy$/i.test(placeholder) || /date ?of ?birth|dateofbirth|\bdob\b|date\b/.test(hint)) return 'date';
  if (/e-?mail/.test(hint)) return 'email';
  if (/phone|mobile|\btel\b/.test(hint)) return 'tel';
  return 'text';
}

function typeCell(type, wrapper, control, name, placeholder) {
  const tokens = [type];
  if (isHalf(wrapper)) tokens.push('half');
  if (isRequired(wrapper, control)) tokens.push('required');
  if (name) tokens.push(`name=${name}`);
  if (placeholder) tokens.push(`placeholder=${placeholder}`);
  return tokens.join(', ');
}

function selectOptions(select) {
  const opts = [...select.querySelectorAll('option')]
    .filter((o) => {
      const v = (o.getAttribute('value') || '').trim();
      const t = text(o);
      return t && v !== '' && !/^select\b/i.test(t) && !/^select\b/i.test(v);
    })
    .map((o) => text(o));
  const values = opts.map((o) => o.toUpperCase());
  if (values.length === US_STATES.length && US_STATES.every((s) => values.includes(s))) {
    return 'us-states';
  }
  return opts.join(', ');
}

export default function parse(element, { document }) {
  const form = element.querySelector('form') || element;
  const cells = [];
  const settings = { submit: '', back: '', next: '', stepLabel: '' };
  let inStep = false;

  const fieldRow = (label, type, options) => {
    cells.push([label, type, options || '']);
  };
  const noteRow = (nodes) => {
    if (!nodes.length) return;
    const cell = document.createElement('div');
    nodes.forEach((n) => cell.append(n));
    cells.push([cell]);
  };

  const handleButtons = (wrap) => {
    wrap.querySelectorAll('button').forEach((btn) => {
      const label = text(btn);
      if (!label) return;
      const holder = btn.closest('.button-wrapper') || btn;
      const cls = `${holder.className} ${btn.getAttribute('name') || ''}`.toLowerCase();
      if (btn.getAttribute('type') === 'submit' || /submit/.test(cls)) settings.submit = settings.submit || label;
      else if (/prev|back/.test(cls)) settings.back = settings.back || label;
      else if (/next/.test(cls)) settings.next = settings.next || label;
    });
    const counter = [...wrap.querySelectorAll('span, p, div')]
      .find((el) => !el.querySelector('button') && /\d+\s*(?:\/|of)\s*\d+/i.test(text(el)));
    if (counter && !settings.stepLabel) {
      let i = 0;
      settings.stepLabel = text(counter).replace(/\d+/g, (m) => {
        i += 1;
        if (i === 1) return '{current}';
        if (i === 2) return '{total}';
        return m;
      });
    }
  };

  const handleField = (wrapper) => {
    // Radio / checkbox groups
    const groupInputs = [...wrapper.querySelectorAll('input[type="radio"], input[type="checkbox"]')];
    if (wrapper.matches('.radio-group-wrapper, .checkbox-group-wrapper') || groupInputs.length > 1) {
      const legend = wrapper.querySelector(':scope > legend, :scope > label.field-label');
      const label = text(legend);
      const name = groupInputs[0] ? groupInputs[0].getAttribute('name') : '';
      const isRadio = groupInputs.some((i) => i.type === 'radio');
      const optionLabels = groupInputs.map((input) => {
        const id = input.getAttribute('id');
        const l = (id && wrapper.querySelector(`label[for="${id}"]`)) || input.closest('label') || input.parentElement.querySelector('label');
        return text(l) || input.getAttribute('value') || '';
      }).filter(Boolean);
      if (isRadio) {
        fieldRow(label, typeCell('radio', wrapper, groupInputs[0], name, ''), optionLabels.join(', '));
      } else {
        groupInputs.forEach((input, i) => {
          const n = input.getAttribute('name');
          fieldRow(optionLabels[i] || label, typeCell('checkbox', wrapper, input, n ? `${n}${groupInputs.length > 1 ? `-${i + 1}` : ''}` : '', ''), '');
        });
      }
      return;
    }

    const control = wrapper.querySelector('input:not([type="hidden"]):not([type="button"]):not([type="submit"]), select, textarea');
    if (!control) return;
    const id = control.getAttribute('id');
    const labelEl = (id && wrapper.querySelector(`label[for="${id}"]`)) || wrapper.querySelector('label, legend');
    const label = text(labelEl);
    const type = fieldType(control, wrapper, label);
    const name = control.getAttribute('name') || '';
    const placeholder = control.tagName !== 'SELECT' ? (control.getAttribute('placeholder') || '').trim() : '';
    let options = '';
    if (type === 'select') options = selectOptions(control);
    if (type === 'file') options = (control.getAttribute('accept') || '').split(',').map((s) => s.trim()).filter(Boolean).join(', ');
    fieldRow(label, typeCell(type, wrapper, control, name, placeholder), options);
  };

  const walk = (container, parentIsWizard) => {
    [...container.children].forEach((child) => {
      if (isHidden(child)) return;
      const tag = child.tagName.toLowerCase();
      if (tag === 'legend' || tag === 'label' && container.matches('fieldset')) return;
      if (child.matches('ul.wizard-menu-items')) return;
      if (child.matches('.wizard-button-wrapper')) { handleButtons(child); return; }
      if (child.matches('.button-wrapper')) { handleButtons(child); return; }
      if (child.matches('.heading-wrapper')) {
        const h = child.querySelector('h1, h2, h3, h4, h5, h6');
        if (!h) return;
        const heading = document.createElement(h.tagName.toLowerCase());
        heading.textContent = text(h);
        noteRow([heading]);
        return;
      }
      if (child.matches('.plain-text-wrapper, .text-wrapper:not(:has(input, select, textarea))')) {
        const ps = [...child.querySelectorAll('p')];
        const nodes = ps.length ? ps.map((p) => {
          const np = document.createElement('p');
          np.innerHTML = p.innerHTML;
          return np;
        }) : (text(child) ? [Object.assign(document.createElement('p'), { textContent: text(child) })] : []);
        noteRow(nodes);
        return;
      }
      if (tag === 'fieldset' && child.matches('.panel-wrapper')) {
        if (child.matches('.wizard')) { walk(child, true); return; }
        if (parentIsWizard) {
          const legend = child.querySelector(':scope > legend');
          const name = text(legend) || child.getAttribute('name') || `Step ${cells.filter((c) => c[0] === 'Step').length + 1}`;
          cells.push(['Step', name, '']);
          inStep = true;
          walk(child, false);
          return;
        }
        walk(child, false);
        return;
      }
      if (child.matches('.field-wrapper, .radio-group-wrapper, .checkbox-group-wrapper')) {
        handleField(child);
        return;
      }
      if (child.querySelector('.field-wrapper, fieldset')) walk(child, parentIsWizard);
    });
  };

  walk(form, false);

  if (settings.submit) cells.push(['Submit', settings.submit, '']);
  if (settings.back) cells.push(['Back', settings.back, '']);
  if (settings.next) cells.push(['Next', settings.next, '']);
  if (settings.stepLabel && inStep) cells.push(['Step label', settings.stepLabel, '']);

  const action = form.getAttribute && form.getAttribute('data-action');
  if (usable(action)) {
    const a = document.createElement('a');
    a.href = action.trim();
    a.textContent = action.trim();
    cells.push(['Action', a, '']);
  }
  const redirect = form.getAttribute && form.getAttribute('data-redirect-url');
  if (usable(redirect)) {
    const a = document.createElement('a');
    a.href = redirect.trim();
    a.textContent = redirect.trim();
    cells.push(['Redirect', a, '']);
  }
  const thanks = form.getAttribute && form.getAttribute('data-thank-you-msg');
  if (usable(thanks)) {
    const p = document.createElement('p');
    p.textContent = thanks.trim();
    cells.push(['Thank you', p, '']);
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'application-form', cells });
  // Replace only the source form block, so a broad match (e.g. all of <main>) keeps its
  // section structure and section markers.
  const target = form.closest('.block') || (form !== element ? form : element);
  (element.contains(target) ? target : element).replaceWith(block);
}
