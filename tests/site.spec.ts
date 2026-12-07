import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { projects, filters } from '../src/content/projects';
import { studio, locales } from '../src/lib/config';
import { dictionaries } from '../src/content/dictionaries';

for (const locale of locales) {
  test(`${locale} · metadata, portfolio and contact destinations`, async ({ page }) => {
    const d = dictionaries[locale];
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/' + locale);
    await expect(page).toHaveTitle(d.meta.title);
    await expect(page.locator('html')).toHaveAttribute('lang', locale === 'pt' ? 'pt-BR' : locale);
    await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute('href', /\/pt$/);
    const gallery = page.locator('#portfolio-gallery');
    await expect(gallery.locator('a')).toHaveCount(7);
    for (const project of projects) await expect(gallery.locator(`a[href="${project.url}"]`)).toContainText(project.name);
    for (const filter of filters.slice(1)) {
      await page.getByRole('button', { name: new RegExp(d.work[filter]) }).click();
      await expect(gallery.locator('a')).toHaveCount(projects.filter(project => project.category === filter).length);
    }
    await page.locator('.hero-ctas').getByRole('link', { name: d.previewCta }).click();
    await expect(page.locator('#contact select')).toHaveValue('preview');
    await page.locator('#contact textarea').fill('Açaí & café + 100%');
    for (const partner of studio.partners) {
      const card = page.locator('.partner-card').filter({ hasText: partner.name });
      const whatsapp = new URL((await card.locator('a').first().getAttribute('href'))!);
      expect(whatsapp.pathname).toBe('/' + partner.digits);
      expect(whatsapp.searchParams.get('text')).toBe(d.contact.previewMessage + '\n\nAçaí & café + 100%');
      const mail = new URL((await card.locator('a').last().getAttribute('href'))!);
      expect(mail.pathname).toBe(partner.email);
      expect(mail.searchParams.get('body')).toBe(whatsapp.searchParams.get('text'));
      expect(mail.searchParams.get('subject')).toContain(d.contact.preview);
    }
    await page.locator('#contact select').selectOption('project');
    await expect(page.locator('.partner-card a').first()).toHaveAttribute('href', new RegExp(encodeURIComponent(d.contact.projectMessage).slice(0, 20)));
    await expect(page).not.toHaveURL(/preview=1/);
  });
}
for (const width of [320, 390, 768, 1024, 1440]) {
  test(`Layout ${width}px, navigation and images`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page).toHaveURL(/\/pt$/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    if (width < 900) {
      const menu = page.getByRole('button', { name: 'Abrir menu' });
      await menu.click();
      await page.locator('#mobile-menu a[href="#work"]').click();
      await expect(page.locator('#mobile-menu')).toHaveCount(0);
    }
    for (const img of await page.locator('.work-cover img').all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    }
    await page.goto('/pt?preview=1#contact');
    await expect(page.locator('#contact select')).toHaveValue('preview');
  });
}
test('Accessibility of Portuguese landing page', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/pt');
  const result = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
  expect(result.violations.map(v => [v.id, v.nodes.map(n => [n.target,n.failureSummary])])).toEqual([]);
});
test('Independent animation controls', async ({ page }) => {
  await page.goto('/pt');
  await page.getByRole('button', { name: 'Pausar animações' }).click();
  await expect(page.locator('#top')).toHaveAttribute('data-motion-paused', 'true');
  await page.getByRole('button', { name: 'Retomar animações' }).click();
  await page.getByRole('button', { name: 'Pausar movimento', exact: true }).click();
  await expect(page.locator('.positioning')).toHaveClass(/is-paused/);
});
