import { test, expect } from '@playwright/test';

test('given empty app when user adds and completes todo then filters work', async ({ page, request }) => {
  await request.delete('http://127.0.0.1:3000/api/todos/reset');
  await page.goto('/');

  await page.getByLabel('What needs to be done?').fill('Ship simpletodo');
  await page.getByLabel('What needs to be done?').press('Enter');

  await expect(page.getByText('Ship simpletodo')).toBeVisible();

  await page.getByLabel('Mark "Ship simpletodo" complete').check();
  await page.getByRole('link', { name: 'Completed' }).click();

  await expect(page.getByText('Ship simpletodo')).toBeVisible();

  await page.getByRole('link', { name: 'Active' }).click();
  await expect(page.getByText('Ship simpletodo')).not.toBeVisible();
});
