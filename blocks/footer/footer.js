/**
 * Fetches the footer fragment.
 * Metadata-independent: /content first (local preview), then the site root (DA/EDS).
 * @returns {Promise<{html: string, baseUrl: string}|null>}
 */
async function fetchFooterFragment() {
  let resp = await fetch('/content/footer.plain.html');
  if (!resp.ok) resp = await fetch('/footer.plain.html');
  if (!resp.ok) return null;
  return { html: await resp.text(), baseUrl: resp.url };
}

/**
 * Resolves relative media URLs against the fragment URL so they work on any page depth.
 * @param {Element} root Fragment root
 * @param {string} baseUrl URL the fragment was fetched from
 */
function resolveMediaUrls(root, baseUrl) {
  const isRelative = (value) => value && !/^([a-z]+:|\/\/|\/|data:)/i.test(value.trim());
  root.querySelectorAll('img[src]').forEach((img) => {
    const src = img.getAttribute('src');
    if (isRelative(src)) img.src = new URL(src, baseUrl).href;
  });
  root.querySelectorAll('source[srcset]').forEach((source) => {
    const srcset = source.getAttribute('srcset');
    if (isRelative(srcset)) source.srcset = new URL(srcset, baseUrl).href;
  });
}

/**
 * Splits a fragment section into a content column and a link-list column.
 * Lists (ul/ol) become the navigation column; everything else stays in the content column.
 * @param {Element} section Top-level fragment section
 * @returns {Element} Rendered row
 */
function buildSectionRow(section) {
  const row = document.createElement('div');
  row.className = 'footer-row';

  const content = document.createElement('div');
  content.className = 'footer-content';
  const nav = document.createElement('nav');
  nav.className = 'footer-links';
  nav.setAttribute('aria-label', 'Footer');

  [...section.children].forEach((child) => {
    if (child.matches('ul, ol')) nav.append(child);
    else content.append(child);
  });

  content.querySelectorAll('p').forEach((p) => {
    if (p.querySelector('img, picture') && !p.textContent.trim()) p.classList.add('footer-logo');
  });

  if (content.children.length) row.append(content);
  if (nav.children.length) row.append(nav);
  return row;
}

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  const fragment = await fetchFooterFragment();
  block.textContent = '';
  if (!fragment) return;

  const source = document.createElement('div');
  source.innerHTML = fragment.html;
  resolveMediaUrls(source, fragment.baseUrl);

  const footer = document.createElement('div');
  [...source.children].forEach((section) => {
    if (section.tagName === 'DIV') footer.append(buildSectionRow(section));
  });

  block.append(footer);
}
