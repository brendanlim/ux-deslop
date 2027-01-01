# Charts, tables and stats

Start from the question the reader has, then pick the smallest form that answers it. Often that is a sentence or a table.

## Pick the form

| The question | Use |
|---|---|
| How is it changing? | One line, with the raw points behind it if there are few |
| Which is biggest? | Table with an inline bar, sorted |
| Above or below normal? | Bars from a center line, signed values beside them |
| How do two things relate? | Scatter, with a trend line only where there is enough data |
| What is the number? | The number, large, with one supporting line |
| Share of a whole | A percentage column. Pies fail past three slices |

If a pie, a bar chart and a grid of cards show the same data, one table replaces all three.

## Draw it honestly

- **One y-axis.** Two scales let you imply any relationship. Put the second measure in a table column or the tooltip.
- **Bars start at zero** because their length is the value. Lines and dots needn't, and shouldn't if it flattens the data.
- **Don't draw a line through too little data.** Leave a gap. A smooth curve through one point per month is fiction.
- **Smooth sparse data properly.** If the project already has a trend calculation, chart that one, so the line agrees with the headline number.
- **Show sample size** where it varies, and fade or leave out what rests on fewer than about three records.

## Color

- Grey marks by default, accent for the series that matters.
- Ordered categories (versions, years, tiers) take one hue from light to dark. Unordered ones take distinct hues, up to about five; past that, let the reader pick one to highlight.
- Assign color by name, not position, so filtering never recolors what remains.
- Use one palette definition for marks and legend.

## Details people notice

- Horizontal grid lines only: thin, solid, pale
- Even, round axis ticks. Calendar ticks (Jan, Apr, Jul), not one per record
- Axis text in the interface font, never rotated; if it needs rotating, flip to horizontal bars
- Legend directly below the chart, and none for a single series
- Tooltip: white, small, label left and value right
- Thousands of points: smaller and translucent, without outlines
- Sort order that matches meaning. Version names may not sort numerically

## Stat cards

Label, number, one supporting line, and optionally a small graphic. One metric each. If the graphic covers a different period than the number, say so. Use a compact range ("$101k – $363k") so it never wraps.

## Tables

Style a table by what it is for. A ranking can be filled rows with the top places brighter and the leader larger. A plain list needs only hairlines. A wide grid of numbers can have a frame, faint banding and a pinned first column. Rows of 44 to 52px suit most of them; only the wide grid should be tighter. Header row quiet, sentence case. First column strong and linked, numbers right-aligned with tabular figures.

- **Mind the gap.** In a wide table with two or three columns, the number ends up far from its name. Put a bar between them, or make the table narrower.
- **Show groups.** When several rows belong to one thing, rule between the groups rather than between every row.
- **Keep what marks a row.** Medal colors, highlights and heat tints are information.
- **On phones** keep the column the row exists for. Stack or wrap the name before letting that number scroll out of view.

Long tables can sit behind a "Show all" control, still in the page.
