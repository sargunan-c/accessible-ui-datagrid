import { expect, test } from '@playwright/test';

test.describe('Data Grid Visual Regression', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-reduced-motion', 'true');
    });
    await page.getByRole('grid').waitFor({ state: 'visible' });
  });

  test('1. Default grid', async ({ page }) => {
    const gridShell = page.locator('#data-grid');
    await expect(gridShell).toHaveScreenshot('datagrid-default.png');
  });

  test('2. Sorted grid', async ({ page }) => {
    await page.getByRole('button', { name: 'Sort by Employee Name' }).click();
    const gridShell = page.locator('#data-grid');
    await expect(gridShell).toHaveScreenshot('datagrid-sorted.png');
  });

  test('3. Selected rows', async ({ page }) => {
    const checkboxes = page.locator('[data-testid="grid-body"] input[type="checkbox"]');
    await checkboxes.nth(0).click();
    await checkboxes.nth(2).click({ modifiers: ['Shift'] });
    const gridShell = page.locator('#data-grid');
    await expect(gridShell).toHaveScreenshot('datagrid-selected.png');
  });

  test('4. Pinned columns', async ({ page }) => {
    await page.getByRole('button', { name: 'Pin Department left' }).click();
    await page.getByRole('button', { name: 'Pin Salary right' }).click();
    const gridShell = page.locator('#data-grid');
    await expect(gridShell).toHaveScreenshot('datagrid-pinned.png');
  });
});
