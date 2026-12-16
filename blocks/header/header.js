// media query match that indicates desktop width
const isDesktop = window.matchMedia('(width >= 900px)');

/**
 * Fetches the nav fragment. Metadata-independent dual fetch:
 * /content/nav.plain.html (local preview) first, then /nav.plain.html (DA/EDS).
 * @returns {Promise<{html: string, url: string}|null>}
 */
async function fetchNav() {
  let resp = await fetch('/content/nav.plain.html');
  if (!resp.ok) resp = await fetch('/nav.plain.html');
  if (!resp.ok) return null;
  return { html: await resp.text(), url: resp.url };
}

/**
 * Resolves relative image paths against the fragment URL so they work on any page depth.
 * @param {Element} root fragment root
 * @param {string} baseUrl url the fragment was fetched from
 */
function resolveImages(root, baseUrl) {
  root.querySelectorAll('img[src]').forEach((img) => {
    const src = img.getAttribute('src');
    if (!/^(https?:|data:|\/)/.test(src)) img.src = new URL(src, baseUrl).href;
  });
}

/**
 * Returns the site-relative path of the current page (local /content prefix removed).
 * @returns {string}
 */
function currentPath() {
  return window.location.pathname.replace(/^\/content(?=\/)/, '').replace(/\.html$/, '').replace(/\/index$/, '/') || '/';
}

function closeLangMenus(nav, except = null) {
  nav.querySelectorAll('.nav-lang.open').forEach((lang) => {
    if (lang === except) return;
    lang.classList.remove('open');
    lang.querySelector('.nav-lang-button').setAttribute('aria-expanded', 'false');
  });
}

function closeSearch(nav) {
  const overlay = nav.querySelector('.nav-search-overlay.open');
  if (!overlay) return;
  overlay.classList.remove('open');
}

/**
 * Opens / closes the mobile menu
 * @param {Element} nav nav element
 * @param {boolean|null} forceExpanded force state
 */
function toggleMenu(nav, forceExpanded = null) {
  const expanded = forceExpanded !== null ? !forceExpanded : nav.getAttribute('aria-expanded') === 'true';
  const button = nav.querySelector('.nav-hamburger button');
  nav.setAttribute('aria-expanded', expanded ? 'false' : 'true');
  document.body.style.overflowY = (!expanded && !isDesktop.matches) ? 'hidden' : '';
  if (button) button.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
  if (expanded) closeLangMenus(nav);
}

/**
 * Makes a background-only image paragraph (a paragraph holding just an image)
 * the background of its section.
 * @param {Element} section nav section
 */
function applyBackgroundImage(section) {
  [...section.querySelectorAll(':scope p, :scope > div > p')].forEach((p) => {
    const img = p.querySelector('img');
    if (img && !p.textContent.trim() && p.children.length <= 1 && p.previousElementSibling) {
      section.style.backgroundImage = `url("${img.currentSrc || img.src}")`;
      p.remove();
    }
  });
}

/**
 * Builds the language switcher from a list of links.
 * Each item: <a href><strong>Language</strong> <em>CODE</em></a>
 * @param {Element} list ul element
 * @returns {Element}
 */
function buildLangSwitcher(list) {
  const wrap = document.createElement('div');
  wrap.className = 'nav-lang';
  const items = [...list.querySelectorAll(':scope > li')];
  const pageLang = (document.documentElement.lang || 'en').toLowerCase();
  const codeOf = (li) => (li.querySelector('em')?.textContent || li.textContent).trim();
  const current = items.find((li) => codeOf(li).toLowerCase() === pageLang) || items[0];

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'nav-lang-button';
  button.setAttribute('aria-haspopup', 'listbox');
  button.setAttribute('aria-expanded', 'false');
  button.textContent = current ? codeOf(current) : '';

  list.className = 'nav-lang-menu';
  list.setAttribute('role', 'listbox');
  items.forEach((li) => {
    li.className = 'nav-lang-item';
    li.setAttribute('role', 'option');
    li.setAttribute('aria-selected', li === current ? 'true' : 'false');
    li.querySelector('strong')?.classList.add('nav-lang-name');
    li.querySelector('em')?.classList.add('nav-lang-code');
  });

  button.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = !wrap.classList.contains('open');
    wrap.classList.toggle('open', open);
    button.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  wrap.append(button, list);
  return wrap;
}

let searchIndex;
async function loadSearchIndex() {
  if (searchIndex) return searchIndex;
  try {
    const resp = await fetch('/query-index.json');
    const json = resp.ok ? await resp.json() : { data: [] };
    searchIndex = Array.isArray(json.data) ? json.data : [];
  } catch (e) {
    searchIndex = [];
  }
  return searchIndex;
}

/**
 * Builds the search trigger + modal overlay.
 * @param {string} placeholder placeholder copy from the nav fragment
 * @returns {Element}
 */
function buildSearch(placeholder) {
  const iconSrc = `${window.hlx?.codeBasePath || ''}/icons/search.svg`;
  const wrap = document.createElement('div');
  wrap.className = 'nav-search';
  wrap.innerHTML = `
    <button type="button" class="nav-search-trigger" aria-label="Open search" aria-haspopup="dialog">
      <span class="icon icon-search"></span>
    </button>
    <div class="nav-search-overlay">
      <div class="nav-search-panel">
        <div class="nav-search-box">
          <input type="search" class="nav-search-input">
          <span class="icon icon-search"><img src="${iconSrc}" alt="" width="18" height="18"></span>
          <ul class="nav-search-results"></ul>
        </div>
      </div>
    </div>`;
  const trigger = wrap.querySelector('.nav-search-trigger');
  const overlay = wrap.querySelector('.nav-search-overlay');
  const input = wrap.querySelector('.nav-search-input');
  const results = wrap.querySelector('.nav-search-results');
  input.placeholder = placeholder;
  input.setAttribute('aria-label', placeholder);

  trigger.addEventListener('click', () => {
    overlay.classList.add('open');
    input.focus();
  });
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.classList.remove('open');
  });
  input.addEventListener('input', async () => {
    const term = input.value.trim().toLowerCase();
    results.textContent = '';
    if (term.length < 2) return;
    const index = await loadSearchIndex();
    index
      .filter((row) => `${row.title || ''} ${row.description || ''}`.toLowerCase().includes(term))
      .slice(0, 10)
      .forEach((row) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = row.path;
        a.textContent = row.title || row.path;
        li.append(a);
        results.append(li);
      });
  });
  return wrap;
}

/**
 * Decorates the tools section: search placeholder paragraph, CTA link, language list.
 * @param {Element} tools nav tools section
 */
function decorateTools(tools) {
  const content = document.createDocumentFragment();
  [...tools.querySelectorAll('p, ul')].forEach((el) => {
    if (el.tagName === 'UL') {
      content.append(buildLangSwitcher(el));
    } else if (el.querySelector('a')) {
      const link = el.querySelector('a');
      link.className = 'nav-cta';
      content.append(link);
    } else if (el.textContent.trim()) {
      content.append(buildSearch(el.textContent.trim()));
    }
  });
  tools.textContent = '';
  tools.append(content);
}

/**
 * loads and decorates the header, mainly the nav
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  const fragment = await fetchNav();
  if (!fragment) return;

  const parsed = document.createElement('div');
  parsed.innerHTML = fragment.html;
  resolveImages(parsed, fragment.url);

  block.textContent = '';
  const nav = document.createElement('nav');
  nav.id = 'nav';
  const sections = [...parsed.children].filter((el) => el.tagName === 'DIV');
  const names = sections.length > 3 ? ['ribbon', 'brand', 'sections', 'tools'] : ['brand', 'sections', 'tools'];
  sections.forEach((section, i) => {
    if (names[i]) section.classList.add(`nav-${names[i]}`);
    nav.append(section);
  });

  const ribbon = nav.querySelector('.nav-ribbon');
  if (ribbon) applyBackgroundImage(ribbon);

  const navSections = nav.querySelector('.nav-sections');
  if (navSections) {
    const path = currentPath();
    navSections.querySelectorAll(':scope > ul > li > a, :scope > div > ul > li > a').forEach((a) => {
      if (new URL(a.href, window.location).pathname === path) a.setAttribute('aria-current', 'page');
    });
  }

  const navTools = nav.querySelector('.nav-tools');
  if (navTools) decorateTools(navTools);

  // hamburger for mobile
  const hamburger = document.createElement('div');
  hamburger.classList.add('nav-hamburger');
  hamburger.innerHTML = `<button type="button" aria-controls="nav" aria-label="Open navigation">
      <span class="nav-hamburger-icon"></span>
    </button>`;
  hamburger.addEventListener('click', () => toggleMenu(nav));
  nav.querySelector('.nav-brand')?.before(hamburger);
  nav.setAttribute('aria-expanded', 'false');

  // close popups on outside click / Escape
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-lang')) closeLangMenus(nav);
  });
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Escape') return;
    closeLangMenus(nav);
    closeSearch(nav);
    if (!isDesktop.matches && nav.getAttribute('aria-expanded') === 'true') {
      toggleMenu(nav, false);
      hamburger.querySelector('button').focus();
    }
  });

  // reset state when crossing the desktop breakpoint
  isDesktop.addEventListener('change', () => {
    toggleMenu(nav, false);
    closeLangMenus(nav);
    closeSearch(nav);
  });

  const navWrapper = document.createElement('div');
  navWrapper.className = 'nav-wrapper';
  if (ribbon) navWrapper.append(ribbon);
  navWrapper.append(nav);
  block.append(navWrapper);
}
