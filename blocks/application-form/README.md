# application-form

Custom **custom** block. Purpose: multi-step application wizard (title, step dots, one panel of fields per step, Back / n of N step / Next / Submit).

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: one row per item, read top to bottom. A one-cell row before the first Step row is the form intro (e.g. the H2 title). A row `Step | <step name>` starts a new step. A field row is `<label> | <type, modifiers> | <options>`: type is one of text, email, tel, number, date (MM/DD/YYYY mask), ssn (digits only), select, checkbox, radio, file, textarea; modifiers are `half` (half width on tablet and up), `required`, `name=<fieldName>` (default: camelCased label) and `placeholder=<text>`; options are a comma list or bullet list for select/radio (`us-states` expands to the 50 US state codes) or the accepted file types for file. A one-cell row inside a step is a note paragraph (e.g. phone consent). Optional settings rows: `Submit | <label>`, `Back | <label>`, `Next | <label>`, `Step label | {current}/{total} step`, `Action | <link>` (POST endpoint, JSON body {data}), `Redirect | <link>` (page opened after submit) and `Thank you | <rich text>` (shown in place of the form after submit when there is no redirect).

## Supported variations

No variations.

## Universal Editor fields

N/A (Document Authoring project)

## Example table

| application-form | | |
| --- | --- | --- |
| ## Credit Card Application |  |  |
| Step | Personal Information |  |
| First name | text, half |  |
| Last name | text, half |  |
| Email address | email, name=email |  |
| Phone number | tel, name=phone |  |
| Step | Address |  |
| Address | text, name=streetAddress |  |
| State | select | us-states |
| ZIP code | text, half, name=zipCode |  |
| City | text, half |  |
| Country | select | United States of America, Canada, Mexico, United Kingdom, Other |
| Step | Details |  |
| Date of birth | date |  |
| Social Security Number | ssn, name=ssn |  |
| Submit | Submit |  |

## Notes

One block for every multi-step application: author the steps and fields per page instead of creating a new form block. Without Action or Redirect rows the submit stays client-side, shows the Thank you message and dispatches an `application-form:submit` CustomEvent (detail = field values) on the block for analytics or integrations. For a single-step form author no Step row; the progress dots and step counter are then omitted.
