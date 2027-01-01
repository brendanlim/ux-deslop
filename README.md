# ux-deslop

A Claude skill that redesigns AI-looking web pages so they look designed, and checks that what they say is true.

![A dashboard before and after](images/dashboard.png)

Most redesigns stop at the surface. But generated pages also tend to contain invented statistics, mislabeled charts and filters that do nothing. Polishing those only makes wrong numbers easier to believe. This skill traces the numbers first, then redesigns.

## Example

The dashboard above is a small sample app for a made-up bike shop, with made-up orders. Five content problems were planted in it. The skill found all five:

| The page said | What was wrong |
|---|---|
| Revenue, last year: $33,017 | The server didn't recognize "Last year" and quietly used 7 days. The real figure is $1,267,472 |
| Median order | It was an average |
| ▲ 12.4% from last month | Typed into the page, as were the other three |
| Satisfaction: 98.7% | Typed into the page, with no data behind it |
| The chart legend | Used different colors from the bars |

Then the redesign: one table replaced a bar chart, a pie and five cards that all showed the same categories, and the page stopped scrolling sideways on a phone.

![The same dashboard on a phone](images/phone.png)

Both versions are in [`example/`](example). To try the skill on the "before" one:

```bash
cd example/before && npm start   # http://localhost:4000, no dependencies
```

## Install

```bash
git clone https://github.com/brendanlim/ux-deslop.git
mkdir -p ~/.claude/skills
cp -r ux-deslop/ux-deslop ~/.claude/skills/
```

On claude.ai, zip the inner `ux-deslop` folder and upload it where you manage skills.

## Use

```
Deslop this dashboard. Show me before and after.
```

```
Our landing page looks AI-made. Fix it, and check the claims on it.
```

## What it does

1. **Captures "before"** at desktop and phone width
2. **Audits the content:** traces each number to its source
3. **Names what's wrong** before choosing a direction
4. **Redesigns in layers:** space, structure, color, type, then charts and words
5. **Looks at the result** and fixes what it sees, usually two or three rounds
6. **Shows side-by-sides** and lists every number that changed

It keeps your brand color, framework, links and behavior.

## What's inside

```
ux-deslop/
├── SKILL.md                    the method
├── references/
│   ├── truth-audit.md          finding invented and wrong numbers
│   ├── charts.md               charts, tables and stats
│   └── marketing.md            landing and pricing pages
└── scripts/
    ├── capture.mjs             screenshots, page text, errors, overflow
    └── compare.py              before/after side by side
```

The scripts are optional helpers. `capture.mjs` uses the Puppeteer or Playwright already in your project; `compare.py` needs Pillow.

## Credits

The idea of fixing one layer at a time comes from [unslop-dashboard](https://github.com/yasirnoori/unslop-dashboard) by Yasir Noori, which is worth a look if you want a complete ready-made dashboard style.

MIT license.
