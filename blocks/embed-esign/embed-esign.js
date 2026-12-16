/**
 * Embed eSign block: an Adobe Acrobat Sign (or other e-signature) web form in an iframe.
 * Rows (first cell, case-insensitive):
 *   - a row holding the link (or bare URL) to the signing form, e.g. an Adobe Sign
 *     "esignWidget" URL; a "URL" | <link> row works too
 *   - "Height" | <number, px or vh>: optional frame height (default 800px)
 *   - "Title" | <text>: optional accessible frame title (default "Sign document")
 * The iframe is created lazily when the block nears the viewport. Until then (and if the
 * frame can not load) the authored link stays visible as a fallback.
 */

import { toClassName } from '../../scripts/aem.js';

const DEFAULT_TITLE = 'Sign document';

function readUrl(cell) {
  const raw = cell.querySelector('a')?.href || cell.textContent.trim();
  try {
    const url = new URL(raw, window.location.href);
    return ['https:', 'http:'].includes(url.protocol) ? url : null;
  } catch {
    return null;
  }
}

function parseHeight(value) {
  const v = value.trim().toLowerCase();
  if (/^\d+(\.\d+)?$/.test(v)) return `${v}px`;
  if (/^\d+(\.\d+)?(px|vh|svh|dvh|rem|em)$/.test(v)) return v;
  return '';
}

function parseBlock(block) {
  const config = { url: null, height: '', title: '' };
  [...block.children].forEach((row) => {
    const cells = [...row.children];
    if (!cells.length) return;
    const key = toClassName(cells[0].textContent);
    if (cells.length > 1 && key === 'height') config.height = parseHeight(cells[1].textContent);
    else if (cells.length > 1 && key === 'title') config.title = cells[1].textContent.trim();
    else if (!config.url) {
      config.url = readUrl(cells[cells.length - 1]) || readUrl(cells[0]);
    }
  });
  return config;
}

function buildFrame(config) {
  const iframe = document.createElement('iframe');
  iframe.className = 'embed-esign-frame';
  iframe.src = config.url.href;
  iframe.title = config.title || DEFAULT_TITLE;
  iframe.loading = 'lazy';
  iframe.allow = 'clipboard-write; fullscreen';
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  return iframe;
}

export default function decorate(block) {
  const config = parseBlock(block);
  block.textContent = '';
  if (!config.url) return;
  if (config.height) block.style.setProperty('--embed-esign-height', config.height);

  const frameWrap = document.createElement('div');
  frameWrap.className = 'embed-esign-frame-wrapper';

  const fallback = document.createElement('p');
  fallback.className = 'embed-esign-fallback';
  const link = document.createElement('a');
  link.href = config.url.href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = `${config.title || DEFAULT_TITLE} (opens in a new window)`;
  fallback.append(link);
  frameWrap.append(fallback);
  block.append(frameWrap);

  const load = () => {
    if (block.classList.contains('embed-esign-loaded')) return;
    const iframe = buildFrame(config);
    iframe.addEventListener('load', () => block.classList.add('embed-esign-ready'));
    frameWrap.append(iframe);
    block.classList.add('embed-esign-loaded');
  };

  if (!('IntersectionObserver' in window)) {
    load();
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      observer.disconnect();
      load();
    }
  }, { rootMargin: '200px' });
  observer.observe(block);
}
