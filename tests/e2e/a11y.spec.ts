import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

async function assertNoSeriousViolations(
  page: import('@playwright/test').Page,
  include?: string,
) {
  const builder = new AxeBuilder({ page });
  if (include) {
    builder.include(include);
  }
  const results = await builder.analyze();
  const severe = results.violations.filter(
    (v) => v.impact === 'serious' || v.impact === 'critical',
  );
  expect(severe, JSON.stringify(severe, null, 2)).toEqual([]);
}

test.describe('axe-core Accessibility Audits', () => {
  test('Component gallery has zero serious/critical violations', async ({ page }) => {
    await page.goto('/');
    await assertNoSeriousViolations(page, '#components');
  });

  test('Default Data Grid has zero serious/critical violations', async ({ page }) => {
    await page.goto('/');
    await assertNoSeriousViolations(page, '#data-grid');
  });

  test('Sorted Data Grid has zero serious/critical violations', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Sort by Employee Name' }).click();
    await assertNoSeriousViolations(page, '#data-grid');
  });

  test('Selected Data Grid has zero serious/critical violations', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-testid="grid-body"] input[type="checkbox"]').first().click();
    await assertNoSeriousViolations(page, '#data-grid');
  });

  test('Pinned Data Grid has zero serious/critical violations', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Pin Department left' }).click();
    await page.getByRole('button', { name: 'Pin Salary right' }).click();
    await assertNoSeriousViolations(page, '#data-grid');
  });

  test('Modal dialog has zero serious/critical violations', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Open Modal Dialog' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await assertNoSeriousViolations(page);
  });

  test('Toast notifications have zero serious/critical violations', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Success Toast' }).click();
    await page.getByRole('button', { name: 'Error Toast' }).click();
    await expect(page.getByTestId('toast-viewport')).toBeVisible();
    await assertNoSeriousViolations(page);
  });
});
