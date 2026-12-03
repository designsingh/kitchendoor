import { chromium } from 'playwright';
import { mkdirSync } from 'fs';

const baseUrl = 'http://localhost:43765';
const out = '/opt/cursor/artifacts';
mkdirSync(out, { recursive: true });

const pages = [
  { name: 'home', path: '/' },
  { name: 'jobs', path: '/#jobs' },
  { name: 'job-detail', path: '/jobs/j1' },
  { name: 'venue-reviews', path: '/venues/v1' },
  { name: 'employers', path: '/employers' },
];

const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
];

(async () => {
  const browser = await chromium.launch();

  for (const vp of viewports) {
    const page = await browser.newPage({
      viewport: { width: vp.width, height: vp.height },
    });

    for (const p of pages) {
      const file = `${out}/redesign-${p.name}-${vp.name}.png`;
      console.log(`Capturing ${file}`);
      await page.goto(`${baseUrl}${p.path}`, { waitUntil: 'networkidle' });
      if (p.path.includes('#')) {
        await page.waitForTimeout(800);
      } else {
        await page.waitForTimeout(500);
      }
      await page.screenshot({ path: file, fullPage: true });
    }

    await page.close();
  }

  await browser.close();
  console.log('Done');
})();
