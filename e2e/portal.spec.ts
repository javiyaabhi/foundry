import { expect, test } from '@playwright/test';

test('post, search, change view, and remove a report', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'I found something' }).click();
  await page.getByLabel('Item name').fill('Found stainless bottle');
  await page.getByLabel('Where?').fill('Student centre');
  await page.getByLabel(/Description/).fill('Silver bottle beside the information desk');
  await page.getByLabel(/Phone number/).fill('+15551234567');
  await page.getByRole('button', { name: 'Post to the board' }).click();

  await expect(page.getByRole('heading', { name: 'Found stainless bottle' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Call reporter at +15551234567' })).toHaveAttribute('href', 'tel:+15551234567');
  await expect(page.getByText('Your report is on the board. Thanks for helping!')).toBeVisible();

  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  await page.getByLabel('Filter from date').fill(today);
  await page.getByLabel('Filter to date').fill(today);
  await expect(page.getByRole('heading', { name: 'Found stainless bottle' })).toBeVisible();

  await page.getByRole('textbox', { name: 'Search reports' }).fill('silver bottle');
  await expect(page.getByRole('heading', { name: 'Found stainless bottle' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Search reports' }).fill(today);
  await expect(page.getByRole('heading', { name: 'Found stainless bottle' })).toBeVisible();
  await page.getByRole('button', { name: 'Table', exact: true }).click();
  await expect(page.getByRole('table')).toBeVisible();
  await page.getByRole('button', { name: 'Edit Found stainless bottle' }).click();
  await page.getByLabel('Where?').fill('Main library');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Your report has been updated.')).toBeVisible();
  const updatedRow = page.getByRole('row', { name: /Found stainless bottle/ });
  await expect(updatedRow).toContainText('Main library');
  await expect(updatedRow.locator('td').nth(5)).not.toBeEmpty();
  await page.getByRole('button', { name: 'Delete Found stainless bottle' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: /Remove report/ }).click();
  await expect(page.getByText('Report removed from the board.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Found stainless bottle' })).toHaveCount(0);
});
