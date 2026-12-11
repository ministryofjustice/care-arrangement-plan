import { expect, test } from '@playwright/test';

import { completeOnboardingFlow, fillNumberOfChildrenAndDetails } from './fixtures/test-helpers';

test('shows a plan created from the adults page on the account page', async ({ page }) => {
  const childName = `Child${Date.now()}`;
  const firstAdult = `Adult${Date.now()}`;
  const secondAdult = `Carer${Date.now()}`;

  await completeOnboardingFlow(page);
  await fillNumberOfChildrenAndDetails(page, 1, [childName]);
  await expect(page).toHaveURL(/about-the-adults/);

  await page.fill('input[name="initial-adult-name"]', firstAdult);
  await page.fill('input[name="secondary-adult-name"]', secondAdult);
  await page.getByRole('button', { name: /continue/i }).click();
  await expect(page).toHaveURL(/\/make-a-plan/);

  await page.goto('/login-account');
  await expect(page.getByRole('cell', { name: childName })).toBeVisible();
  await expect(page.getByRole('cell', { name: `${firstAdult} and ${secondAdult}` })).toBeVisible();
});
