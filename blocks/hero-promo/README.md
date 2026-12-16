# hero-promo

Custom **hero** block. Purpose: full-width promo banner over a background image: heading, text, bullet list and CTA beside a product image or photo.

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: row 1 (optional): a single cell with only the background image. Row 2: two cells, one holding only the product image or photo and one holding the heading, text, optional bullet list and CTA link (bold the link for a button). Cell order does not matter; the image side is set by the option. Without an image cell the content spans the full width.

## Supported variations

| Variation | Option class |
| --- | --- |
| Image Left | `image-left` |
| CTA Right (text left, CTA right in a single-row banner over the background image; no product image) | `cta-right` |

## Universal Editor fields

N/A (Document Authoring project)

## Example table

| hero-promo | |
| --- | --- |
| (background image) |  |
| (product image) | ## SecurFinancial Basic / $200 cash back from online transactions per 3 months. / - Secure - No annual fee - Insurance discount / **[Learn More](/en/credit-cards/credit-card-basic)** |

## Notes

Use for a banner with a background image plus a separate product image. For a plain image + text teaser without a background use columns-teaser. The home-loan opening banner shows its photo on the left in the source, so import it with the image-left option.
