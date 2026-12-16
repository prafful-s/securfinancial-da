# columns-account-overview

Custom **columns** block. Purpose: dashboard account strip: balance label and amount, quick-action links, the payment card image and card action links side by side.

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: one row per strip, one cell per column (typically four). Each cell is recognised by its content: a cell with a heading is the balance (a label paragraph such as **Balance** plus the amount as a heading, e.g. # $12,920.00); a cell holding only links is an action list (one link per paragraph or a bullet list; links render as text links with a chevron even if authored bold/italic as buttons); a cell holding only an image is the card image; any other cell is plain text. Desktop shows one column per cell; below 900px a four-cell strip with a card image shows two columns (balance over quick actions, card image over card actions).

## Supported variations

No variations.

## Universal Editor fields

N/A (Document Authoring project)

## Example table

| columns-account-overview | | | |
| --- | --- | --- | --- |
| **Balance**<br># $12,920.00 | [Transfer Funds](/en/dashboard/transfer-funds)<br>[Set up auto save](/en/dashboard/auto-save) | (card image) | [Block card](#)<br>[Pay off the card](#)<br>[Card settings](#) |

## Notes

Put each link in its own paragraph (or a bullet list) so the cell is read as an action list. Only same-origin, non-SVG images are re-optimized; others keep the authored picture.
