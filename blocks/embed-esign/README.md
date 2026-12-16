# embed-esign

Custom **embed** block. Purpose: full-width Adobe Acrobat Sign signing form embedded in a lazily loaded iframe.

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: first row: the link to the signing form (an Adobe Acrobat Sign web form / esignWidget URL; a bare URL or `URL | <link>` also works). Optional rows: `Height | <number>` (pixels, or a value with px/vh/rem, default 800px; capped at 85vh on mobile) and `Title | <text>` (accessible iframe title, default 'Sign document'). The frame loads when the block nears the viewport; until it has loaded the link is shown as an 'opens in a new window' fallback.

## Supported variations

No variations.

## Universal Editor fields

N/A (Document Authoring project)

## Example table

| embed-esign | |
| --- | --- |
| [Sign the name change request](https://adobe.na1.adobesign.com/public/esignWidget?wid=...) | |
| Height | 900 |
| Title | Name change request - Adobe Acrobat Sign |

## Notes

- Content-Security-Policy: if the site sets a CSP (in `head.html` or via response headers), the signing service origin, e.g. `https://*.adobesign.com` and `https://*.echosign.com`, must be listed in `frame-src` (or `child-src`), otherwise the browser blocks the frame and only the fallback link is shown.
- Only `http:`/`https:` links are embedded; anything else renders nothing.
- The iframe is not sandboxed, because Acrobat Sign needs scripts, forms, popups and its own origin storage to complete a signature. Only embed URLs from trusted signing services.
- The frame is created when the block is within 200px of the viewport and also carries `loading="lazy"`.
