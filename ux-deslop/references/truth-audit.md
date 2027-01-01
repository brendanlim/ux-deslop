# Truth audit

Good design makes numbers more believable, so check they deserve it first.

## Trace every number

For each number on screen, find the line that produces it. Then compare the page with its API or database for a real record. Ask of each:

- **Is it typed in?** Search for literals near words like change, trend, score, rating, users, customers. Look for `Math.random`, `mock`, `sample`, `placeholder`, `setTimeout` around data, and fallbacks such as `|| 3000` or `Math.max(count, 7)`.
- **Does the label match the math?** "Median" that is a mean. "From last month" that compares something else. "Real-time" data that loads weekly.
- **Does the filter do anything?** Change the date range and watch which numbers move. An option the server doesn't recognize often falls back silently to a default.
- **Do two pages agree?** The same thing counted on a list page and its detail page should match. If not, one of them is filtering or classifying differently.
- **How many records is it based on?** An average of one or two is an anecdote.
- **Is it fresh?** Find the newest record. A job can report success for weeks while saving nothing.

## Patterns worth recognizing

| What you see | What it often is |
|---|---|
| Surprisingly small totals | Default date range, a page-size cap, a filter that isn't applied |
| A wild percentage (+70%) | Two tiny samples, or a hard cutoff that one record just crossed |
| 0%, "Stable" or "0 index" | Missing data shown as zero |
| A legend that doesn't match the marks | Two palettes, or colors assigned by position |
| A "top" list full of odd one-offs | Ranked by an extreme with no minimum sample |
| Dates one day off | A calendar date parsed as UTC and shown in local time |

## Claims on public pages

Treat each one as something a visitor could check: counts, "most popular", "trusted by", update frequency, rounded prices. Make it true, or remove it. Illustrative data must say so on the page, but real data is nearly always more convincing.

## Handling what you find

Keep missing data missing: show "Not enough data" or leave the slot out. Never fill a gap with a plausible number. When you change a number, record the old value, the new one and the reason, because the user will be asked about it.
