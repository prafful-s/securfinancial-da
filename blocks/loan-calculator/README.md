# loan-calculator

Custom **custom** block. Purpose: interactive mortgage calculator: purchase price, down payment and term sliders with a computed monthly payment and an Apply now link.

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: key/value rows, every row optional. Interest rate (annual %, e.g. 6), Min price / Max price / Price (slider bounds and start value), Min down payment / Max down payment / Down payment (the down payment is also capped at the current price), Min term / Max term / Term (years), Apply now (a link; its text becomes the CTA label), Description (text under the CTA), Heading (optional h2 above the calculator), and optional label overrides: Purchase price label, Down payment label, Term label, Monthly payment label, Years label.

## Supported variations

No variations.

## Universal Editor fields

N/A (Document Authoring project)

## Example table

| loan-calculator | |
| --- | --- |
| Interest rate | 6 |
| Min price | 10000 |
| Max price | 3000000 |
| Price | 1028000 |
| Min down payment | 0 |
| Max down payment | 27000 |
| Down payment | 27000 |
| Min term | 5 |
| Max term | 40 |
| Term | 20 |
| Apply now | [Apply now](/en/loans/home-loan/home-loan-application) |
| Description | Estimate how much you could be paying monthly for your loan |

## Notes

Use for any amortized-loan estimator. All numbers come from the authored rows, so other loan products only need different bounds and rate. The monthly payment uses the standard amortization formula on (price - down payment).
