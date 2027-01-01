---
name: ux-deslop
description: Redesign AI-generated or generic-looking web pages (dashboards, analytics, charts, landing pages, pricing, marketing sites) so they look designed and tell the truth, with before/after screenshots. Use whenever someone says deslop, unslop, "looks AI-made", vibecoded, generic, cluttered or ugly, or asks to redesign, polish, clean up or modernize an existing UI, even if they only mention one chart or page. Also finds made-up stats, mislabeled charts and numbers that disagree with their API.
---

# UX deslop

Slop has two halves. One is visual: rainbow tiles, a pill above every heading, three identical icon cards. The other is content: invented statistics, charts that mislead, claims nobody can back up. Fixing only the first half makes wrong numbers look more trustworthy, so this skill does both, and does the content first.

Work on the real pages in the user's own stack. Restyle what exists; don't replace the app.

| Read | When |
|---|---|
| `references/truth-audit.md` | Always, before designing |
| `references/charts.md` | The page has charts, tables or stats |
| `references/marketing.md` | Landing, pricing, about or other public pages |

## 1. Capture "before"

Once you edit, the original is hard to get back, so capture first, at desktop and phone width.

```bash
# run from the project folder; <skill> is the folder this file is in
node <skill>/scripts/capture.mjs --base http://localhost:3000 --pages pages.json --out shots/before
node <skill>/scripts/capture.mjs --base http://localhost:3000 --pages pages.json --out shots/before-phone --width 390
```

`pages.json` names each view. Give a path, or a path plus steps to reach a state:

```json
{
  "home": "/",
  "orders-30d": { "path": "/orders", "steps": [{ "select": ["#range", "30d"] }] },
  "orders-stores": { "path": "/orders", "steps": [{ "click": "text=Stores" }, { "press": "Tab" }] }
}
```

Include the states people use: each tab, a changed filter, an open menu. The script also saves each view's text, which becomes your inventory, and reports console errors, broken images and sideways overflow. It needs Puppeteer or Playwright in the project; if neither is there, use whatever browser tool you have.

If there is no version control, copy the original files aside as well.

Look at every capture. A blank chart is usually a shot taken too early, not the real page; retake it, or your comparison is unfair. Gated or logged-in sections need capturing too: ask how to reach them rather than skipping them, and never bypass a real login or paywall on a site that isn't the user's.

## 2. Audit the content

Follow `references/truth-audit.md`. In short: list every number, label, chart, action and link, then trace each number to its source. You are looking for values typed into the code, labels that don't match the calculation, and two pages that disagree about the same thing.

Sort what you find:

- **Invented:** calculate the real value if the data is there. If not, remove it. Report either way.
- **Display bug** (wrong label, mismatched legend): fix it, and report it.
- **Changes what a real number means** (a formula, a filter, a data source): fix it in its own commit if the user's rules allow, otherwise ask. Show old and new values, and mention anything already exported or shared with the old ones.
- **Broken upstream** (stale data, a failing job): tell the user early. It matters more than the redesign.

## 3. Decide the direction

Keep the product's brand color, logo and icon set. If the only candidate is the slop itself (a purple gradient, say), choose one calm accent that suits the subject and say you did. If it has a real design system, apply the rules below through it.

Name what is wrong before choosing anything. The usual signs:

- Everything is a card, with the same radius, border and shadow
- Color without meaning: tinted stat tiles, gradient washes, a different hue per section
- A pill or uppercase label above each heading; headlines with one phrase in the accent color
- Rows of three icon tiles that say nothing
- The same data shown two or three ways (pie, bars and cards)
- Key numbers barely larger than their labels, or set in a monospace font
- Several buttons of equal weight

## 4. Redesign, one layer at a time

The order matters: color can't rescue bad spacing, and type looks wrong in a broken layout.

1. **Space.** One scale (4, 6, 8, 12, 16, 20, 24, 32, then larger for page sections). Related things sit closer. Edges line up down the page.
2. **Structure.** Hairlines and space instead of shadows and boxes. One idea per card. Merge views that repeat each other.
3. **Color.** Grey by default. The accent marks what is being read or clicked. Green and red only mean better and worse, and always come with a sign or word.
4. **Type.** One family is usually enough. One number leads the page; the rest step down from it. Labels quiet, sentence case. Tabular figures where digits line up in columns.
5. **Charts and words.** See the reference files. Cut copy that repeats the heading.

Put shared pieces in a few files (page head, stat, section, table, charts) and have every page use them. Near-identical pages usually mean copied code: merge them, or the next change will miss one.

Old global CSS often overrides a new theme without any error. If a change doesn't show, search the stylesheets for the library's class names before adding `!important`.

## 5. Look, then fix

Screenshot the result and read it closely. Expect two or three rounds; the first render is never right. Check:

- [ ] Every item from the inventory is present with the same value, or listed as removed
- [ ] No label overlaps, clips or wraps badly, at both widths
- [ ] Images load, sort orders make sense, axis ticks are even
- [ ] Empty, loading and error states; very small and very large data
- [ ] Hover, tabs, filters and toggles, by actually using them
- [ ] What a logged-out visitor sees
- [ ] Keyboard focus visible, text contrast at least 4.5:1, meaning never by color alone
- [ ] No console errors, no sideways scrolling

Capture "after" from a production build when there is one. Dev servers can serve stale styles and add their own badges. Then run the project's own build, tests and linter.

## 6. Show it

```bash
python3 <skill>/scripts/compare.py shots/before shots/after --out shots/side-by-side
```

If numbers changed too, add a comparison of a view whose numbers didn't, so the design can be judged on its own.

Save the images somewhere permanent, then report briefly:

1. The side-by-sides
2. What changed and why, in three to five lines
3. **Numbers that changed**, old and new
4. What was removed, including duplicates you merged
5. Problems you found but left alone, and decisions that are the user's

If a "before" shot is unfair (an image that hadn't loaded, an animation caught halfway), say so.
