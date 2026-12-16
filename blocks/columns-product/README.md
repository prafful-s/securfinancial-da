# columns-product

Custom **columns** block. Purpose: side-by-side product columns (card image, product name, tagline, benefit list, CTA) and the key-facts strip (bold label over value).

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: a standard columns table: each row is a set of columns, all rows with the same number of cells. A cell holds an optional image, heading, text, bullet list and CTA link (bold for a button); an image inside a text cell is shown above the text. A cell holding only an image becomes an image column beside the text cell (single product row). For the key-facts strip each cell is a bold label paragraph followed by the value.

## Supported variations

| Variation | Option class |
| --- | --- |
| Dark | `dark` |

## Universal Editor fields

N/A (Document Authoring project)

## Example table

| columns-product | | | |
| --- | --- | --- | --- |
| (card image) / ### SecurFinancial GOLD / Free withdrawal all over the world. / - No annual fee for 3 transactions ... / **[Learn More](/en/credit-cards/credit-card-gold)** | (card image) / ### SecurFinancial PREMIUM / ... |  |  |
| **Introductory APR** / 0% for 15 billing cycles | **Standard APR** / 13.99% - 23.99% variable | **Annual Fee** / $0 | **Balance Transfer Fee** / 3% of each transaction (min $10) |

## Notes

Use for product or fact columns. For boxed account cards without images use cards-account; for an image + text teaser use columns-teaser. The dark option is a colour-scheme hook only (custom properties --columns-product-dark-background / --columns-product-dark-text); the design pass sets the actual colours.
