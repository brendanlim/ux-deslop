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

**First write down what already works, and keep it.** Most pages get some of this right: panels that separate one section from the next, a color per category, a tinted podium, a live indicator, compact rows. Those are how people find things. Removing them along with the clutter is the most common way this job goes wrong: the page looks tidy in a thumbnail and nobody can scan it.

Then name what is wrong. The usual signs:

- Boxes that group nothing: cards inside cards, a card around each sentence or single number
- Color without meaning: tinted stat tiles, gradient washes, a hue per section that stands for nothing
- A pill or uppercase label above each heading; headlines with one phrase in the accent color
- Rows of three icon tiles that say nothing
- The same data shown two or three ways (pie, bars and cards)
- Key numbers barely larger than their labels, or set in a monospace font
- Several buttons of equal weight

## 4. Redesign, one layer at a time

The order matters: color can't rescue bad spacing, and type looks wrong in a broken layout.

1. **Space.** One scale (4, 6, 8, 12, 16, 20, 24, 32, then larger for page sections). Related things sit closer. Edges line up down the page.
2. **Structure.** Remove boxes that group nothing, and keep the ones that do. Merge views that repeat each other. See "Depth" below.
3. **Color.** Keep color that tells things apart (categories, medals, status, a section people look for) and drop the rest. Stay near the amount the product already uses unless the user asks for more or less. The accent marks what is being read or clicked. Green and red only mean better and worse, and always come with a sign or word.
4. **Type.** One family is usually enough. One number leads the page; the rest step down from it. Labels quiet, sentence case. Tabular figures where digits line up in columns.
5. **Charts and words.** See the reference files. Cut copy that repeats the heading.

### Depth

Flat is not the goal. Scannable is. Use three levels: the page, a panel on it, and a strip or control inside the panel.

- **Data gets a panel.** Tables, charts, forms, settings and groups of stats each sit on a surface visibly different from the page, with a header strip. Hairline rows go inside it. On a dark theme a hairline alone is nearly invisible, so the surface has to do the work.
- **Prose doesn't.** Marketing copy, intros and short lists can sit on the page.
- **Never a panel in a panel.** That is the box to remove.
- **Something leads.** On each screen one thing should be clearly first, by size, surface or color. If everything has the same weight, the page has no starting point.
- **Keep the density.** People who use a page daily want rows on screen. Don't make tables taller than they were without a reason.

Put shared pieces in a few files (page head, stat, section, table, charts) and have every page use them. Near-identical pages usually mean copied code: merge them, or the next change will miss one.

Old global CSS often overrides a new theme without any error. If a change doesn't show, search the stylesheets for the library's class names before adding `!important`.

### Try it on two pages before all of them

Restyle one data-heavy page and one light page, show the user both, and only then roll out. A shared stylesheet reaches pages you never opened, and the rules that suit a landing page flatten an admin screen. Before finishing, list every page type that loads it (settings, admin, logged-in, customer-facing, error pages) and look at each.

If the user says it is too much or too little, move part of the way. Jumping to the opposite extreme costs another round.

## 5. Look, then fix

Screenshot the result and read it closely. Expect two or three rounds; the first render is never right. Check:

- [ ] Every item from the inventory is present with the same value, or listed as removed
- [ ] **Squint test:** shrink the screenshot to a quarter of its size. You can still count the sections and point at the most important one. If it reads as one grey sheet, it is too flat: put surfaces back
- [ ] Each section is as easy to find as it was before, and no table shows fewer rows per screen without a reason
- [ ] The eye can follow a row from its name to its number. If they are far apart, add a bar or banding, or narrow the table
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
