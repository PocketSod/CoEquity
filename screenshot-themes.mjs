import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const puppeteer = require('C:/Users/wildr/AppData/Roaming/npm/node_modules/puppeteer/lib/cjs/puppeteer/puppeteer.js');
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const screenshotDir = path.join(__dirname, 'temporary screenshots');
if (!fs.existsSync(screenshotDir)) fs.mkdirSync(screenshotDir, { recursive: true });

const existing = fs.readdirSync(screenshotDir).filter(f => f.endsWith('.png'));
const nums = existing.map(f => parseInt(f.match(/^screenshot-(\d+)/)?.[1] ?? '0')).filter(Boolean);
let next = nums.length ? Math.max(...nums) + 1 : 1;

const themes = process.argv[2]
  ? process.argv[2].split(',')
  : ['corporate', 'tech', 'warm', 'bold', 'studio', 'organic'];

const browser = await puppeteer.launch({
  executablePath: 'C:/Users/wildr/.cache/puppeteer/chrome/win64-146.0.7680.153/chrome-win64/chrome.exe',
  args: ['--no-sandbox', '--disable-setuid-sandbox'],
});

for (const theme of themes) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1.5 });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle2', timeout: 30000 });
  await page.evaluate((t) => {
    document.body.dataset.theme = t;
    document.querySelectorAll('.theme-btn').forEach(b => b.classList.toggle('is-active', b.dataset.t === t));
    document.querySelectorAll('.js-reveal').forEach(el => {
      el.classList.add('in-view');
      el.style.transitionDelay = '0s';
    });
  }, theme);
  await new Promise(r => setTimeout(r, 600));
  const filename = `screenshot-${next}-${theme}.png`;
  await page.screenshot({ path: path.join(screenshotDir, filename), fullPage: true });
  console.log(`Screenshot saved: ${filename}`);
  next++;
  await page.close();
}

await browser.close();
