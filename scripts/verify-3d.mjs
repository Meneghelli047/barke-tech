import { chromium, expect } from '@playwright/test';
import sharp from 'sharp';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';

const baseURL = process.env.TEST_BASE_URL || 'http://localhost:3000';
const browser = await chromium.launch({ headless: true });
const report = { viewports: [], interactions: {}, errors: [] };
await mkdir('qa', { recursive: true });

async function pixels(locator, desktop = false) {
  const png = await locator.screenshot();
  const metadata = await sharp(png).metadata();
  const region = desktop
    ? { left: Math.floor(metadata.width * .56), top: Math.floor(metadata.height * .12), width: Math.floor(metadata.width * .37), height: Math.floor(metadata.height * .7) }
    : { left: Math.floor(metadata.width * .2), top: 10, width: Math.floor(metadata.width * .6), height: Math.floor(metadata.height * .72) };
  const { data, info } = await sharp(png).extract(region).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let lit = 0;
  for (let i = 0; i < data.length; i += info.channels) if (Math.max(data[i], data[i + 1], data[i + 2]) > 80) lit++;
  assert(lit / (info.width * info.height) > .025, 'The 3D canvas must contain visible geometry');
  return { litRatio: +(lit / (info.width * info.height)).toFixed(4), png };
}

async function difference(before, after) {
  const a = await sharp(before).resize(240, 160).removeAlpha().raw().toBuffer();
  const b = await sharp(after).resize(240, 160).removeAlpha().raw().toBuffer();
  let changed = 0;
  for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 8) changed++;
  return changed / a.length;
}

try {
  for (const [width, height] of [[1440,900],[390,844],[320,740],[768,1024],[1920,1080]]) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    page.on('pageerror', error => report.errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') report.errors.push(message.text()); });
    await page.goto(`${baseURL}/pt`, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.hero-3d-scene')).toHaveAttribute('data-state', 'ready', { timeout: 20000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(600);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, 'No horizontal overflow');
    const result = await pixels(page.locator('.hero-3d-scene canvas'), width > 720);
    await page.screenshot({ path: `qa/3d-hero-${width}.png` });
    report.viewports.push({ width, height, canvasLitRatio: result.litRatio });
    console.log(`Verified canvas and layout: ${width}x${height}`);

    if (width === 1440) {
      const canvas = page.locator('.hero-3d-scene canvas');
      const before = await canvas.screenshot();
      await page.waitForTimeout(500);
      report.interactions.animation = await difference(before, await canvas.screenshot());
      assert(report.interactions.animation > .001, '3D geometry must animate');
      await page.mouse.move(1050, 290);
      await page.mouse.down(); await page.mouse.move(1220, 390, { steps: 15 }); await page.mouse.up();
      await page.waitForTimeout(800);
      report.interactions.drag = await difference(before, await canvas.screenshot());
      assert(report.interactions.drag > .01, 'Pointer dragging must rotate the monogram');
      await page.getByRole('button', { name: 'Separar camadas', exact: true }).click();
      await expect(page.locator('.hero-3d-scene')).toHaveAttribute('data-exploded', 'true');
      await page.waitForTimeout(1000);
      report.interactions.layers = await difference(before, await canvas.screenshot());
      assert(report.interactions.layers > .01, 'Layer control must alter the rendered geometry');
      await page.screenshot({ path: 'qa/3d-exploded.png' });
      await page.getByRole('button', { name: 'Separar camadas', exact: true }).click();
      await page.getByRole('button', { name: 'Pausar animações', exact: true }).click();
      await page.waitForTimeout(1700);
      const paused = await canvas.screenshot();
      await page.waitForTimeout(600);
      report.interactions.paused = await difference(paused, await canvas.screenshot());
      assert(report.interactions.paused < .001, 'Pause must stop canvas animation');
      await page.getByRole('button', { name: 'Girar monograma', exact: true }).click();
      await page.waitForTimeout(1400);
      assert(await difference(paused, await canvas.screenshot()) > .01, 'Manual controls remain usable while paused');
      await page.getByRole('button', { name: 'Retomar animações', exact: true }).click();
      await page.mouse.wheel(0, 370); await page.waitForTimeout(1200);
      await page.screenshot({ path: 'qa/3d-scroll.png' });
      assert(await page.evaluate(() => window.scrollY) > 250, 'Native wheel scroll remains available');
      await page.locator('#work').scrollIntoViewIfNeeded(); await page.waitForTimeout(800);
      await page.screenshot({ path: 'qa/3d-work.png' });
      await page.locator('.immersive-preview').scrollIntoViewIfNeeded();
      await expect(page.locator('.showcase-3d-scene')).toHaveAttribute('data-state', 'ready');
      await page.waitForTimeout(800);
      await pixels(page.locator('.showcase-3d-scene canvas'));
      await page.screenshot({ path: 'qa/3d-showcase.png' });
      await page.locator('#process').scrollIntoViewIfNeeded(); await page.waitForTimeout(900);
      await page.screenshot({ path: 'qa/3d-process.png' });
    }
    if (width === 390) {
      await page.locator('.immersive-preview').scrollIntoViewIfNeeded();
      await expect(page.locator('.showcase-3d-scene')).toHaveAttribute('data-state', 'ready');
      await pixels(page.locator('.showcase-3d-scene canvas'));
      await page.screenshot({ path: 'qa/3d-showcase-mobile.png' });
    }
    await page.close();
  }

  const reduced = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await reduced.goto(`${baseURL}/pt`, { waitUntil: 'networkidle' });
  await expect(reduced.locator('.hero-3d-scene')).toHaveAttribute('data-state', 'ready');
  const reducedCanvas = reduced.locator('.hero-3d-scene canvas');
  const first = await reducedCanvas.screenshot();
  await reduced.mouse.move(1300, 500); await reduced.waitForTimeout(600);
  assert(await difference(first, await reducedCanvas.screenshot()) < .001, 'Reduced motion must stay still');
  await reduced.setViewportSize({ width: 390, height: 844 });
  await reduced.waitForTimeout(400);
  await pixels(reducedCanvas);
  report.interactions.reducedMotion = true;
  await reduced.close();

  const fallback = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await fallback.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, ...args) { return type === 'webgl2' ? null : getContext.call(this, type, ...args); };
  });
  await fallback.goto(`${baseURL}/pt`, { waitUntil: 'networkidle' });
  await expect(fallback.locator('.hero-3d-scene')).toHaveAttribute('data-state', 'fallback');
  await expect(fallback.locator('.monogram-stage')).toHaveCSS('opacity', '1');
  await fallback.locator('.immersive-preview').scrollIntoViewIfNeeded();
  await expect(fallback.locator('.showcase-3d-scene')).toHaveAttribute('data-state', 'fallback');
  await expect(fallback.locator('.preview-fallback')).toHaveCSS('opacity', '1');
  report.interactions.noWebGLFallback = true;
  await fallback.close();
  assert.deepEqual(report.errors, [], 'No console or page errors');
  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser.close();
  await writeFile('qa/3d-verification.json', JSON.stringify(report, null, 2));
}
