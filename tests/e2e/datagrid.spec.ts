import { expect, test } from '@playwright/test';

test.describe('Enterprise Data Grid & Demo E2E', () => {
  test('exercises all 15 required grid and demo scenarios', async ({ page }) => {
    // 1. Load the demo
    await page.goto('/');
    const grid = page.getByRole('grid', { name: 'Employee Directory 100K Data Grid' });
    await expect(grid).toBeVisible();

    // 2. Verify dataset count and virtualized DOM row count
    await expect(page.getByTestId('footer-total-records')).toContainText('100,000');
    await expect(page.getByTestId('footer-filtered-records')).toContainText('100,000');
    const mountedRows = page.locator('[data-testid="grid-body"] [role="row"]');
    const rowCount = await mountedRows.count();
    expect(rowCount).toBeGreaterThan(5);
    expect(rowCount).toBeLessThan(40);

    // 3. Sort an employee column
    const sortBtn = page.getByRole('button', { name: 'Sort by Employee Name' });
    const empHeader = sortBtn.locator('xpath=ancestor::*[@role="columnheader"][1]');
    await sortBtn.click();
    await expect(empHeader).toHaveAttribute('aria-sort', 'ascending');

    // 12 (part 1). Verify screen-reader announcement content on sort
    await expect(page.getByTestId('grid-live-region')).toHaveText(
      'Sorted by Employee Name, ascending',
    );

    // 4. Resize a column using pointer drag
    const initialWidth = await empHeader.evaluate((el) => el.getBoundingClientRect().width);
    const resizeBtn = page.getByRole('button', { name: 'Resize Employee Name column' });
    const box = await resizeBtn.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width / 2 + 60, box.y + box.height / 2);
      await page.mouse.up();
    }
    const resizedWidth = await empHeader.evaluate((el) => el.getBoundingClientRect().width);
    expect(resizedWidth).toBeGreaterThan(initialWidth + 30);

    // 5. Pin a column left
    await page.getByRole('button', { name: 'Pin Department left' }).click();
    const deptHeader = page.locator('[data-column-id="department"]');
    await expect(deptHeader).toHaveAttribute('data-pinned', 'left');
    await expect(page.getByTestId('grid-live-region')).toHaveText(
      'Pinned Department column to left',
    );

    // 6. Pin a column right
    await page.getByRole('button', { name: 'Pin Salary right' }).click();
    const salaryHeader = page.locator('[data-column-id="salary"]');
    await expect(salaryHeader).toHaveAttribute('data-pinned', 'right');
    await expect(page.getByTestId('grid-live-region')).toHaveText(
      'Pinned Salary column to right',
    );

    // 7. Select one row
    const firstCheckbox = page
      .locator('[data-testid="grid-body"] input[type="checkbox"]')
      .first();
    await firstCheckbox.click();
    await expect(page.getByTestId('footer-selected-rows')).toContainText('Selected: 1');

    // 8. Select multiple rows (Shift+click range)
    const fourthCheckbox = page
      .locator('[data-testid="grid-body"] input[type="checkbox"]')
      .nth(3);
    await fourthCheckbox.click({ modifiers: ['Shift'] });
    await expect(page.getByTestId('footer-selected-rows')).toContainText('Selected: 4');
    await expect(page.getByTestId('grid-live-region')).toHaveText('4 rows selected');

    // 9. Navigate using arrow keys
    const cell00 = grid.locator('[data-row-index="0"][data-col-index="0"]');
    await cell00.focus();
    await page.keyboard.press('ArrowRight');
    await expect(grid.locator('[data-row-index="0"][data-col-index="1"]')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(grid.locator('[data-row-index="1"][data-col-index="1"]')).toBeFocused();

    // 10. Navigate using Home and End
    await page.keyboard.press('End');
    await expect(grid.locator('[data-row-index="1"][data-col-index="10"]')).toBeFocused();
    await page.keyboard.press('Home');
    await expect(grid.locator('[data-row-index="1"][data-col-index="0"]')).toBeFocused();

    // 11. Navigate using PageDown and PageUp
    await page.keyboard.press('PageDown');
    await expect(grid.locator('[data-row-index="13"][data-col-index="0"]')).toBeFocused();
    await page.keyboard.press('PageUp');
    await expect(grid.locator('[data-row-index="1"][data-col-index="0"]')).toBeFocused();

    // 13. Search records
    const searchInput = page.getByLabel('Search employees');
    await searchInput.fill('Ada');
    const filteredLocator = page.getByTestId('footer-filtered-records');
    await expect(filteredLocator).not.toContainText('100,000');
    const afterSearchText = await filteredLocator.textContent();

    // 14. Apply department filters
    await page.getByLabel('Department', { exact: true }).selectOption('Engineering');
    await expect(filteredLocator).not.toHaveText(afterSearchText ?? '');

    await page.getByRole('button', { name: 'Reset filters' }).click();
    await expect(page.getByTestId('footer-filtered-records')).toContainText('100,000');

    // 15. Change theme
    const themeToggle = page.getByTestId('theme-toggle');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await themeToggle.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });
});
