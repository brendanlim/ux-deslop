#!/usr/bin/env node
/**
 * Full-page screenshots plus each page's visible text, console errors and
 * sideways overflow.
 *
 *   node capture.mjs --base http://localhost:3000 --pages pages.json --out shots/before
 *
 *   --pages    JSON file: {"home": "/", "filtered": {"path": "/", "steps": [...]}}
 *              steps: {"click": selector}, {"select": [selector, value]},
 *                     {"type": [selector, text]}, {"hover": selector},
 *                     {"press": key}, {"wait": milliseconds}
 *              a selector can be CSS, or "text=Label" for a control's exact text
 *   --only     comma-separated names from that file
 *   --width    viewport width, default 1280 (use 390 for a phone)
 *   --scale    device pixel ratio, default 1.5
 *   --wait-for CSS selector that must appear before the shot
 *   --block    extra request pattern to block (regular expression)
 *   --timeout  seconds for the whole run, default 120
 *
 * Uses Puppeteer or Playwright from the project you run it in. Common analytics
 * hosts are blocked, so captures don't count as visits.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';

const args = {};
for (let i = 2; i < process.argv.length; i += 2) args[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
if (!args.base || !args.pages || !args.out) {
  console.error('Usage: node capture.mjs --base <url> --pages <pages.json> --out <folder> [--width 390] [--only a,b]');
  process.exit(2);
}

const width = Number(args.width ?? 1280);
const scale = Number(args.scale ?? 1.5);
const only = args.only?.split(',');
const all = JSON.parse(readFileSync(args.pages, 'utf8'));
const jobs = Object.entries(all).filter(([name]) => !only || only.includes(name));
const unknown = only?.filter((name) => !(name in all)) ?? [];
if (unknown.length || !jobs.length) {
  console.error(unknown.length ? `Not in ${args.pages}: ${unknown.join(', ')}` : 'No pages to capture');
  process.exit(2);
}
mkdirSync(args.out, { recursive: true });

const trackers = /googletagmanager|google-analytics|segment\.(io|com)|mixpanel|amplitude|hotjar|plausible|posthog|clarity\.ms|connect\.facebook/;
const extra = args.block ? new RegExp(args.block) : null;
const blocked = (url) => trackers.test(url) || (extra?.test(url) ?? false);

const limit = setTimeout(() => {
  console.error('Timed out. Raise --timeout or capture fewer pages with --only.');
  process.exit(1);
}, Number(args.timeout ?? 120) * 1000);

const CHROME = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
].find((path) => path && existsSync(path));

const browser = await openBrowser();
let failed = false;

// Three at a time: quick, without swamping a dev server
await Promise.all(
  Array.from({ length: 3 }, async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) await capture(...job);
  })
);
await browser.close();
clearTimeout(limit);
process.exit(failed ? 1 : 0);

async function capture(name, entry) {
  const { path, steps = [] } = typeof entry === 'string' ? { path: entry } : entry;
  const problems = [];
  const page = await browser.newPage();
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => {
    // Our own blocked requests log as ERR_FAILED
    // and failed requests are reported below with their address
    if (message.type() === 'error' && !/ERR_FAILED|Failed to load resource/.test(message.text())) problems.push(message.text());
  });
  page.on('response', (response) => {
    if (response.status() >= 400 && !response.url().endsWith('/favicon.ico')) problems.push(`HTTP ${response.status()} ${response.url()}`);
  });

  try {
    await page.goto(new URL(path, args.base).href, { waitUntil: 'domcontentloaded', timeout: 60000 });
    if (args['wait-for']) await page.waitForSelector(args['wait-for'], { timeout: 30000 }).catch(() => problems.push(`never saw ${args['wait-for']}`));
    await browser.idle(page);
    for (const step of steps) await perform(page, step);
    if (steps.length) await browser.idle(page);
    // Load lazy images, then give entrance animations time to finish
    await page.evaluate(async () => {
      const images = [...document.images];
      images.forEach((image) => (image.loading = 'eager'));
      const settled = Promise.all(images.map((image) => image.decode().catch(() => {})));
      await Promise.race([settled, new Promise((done) => setTimeout(done, 5000))]);
      await new Promise((done) => setTimeout(done, 1000));
    });

    const { height, overflow, text, broken } = await page.evaluate(() => ({
      height: document.documentElement.scrollHeight,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      text: document.body.innerText,
      broken: [...document.images].filter((image) => image.complete && !image.naturalWidth && image.currentSrc).length,
    }));
    await page.screenshot({ path: join(args.out, `${name}.png`), fullPage: true });
    writeFileSync(join(args.out, `${name}.txt`), text);

    if (overflow > 0) problems.push(`scrolls sideways by ${overflow}px`);
    if (broken) problems.push(`${broken} broken image(s)`);
    console.log(`${name}: ${height}px tall${problems.length ? '' : ', clean'}`);
  } catch (error) {
    failed = true;
    console.log(`${name}: FAILED, ${error.message}`);
  }
  for (const problem of [...new Set(problems)].slice(0, 5)) console.log(`  - ${problem.slice(0, 200)}`);
  await page.close();
}

async function perform(page, step) {
  const [[action, value]] = Object.entries(step);
  const [target, input] = Array.isArray(value) ? value : [value];
  if (action === 'press') return page.keyboard.press(target);
  if (action === 'wait') return new Promise((done) => setTimeout(done, target));

  const handle = (await page.evaluateHandle((wanted) => {
    if (!wanted.startsWith('text=')) return document.querySelector(wanted);
    const label = wanted.slice(5).trim();
    const controls = document.querySelectorAll('button, a, [role=tab], [role=button], label, summary');
    return [...controls].find((control) => control.textContent.trim() === label) ?? null;
  }, target)).asElement();
  if (!handle) throw new Error(`step ${JSON.stringify(step)}: nothing matches ${target}`);

  if (action === 'click') return handle.click();
  if (action === 'hover') return handle.hover();
  if (action === 'type') return handle.type(input);
  if (action === 'select') return handle.selectOption ? handle.selectOption(input) : handle.select(input);
  throw new Error(`unknown step "${action}"`);
}

/** Puppeteer or Playwright behind the few calls used above. */
async function openBrowser() {
  const require = createRequire(resolve(process.cwd(), 'package.json'));
  const load = (name) => {
    try {
      return require(name);
    } catch {
      return null;
    }
  };

  const playwright = load('playwright') ?? load('@playwright/test') ?? load('playwright-core');
  if (playwright?.chromium) {
    const instance = await playwright.chromium.launch(CHROME ? { executablePath: CHROME } : {});
    const context = await instance.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: scale });
    await context.route((url) => blocked(url.href), (route) => route.abort());
    return {
      newPage: () => context.newPage(),
      idle: (page) => page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {}),
      close: () => instance.close(),
    };
  }

  const puppeteer = load('puppeteer') ?? load('puppeteer-core');
  if (puppeteer) {
    const instance = await puppeteer.launch({ headless: true, ...(CHROME ? { executablePath: CHROME } : {}) });
    return {
      newPage: async () => {
        const page = await instance.newPage();
        await page.setViewport({ width, height: 900, deviceScaleFactor: scale });
        await page.setRequestInterception(true);
        page.on('request', (request) => (blocked(request.url()) ? request.abort() : request.continue()));
        return page;
      },
      idle: (page) => page.waitForNetworkIdle({ idleTime: 400, timeout: 8000 }).catch(() => {}),
      close: () => instance.close(),
    };
  }

  console.error('Needs Puppeteer or Playwright in this project: npm install --save-dev puppeteer-core');
  process.exit(2);
}
