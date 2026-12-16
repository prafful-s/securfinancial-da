/* eslint-disable */
/* global WebImporter */
/**
 * Parser: embed-esign.
 * Source: /en/settings/sign-name-change-request — an `.iframe` block holding the Adobe Acrobat Sign
 * esignWidget <iframe>.
 * Table (Embed convention, blocks/embed-esign/README.md): one row with a single cell holding the
 * URL of the signing form. Height and title use the block defaults.
 */
export default function parse(element, { document }) {
  const iframe = element.matches('iframe') ? element : element.querySelector('iframe');
  const src = iframe ? iframe.getAttribute('src') || iframe.getAttribute('data-src') : '';
  const block = element.closest('.iframe.block') || element.querySelector('.iframe.block') || element;

  const cells = [];
  if (src) {
    const link = document.createElement('a');
    link.href = src;
    link.textContent = src;
    cells.push([link]);
  }

  const table = WebImporter.Blocks.createBlock(document, { name: 'embed-esign', cells });
  (element.contains(block) || element === block ? block : element).replaceWith(table);
}
