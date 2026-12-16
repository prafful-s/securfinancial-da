/* eslint-disable */
/* global WebImporter */
/**
 * Parser: application-form.
 * Source: rendered AEM adaptive-form blocks. Multi-step wizards (.new-account /
 * .application-form / .loan-preapproval-form) -> form > heading-wrapper, fieldset.wizard
 * with step fieldsets (legend + field-wrapper divs), wizard-button-wrapper. Single-step
 * service forms (.set-up-auto-save / .transfer-funds / .insurance / .add-external /
 * .name-change-request / .child-account-application) -> form > heading-wrapper,
 * fieldset.panel-wrapper (no Step rows), button-wrapper.
 * set-up-auto-save and transfer-funds emit `application-form (narrow)`.
 * Account-access forms (.sign-in / .create-account) emit `application-form (unboxed)`; the
 * block's content after the <form> (sign-in "or" divider + Create an account link) becomes
 * the `Footer | <rich text>` settings row, with site links made site-relative.
 * The parser may be handed the block itself or a wrapper (section, <main>); it locates
 * the form block inside and replaces only that block element.
 * Table (see blocks/application-form/README.md):
 *   intro (one cell)            e.g. ## New Account
 *   Step | <step name>
 *   <label> | <type, modifiers> | <options>
 *   note (one cell)             in-step help / consent paragraph
 *   Submit | Back | Next | Step label | Action | Redirect | Thank you  settings rows
 * Hidden config divs (style="display: none;" / [hidden], e.g. .insurance-config,
 * .add-external-config) and the heading wrapper's duplicate hidden <label> are dropped.
 */

const US_STATES = ['AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'HI', 'ID', 'IL',
  'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH',
  'NJ', 'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT',
  'VA', 'WA', 'WV', 'WI', 'WY'];

// Source block classes that hold this form (page-templates.json instances).
const BLOCK_SELECTOR = ['.application-form.block', '.loan-preapproval-form.block', '.new-account.block',
  '.child-account-application.block', '.set-up-auto-save.block', '.transfer-funds.block',
  '.insurance.block', '.add-external.block', '.name-change-request.block',
  '.sign-in.block', '.create-account.block'].join(', ');
// Source blocks rendered as the compact card (block-context variants.json: `narrow`).
const NARROW_SELECTOR = '.set-up-auto-save, .transfer-funds';
// Source blocks rendered without the white panel (block-context variants.json: `unboxed`).
const UNBOXED_SELECTOR = '.sign-in, .create-account';
const SOURCE_HOST = /^https?:\/\/securfinancial\.adobedemosystem\.com(?=\/|$)/i;

function isHidden(el) {
  return /display\s*:\s*none/i.test(el.getAttribute('style') || '') || el.hidden === true;
}

function text(el) {
  return el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
}

function isHalf(el) {
  return [...el.classList].some((c) => /^col-(?:(?:xs|sm|md|lg|xl)-)?6$/.test(c));
}

function isThird(el) {
  return [...el.classList].some((c) => /^col-(?:(?:xs|sm|md|lg|xl)-)?4$/.test(c));
}

function isReadonly(wrapper, control) {
  return wrapper.getAttribute('data-readonly') === 'true'
    || (control && (control.hasAttribute('readonly') || control.hasAttribute('disabled')));
}

function isToggle(wrapper, control) {
  return control.getAttribute('role') === 'switch'
    || /(?:^|\s|-)(?:toggle|switch)(?:-wrapper)?(?:\s|$)/i.test(wrapper.className);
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
  if (t === 'checkbox' && isToggle(wrapper, control)) return 'toggle';
  if (['email', 'tel', 'number', 'date', 'checkbox', 'radio', 'file', 'password'].includes(t)) return t;
  // A label that asks for ISO dates (insurance "Birth date(YYYY-MM-DD)") cannot use the
  // MM/DD/YYYY date mask; the README says to author it as text with that placeholder.
  if (/yyyy-mm-dd/i.test(label)) return 'text';
  const name = (control.getAttribute('name') || '').toLowerCase();
  const hint = `${name} ${label.toLowerCase()} ${wrapper.className.toLowerCase()}`;
  const placeholder = (control.getAttribute('placeholder') || '').toUpperCase();
  if (/\bssn\b|social security/.test(hint)) return 'ssn';
  if (/^mm\/dd\/yyyy$/i.test(placeholder) || /date ?of ?birth|dateofbirth|\bdob\b|date\b/.test(hint)) return 'date';
  if (/e-?mail/.test(hint)) return 'email';
  if (/phone|mobile|\btel\b/.test(hint)) return 'tel';
  return 'text';
}

function typeCell(type, wrapper, control, name, placeholder, extra = {}) {
  const tokens = [type];
  if (isHalf(wrapper)) tokens.push('half');
  else if (isThird(wrapper)) tokens.push('third');
  if (isRequired(wrapper, control)) tokens.push('required');
  if (control && isReadonly(wrapper, control)) tokens.push('readonly');
  if (name) tokens.push(`name=${name}`);
  if (placeholder) tokens.push(`placeholder=${placeholder}`);
  if (extra.value) tokens.push(`value=${extra.value}`);
  const ac = control && (control.getAttribute('autocomplete') || '').trim().toLowerCase();
  if (ac && ac !== 'off' && ac !== 'on') tokens.push(`autocomplete=${ac}`);
  return tokens.join(', ');
}

/** Pre-filled value of a single control, for the `value=` modifier ('' when none). */
function presetValue(type, control) {
  if (type === 'checkbox' || type === 'toggle') return control.hasAttribute('checked') ? 'on' : '';
  if (type === 'select') {
    const opt = [...control.querySelectorAll('option')].find((o) => o.hasAttribute('selected'));
    const v = opt ? (opt.getAttribute('value') || '').trim() : '';
    return v && !/^select\b/i.test(v) && !/^select\b/i.test(text(opt)) ? text(opt) : '';
  }
  if (type === 'file') return '';
  const v = control.tagName === 'TEXTAREA' ? control.textContent : control.getAttribute('value');
  return (v || '').replace(/\s+/g, ' ').trim();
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

/** Rich-text footer from the unboxed block's visible content after the form. */
function footerCell(block, form, document) {
  const nodes = [];
  const container = form.parentElement && block.contains(form.parentElement) ? form.parentElement : block;
  let sib = form.nextElementSibling;
  if (form === block || !container.contains(form)) sib = null;
  for (; sib; sib = sib.nextElementSibling) {
    if (isHidden(sib)) continue;
    // Text runs ("or") and links, in document order; drop empty decoration.
    sib.querySelectorAll('*').forEach((n) => { if (isHidden(n)) n.remove(); });
    const walker = [sib, ...sib.querySelectorAll('*')];
    walker.forEach((n) => {
      if (n.tagName === 'A') {
        const a = document.createElement('a');
        a.href = (n.getAttribute('href') || '').trim().replace(SOURCE_HOST, '') || '/';
        a.textContent = text(n);
        if (a.textContent) nodes.push(a);
        return;
      }
      if (n.closest('a')) return;
      [...n.childNodes].filter((c) => c.nodeType === 3).forEach((c) => {
        const t = c.textContent.replace(/\s+/g, ' ').trim();
        if (t) nodes.push(t);
      });
    });
  }
  if (!nodes.length) return null;
  const cell = document.createElement('div');
  nodes.forEach((n) => {
    const p = document.createElement('p');
    p.append(n);
    cell.append(p);
  });
  return cell;
}

/** The source form block: the element itself, the block inside a wrapper, or the form's block. */
function findBlock(element) {
  if (element.matches && element.matches(BLOCK_SELECTOR)) return element;
  const inner = element.querySelector(BLOCK_SELECTOR);
  if (inner) return inner;
  // Handed the <form> itself (sign-in pageInstances selector): use its account-access block.
  const own = element.closest && element.closest(UNBOXED_SELECTOR);
  if (own && own.matches(BLOCK_SELECTOR)) return own;
  const form = element.querySelector('form');
  const outer = form && form.closest('.block');
  return outer && element.contains(outer) ? outer : null;
}

export default function parse(element, { document }) {
  const sourceBlock = findBlock(element);
  const scope = sourceBlock || element;
  const form = scope.querySelector('form') || scope;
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

  const groupLegend = (wrapper) => wrapper.querySelector(':scope > legend, :scope > label.field-label');
  // A legend-less checkbox/radio group whose question is the preceding plain-text paragraph
  // (name change request: "What is the reason ...?"): the question becomes the group label.
  const questionFor = (plain) => {
    const next = plain.nextElementSibling;
    if (!next || isHidden(next) || !next.matches('.checkbox-group-wrapper, .radio-group-wrapper')) return '';
    if (text(groupLegend(next)) || plain.querySelectorAll('p').length > 1) return '';
    return text(plain);
  };
  let pendingLabel = '';

  const handleField = (wrapper) => {
    const carriedLabel = pendingLabel;
    pendingLabel = '';
    // Radio / checkbox groups
    const groupInputs = [...wrapper.querySelectorAll('input[type="radio"], input[type="checkbox"]')];
    if (wrapper.matches('.radio-group-wrapper, .checkbox-group-wrapper') || groupInputs.length > 1) {
      const legend = groupLegend(wrapper);
      const label = text(legend) || carriedLabel;
      const name = groupInputs[0] ? groupInputs[0].getAttribute('name') : '';
      const isRadio = groupInputs.some((i) => i.type === 'radio');
      const optionLabels = groupInputs.map((input) => {
        const holder = input.closest('.checkbox-wrapper, .radio-wrapper');
        const own = holder && wrapper.contains(holder) ? holder.querySelector('label') : null;
        const id = input.getAttribute('id');
        const l = own || (id && wrapper.querySelector(`label[for="${id}"]`)) || input.closest('label') || input.parentElement.querySelector('label');
        return text(l) || input.getAttribute('value') || '';
      }).filter(Boolean);
      const checkedLabels = groupInputs.map((input, i) => (input.hasAttribute('checked') ? optionLabels[i] : ''))
        .filter(Boolean);
      const layout = (wrapper.className.match(/\b(cards|inline)\b/) || [])[1];
      if (isRadio) {
        fieldRow(label, typeCell('radio', wrapper, groupInputs[0], name, ''), optionLabels.join(', '));
      } else if (wrapper.matches('.checkbox-group-wrapper')) {
        // Checkbox group -> one `checkboxes` field (submitted as an array of ticked values).
        const groupName = wrapper.getAttribute('name') || (name || '').replace(/_.*$/, '');
        let type = typeCell('checkboxes', wrapper, null, groupName, '', { value: checkedLabels.join(', ') });
        if (layout) type = type.replace(/^checkboxes/, `checkboxes, ${layout}`);
        fieldRow(label, type, optionLabels.join(', '));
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
    let placeholder = control.tagName !== 'SELECT' ? (control.getAttribute('placeholder') || '').trim() : '';
    if (type === 'text' && /yyyy-mm-dd/i.test(label)) placeholder = 'YYYY-MM-DD';
    let options = '';
    if (type === 'select') options = selectOptions(control);
    if (type === 'file') options = (control.getAttribute('accept') || '').split(',').map((s) => s.trim()).filter(Boolean).join(', ');
    fieldRow(label, typeCell(type, wrapper, control, name, placeholder, { value: presetValue(type, control) }), options);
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
        const question = questionFor(child);
        if (question) { pendingLabel = question; return; }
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

  const unboxed = sourceBlock && sourceBlock.matches(UNBOXED_SELECTOR);
  if (unboxed && form !== sourceBlock) {
    const footer = footerCell(sourceBlock, form, document);
    if (footer) cells.push(['Footer', footer, '']);
  }

  const narrow = sourceBlock && sourceBlock.matches(NARROW_SELECTOR);
  let name = 'application-form';
  if (narrow) name = 'application-form (narrow)';
  else if (unboxed) name = 'application-form (unboxed)';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  // Replace only the source form block, so a broad match (e.g. a section or all of <main>)
  // keeps its section structure, section markers and any surrounding content.
  const target = sourceBlock || form.closest('.block') || (form !== element ? form : element);
  // Source samples disagree on the root (create-account: wrapper > block, 1 child; sign-in:
  // the bare <form>, 2 children). findBlock() normalises both to the block, the Footer row is
  // conditional, and an unboxed block handed its inner <form> is replaced whole so the source
  // "or / Create an account" links (now in the Footer row) are not left behind.
  const whole = element.contains(target) || (unboxed && target.contains(element));
  (whole ? target : element).replaceWith(block);
}
