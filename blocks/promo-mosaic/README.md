# promo-mosaic

Custom **custom** block. Purpose: homepage mosaic: a tall feature promo tile with an email lead-capture form on the left, two smaller image + text promo tiles stacked on the right.

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: one row per tile, in reading order. The first tile is the tall feature tile (image above text); every following tile sits in the right-hand column with the image beside the text. A tile row has an image cell and a content cell (heading, text, link); put the image cell first for image-left or last for image-right. A single-cell row holding both an image and text also works (image goes first). An `Email capture | <placeholder> | <button label> | <success message or link>` row adds an email form to the tile above it: with a link in the 4th cell the visitor is sent there with ?email=<value>, otherwise the success message (default provided) is shown inline.

## Supported variations

No variations.

## Universal Editor fields

N/A (Document Authoring project)

## Example table

| promo-mosaic | | | |
| --- | --- | --- | --- |
| (image) | ## Mortgage Loans / Get a SecurFinancial awesome mortgage offer to buy the house you dream of. Write down your email to get special offer! |  |  |
| Email capture | me@adobetest.com | Get offer | Thank you! We will email your offer shortly. |
| ## Credit Cards / SecurFinancial connects you to local dealers ... / [Learn More](/en/credit-cards) | (image) |  |  |
| (image) | ## Savings Accounts / Open one of our most popular savings accounts today. / [Learn More](/en/accounts) |  |  |

## Notes

Use for an asymmetric 1 + N promo mosaic. For an even grid of promo cards use cards; for a single image + text teaser use columns-teaser. The email form submits client-side and dispatches a `promo-mosaic:submit` CustomEvent (detail.email) for analytics.
