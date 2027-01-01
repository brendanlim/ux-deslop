# ux-deslop

A Claude skill that redesigns AI-looking web pages so they look designed, and checks that what they say is true.

![An analytics page before and after](images/analytics.png)

Most redesigns stop at the surface. But generated pages also tend to contain invented statistics, mislabeled charts and filters that do nothing. Polishing those only makes wrong numbers easier to believe. This skill traces the numbers first, then redesigns.

## Examples

**Product comparison page.** Key differences, advantages and specs were three versions of the same data. They became one table, with the biggest differences first. The two products now lead the page in the site's own colors. The audit also caught bad math: "USB-A Ports: 50% higher (1 vs 2)" is really 100%.

![A product comparison page before and after](images/comparison.png)

The rest are from a real car-market site, with its name changed.

**Analytics page** (top of this page). Seven tinted cards and a rainbow bar chart became one table. Seven unrelated colors became one scale, from older to newer. The seasonal chart with two y-axes became a table you can read exactly. The full page is about 30% shorter.

**Pricing.** Two cards with different lists became one table you can compare. The mock charts became the real product with real data, and "$12 a month" became what you actually pay.

![A pricing page before and after](images/pricing.png)

**Report page.** The label printed across the line moved out of the way, the axes got round numbers, and a projection is now drawn as a dashed line.

![A report page before and after](images/report.png)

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
4. **Redesigns in layers:** space, structure, color, type, then charts and words. One thing leads each screen, and different content looks different, so pages are easy to scan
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
