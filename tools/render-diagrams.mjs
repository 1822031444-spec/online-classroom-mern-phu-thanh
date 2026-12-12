import { chromium } from 'playwright-core';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const browser = await chromium.launch({ headless: true, executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' });
const page = await browser.newPage({ viewport: { width: 1400, height: 820 }, deviceScaleFactor: 1 });
for (const name of ['erd', 'architecture']) {
  const src = pathToFileURL(path.join(root, 'docs', `${name}.svg`)).href;
  const height = name === 'erd' ? 820 : 650;
  await page.setViewportSize({ width: 1400, height });
  await page.goto(src, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(root, 'docs', `${name}.png`), clip: { x: 0, y: 0, width: 1400, height } });
}
await browser.close();
console.log('Rendered ERD and architecture diagrams.');
