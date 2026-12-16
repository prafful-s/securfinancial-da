# application-form

Custom **custom** block. Purpose: multi-step application wizard (title, step dots, one panel of fields per step, Back / n of N step / Next / Submit).

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: one row per item, read top to bottom. A one-cell row before the first Step row is the form intro (e.g. the H2 title). A row `Step | <step name>` starts a new step. A field row is `<label> | <type, modifiers> | <options>`: type is one of text, email, tel, number, date (MM/DD/YYYY mask), ssn (digits only), select, checkbox, radio, file, textarea; modifiers are `half` (half width on tablet and up), `required`, `name=<fieldName>` (default: camelCased label) and `placeholder=<text>`; options are a comma list or bullet list for select/radio (`us-states` expands to the 50 US state codes) or the accepted file types for file. A one-cell row inside a step is a note paragraph (e.g. phone consent). Optional settings rows: `Submit | <label>`, `Back | <label>`, `Next | <label>`, `Step label | {current}/{total} step`, `Action | <link>` (POST endpoint, JSON body {data}), `Redirect | <link>` (page opened after submit) and `Thank you | <rich text>` (shown in place of the form after submit when there is no redirect). Additive field contract (backwards compatible; existing tables are unchanged): more types — password (masked input, autocomplete current-password), toggle (alias switch; an on/off switch, submitted as true/false), checkboxes (alias checkbox-group; a labelled group of checkboxes from the options cell, submitted as an array of the ticked values; `required` means at least one), summary (read-only text: the third cell's rich text is shown under the label and submitted as text); more modifiers — `third` (one-third width; any third field switches its step to a 6-track grid where half = 1/2 and third = 1/3), `cards` (radio/checkboxes options drawn as full-width selectable cards), `inline` (radio/checkboxes options side by side), `readonly` (input shown but not editable), `value=<text>` (pre-filled value; for checkbox/toggle on/true/yes pre-ticks it; for radio the matching option is pre-selected) and `autocomplete=<token>` (e.g. email, new-password). Single-step forms: author no Step row; fields then follow the intro directly and the progress dots, step counter, Back and Next are omitted. In a single-step form a one-cell row after the first field is an in-form note (e.g. ## Communication preferences sub-heading). Extra settings row: `Footer | <rich text>` shown below the buttons (e.g. 'or' and a Create an account link).

## Supported variations

| Variation | Option class |
| --- | --- |
| Narrow | `narrow` |
| Unboxed | `unboxed` |

| Variation | When to use |
| --- | --- |
| (default) | White panel centred on the grey section; multi-step wizards and single-step service forms. |
| `narrow` | Compact centred single-column card (about 480px) with a full-width submit button; `half`/`third` fields stack full width. Dashboard auto save / transfer funds. |
| `unboxed` | No white panel (section background shows), heading and buttons left-aligned, full column width. Sign in / create account beside an image. |

Write the option in the block name, e.g. `application-form (narrow)`. Unknown options are ignored.

## Field reference

Field row: `<label> | <type, modifiers> | <options or value>`. Rows marked *new* were added for the dashboard, insurance, settings, child-account, sign-in and create-account pages; all earlier rows keep working unchanged.

| Type | Renders | Third cell |
| --- | --- | --- |
| `text` (default), `email`, `tel`, `number` | input | - |
| `date` | text input with MM/DD/YYYY mask | - |
| `ssn` | digits-only input (9) | - |
| `select` | dropdown with a "Select..." placeholder | options |
| `checkbox` | one checkbox beside its label (true/false) | - |
| `radio` | radio group, label is the legend | options |
| `file` | file picker | accepted types (default `image/*,application/pdf`) |
| `textarea` | multi-line input | - |
| `password` *new* | masked input, `autocomplete=current-password` unless overridden | - |
| `toggle` (alias `switch`) *new* | on/off switch (`role="switch"`), submitted as true/false | - |
| `checkboxes` (alias `checkbox-group`) *new* | labelled group of checkboxes, submitted as an array of ticked values; with `required` at least one must be ticked | options |
| `summary` *new* | read-only text under the label (e.g. a review step), also submitted as text | the text (rich text allowed) |

| Modifier | Effect |
| --- | --- |
| `half` | half width |
| `third` *new* | one-third width; a step holding any `third` field uses a 6-track grid (half = 1/2, third = 1/3) |
| `required` | must be filled before Next / Submit |
| `name=<fieldName>` | submitted key (default: camelCased label) |
| `placeholder=<text>` | placeholder text (select: the empty first option) |
| `value=<text>` *new* | pre-filled value; checkbox/toggle: `on`/`true`/`yes` pre-ticks; radio: matching option pre-selected |
| `readonly` *new* | input shown but not editable (select/checkbox: disabled) |
| `autocomplete=<token>` *new* | browser autofill hint, e.g. `email`, `new-password`, `postal-code` |
| `cards` *new* | radio/checkboxes: each option is a full-width selectable card (plan choices) |
| `inline` *new* | radio/checkboxes: options side by side |

Settings rows: `Submit`, `Back`, `Next`, `Step label`, `Action`, `Redirect`, `Thank you` and *new* `Footer | <rich text>` (content shown below the buttons, e.g. "or" and a Create an account link).

**Single-step forms** (insurance, settings, child account, sign in, create account, auto save): author no `Step` row. One-cell rows before the first field are the intro (title); one-cell rows after the first field are in-form notes, so a sub-heading such as `## Communication preferences` or `## Parent/Guardian Information` goes there. The progress dots, step counter, Back and Next are omitted.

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

### Sign in (unboxed)

| application-form (unboxed) | |
| --- | --- |
| ## Sign in to your account | |
| Email address | email, required, autocomplete=email |
| Password | password, required |
| Submit | Sign in |
| Footer | or<br>[Create an account](/en/create-account) |

### Create account (unboxed, preference toggles)

| application-form (unboxed) | |
| --- | --- |
| ## Create an account | |
| First name | text, half, name=firstName |
| Last name | text, half, name=lastName |
| Email address | email, name=email, autocomplete=email |
| Phone number | tel, name=phone |
| ## Communication preferences | |
| Email | toggle, third, name=prefEmail |
| Phone | toggle, third, name=prefPhone |
| SMS | toggle, third, name=prefSms |
| Submit | Submit |

### Set up auto save (narrow)

| application-form (narrow) | | |
| --- | --- | --- |
| ## Set up auto save | | |
| Transfer from | select | Checking Account |
| Transfer to | select | Retirement Account |
| Amount | number | |
| Objective | checkboxes | Build emergency fund, Establish a budget, Pay off credit cards, Save for college |
| Redirect | /en/dashboard/submitted-successfully | |

### Name change request

| application-form | | |
| --- | --- | --- |
| ## Name change request | | |
| What is the reason for your name change? | checkboxes | Marriage, Divorce, Legal name change, First or middle name correction, Naturalization |
| Identity document | file | |
| First name | text, half | |
| Middle name | text, half | |
| Last name | text | |

### Plan choice and review (radio cards, summary)

| application-form | | |
| --- | --- | --- |
| Step | Coverage | |
| Are you looking for coverage for yourself or your family? | radio, cards, required | Myself, Family |
| Step | Review | |
| Selected plan | summary | Health Insurance - Standard |

## Notes

One block for every multi-step application: author the steps and fields per page instead of creating a new form block. Without Action or Redirect rows the submit stays client-side, shows the Thank you message and dispatches an `application-form:submit` CustomEvent (detail = field values) on the block for analytics or integrations. For a single-step form author no Step row; the progress dots and step counter are then omitted.

`date` keeps its MM/DD/YYYY mask; for a source that asks for YYYY-MM-DD (create account, insurance birth date) author `text, placeholder=YYYY-MM-DD` instead. A row whose first cell is `Footer` is read as the footer setting, so do not label a field "Footer".

## Universal Editor fields

N/A (Document Authoring project)
