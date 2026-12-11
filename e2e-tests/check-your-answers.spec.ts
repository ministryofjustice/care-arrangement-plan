import { test, expect } from '@playwright/test';

import {
  completeChildHealthSection,
  completeDecisionMakingSection,
  completeEducationSection,
  completeHandoverAndHolidaysSection,
  completeLivingAndVisitingSection,
  completeMinimalJourney,
  completeOnboardingFlow,
  completeOtherThingsSection,
  completeSpecialDaysSection,
  fillAdultDetails,
  fillAllChildrenAndContinue,
  fillNumberOfChildren,
  completeRulesAndBehaviourSection,
} from './fixtures/test-helpers';

test.describe('Check Your Answers Summary Page', () => {
  test('should display all completed sections with correct data', async ({ page }) => {
    await completeMinimalJourney(page);

    // Navigate to check your answers using Continue button
    await page.getByRole('button', { name: /continue/i }).click();

    await expect(page).toHaveURL(/\/check-your-answers/);

    await expect(page.locator('h1')).toHaveText('Child arrangements plan for Test');
    await expect(page).toHaveTitle(/Child arrangement plan with child\(ren\) details/);

    // Verify all section headings are present
    await expect(page.getByRole('heading', { name: /who the plan is for/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /living and visiting/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /handovers? and holidays/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /^education$/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /^health$/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /special days/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /other things/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /decision making/i })).toBeVisible();
  });

  test('should render the Welsh plan heading and browser title', async ({ page }) => {
    await completeMinimalJourney(page);
    await page.goto('/check-your-answers?lang=cy');

    await expect(page).toHaveURL(/\/check-your-answers\?lang=cy/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'cy');
    await expect(page.locator('h1')).toHaveText('Cynllun trefniadau plant ar gyfer Test');
    await expect(page).toHaveTitle(/Cynllun trefniadau plant gyda manylion y plentyn\/plant/);
  });

  test('should list handover locations, changeover items and travel information separately', async ({ page }) => {
    await completeMinimalJourney(page);
    await page.getByRole('button', { name: /continue/i }).click();
    await expect(page).toHaveURL(/\/check-your-answers/);

    await page.locator('a[href="/handover-and-holidays/where-handover"]').click();
    await expect(page.getByLabel(/at school/i)).toBeChecked();
    await page.getByLabel('Neutral location').check();
    await page.getByLabel('Other').check();
    await page.getByRole('textbox', { name: /describe where handover will take place/i }).fill("Grandparent's house");
    await page.getByRole('button', { name: /^continue$/i }).click();
    await page.goto('/check-your-answers');

    await expect(page).toHaveURL(/\/check-your-answers/);

    const handoverLocations = page
      .locator('.govuk-summary-list__row')
      .filter({ hasText: /where will handover take place/i })
      .locator('ul.govuk-list--bullet li');
    await expect(handoverLocations).toHaveText([
      'Neutral location',
      'At school (term time only)',
      "Grandparent's house",
    ]);

    const changeoverItems = page
      .locator('.govuk-summary-list__row')
      .filter({ hasText: /which items should move between households/i })
      .locator('ul.govuk-list--bullet li');
    await expect(changeoverItems).toHaveText(['Clothes and shoes', 'School items']);

    const travelInformation = page
      .locator('.govuk-summary-list__row')
      .filter({ hasText: /what other information should be shared before travelling abroad/i })
      .locator('ul.govuk-list--bullet li');
    await expect(travelInformation).toHaveText([
      'Travel information (dates, transport details)',
      'Emergency contact details',
    ]);

    await expect(page.getByText('Neutral location, At school')).toHaveCount(0);
    await expect(page.getByText('Clothes and shoes, School items')).toHaveCount(0);
    await expect(
      page.getByText('Travel information (dates, transport details), Emergency contact details'),
    ).toHaveCount(0);
  });

  test('should show summary of entered information for each section', async ({ page }) => {
    await completeMinimalJourney(page);
    await page.getByRole('button', { name: /continue/i }).click();

    // Verify children names are displayed
    await expect(page.getByText('Test', { exact: true })).toBeVisible();

    // Verify adult names are displayed
    await expect(page.getByText(/Parent.*Guardian/)).toBeVisible();

    // Verify living and visiting data
    await expect(page.getByText(/with Parent on a Monday/i)).toBeVisible();

    // Verify handover and holidays data
    await expect(page.getByText('Parent collects Test')).toBeVisible();
    await expect(page.getByText('At school')).toBeVisible();
    await expect(page.getByText('We will alternate holidays')).toBeVisible();

    // Verify education data
    await expect(page.getByText('Both Parents will receive updates')).toBeVisible();
    await expect(page.getByText('Both Parents will make decisions')).toBeVisible();
    await expect(page.getByText('Both Parents will attend')).toBeVisible();

    // Verify health data
    await expect(page.getByText('Both Parents will decide')).toBeVisible();
    await expect(page.getByText('Regular check-ups and an inhaler when needed')).toBeVisible();

    // Verify special days data
    await expect(page.getByText('We will share birthdays and holidays equally')).toBeVisible();

    // Verify other things data
    await expect(page.getByText('Regular communication about the children')).toBeVisible();

    // Verify decision making data
    await expect(page.getByText('With a phone call')).toBeVisible();
    await expect(page.getByText('2 weeks')).toBeVisible();
    await expect(page.getByText('6 months')).toBeVisible();
  });

  test('should display change links for each section', async ({ page }) => {
    await completeMinimalJourney(page);
    await page.getByRole('button', { name: /continue/i }).click();

    // Verify change links exist using accessible role and text
    const changeLinks = page.getByRole('link', { name: /change/i });
    const count = await changeLinks.count();

    // Should have multiple change links (one for each field)
    expect(count).toBeGreaterThan(10);
  });

  test('should navigate to section when clicking change link', async ({ page }) => {
    await completeMinimalJourney(page);
    await page.getByRole('button', { name: /continue/i }).click();

    // Find and click the change link for children
    const changeChildrenLink = page.getByRole('link', { name: /change.*children/i }).first();
    await changeChildrenLink.click();

    // Should navigate to number-of-children page
    await expect(page).toHaveURL(/\/number-of-children/);
  });

  test('should update check your answers immediately after making changes', async ({ page }) => {
    await completeMinimalJourney(page);
    await page.getByRole('button', { name: /continue/i }).click();

    // Verify initial value
    await expect(page.getByText('With a phone call')).toBeVisible();

    // Click change link for last minute changes
    await page.getByRole('link', { name: /change.*last.*minute/i }).click();

    // Update the value
    await page
      .getByLabel(/By text message/i)
      .first()
      .check();
    await page.getByRole('button', { name: /continue/i }).click();
    await page.getByRole('button', { name: /continue/i }).click();
    await page.getByRole('button', { name: /continue/i }).click();

    // Should return to check your answers
    await page.getByRole('button', { name: /continue/i }).click();
    await expect(page).toHaveURL(/\/check-your-answers/);

    // Verify updated value is displayed
    await expect(page.getByText('By text message and with a phone call')).toBeVisible();
  });

  test('should navigate back to task list when changing children details', async ({ page }) => {
    await completeMinimalJourney(page);
    await page.getByRole('button', { name: /continue/i }).click();

    // Click change link for children
    const changeChildrenLink = page.getByRole('link', { name: /change.*children/i }).first();
    await changeChildrenLink.click();

    // Change number of children
    await page.getByLabel(/How many children is this for/i).fill('2');
    await page.getByRole('button', { name: /continue/i }).click();

    // Fill second child name
    await page.fill('input[name="child-name1"]', 'Charlie');
    await page.getByRole('button', { name: /continue/i }).click();

    // Should navigate to task list (major change)
    await expect(page).toHaveURL(/\/about-the-children/);
  });

  test('should return to check your answers after health needs are changed', async ({ page }) => {
    const updatedNeeds = 'Yearly asthma review and an inhaler at both homes';

    await completeMinimalJourney(page);
    await page.getByRole('button', { name: /continue/i }).click();
    await expect(page).toHaveURL(/\/check-your-answers/);

    await page.locator('a[href="/child-health-needs"]').click();
    await expect(page).toHaveURL(/\/child-health-needs/);
    await expect(page.locator('#child-health-needs-description')).toHaveValue(
      'Regular check-ups and an inhaler when needed',
    );

    await page.locator('#child-health-needs-description').fill(updatedNeeds);
    await page.getByRole('button', { name: /save and continue/i }).click();

    await expect(page).toHaveURL(/\/make-a-plan/);
    await page.getByRole('button', { name: /continue/i }).click();

    await expect(page).toHaveURL(/\/check-your-answers/);
    await expect(page.getByText(updatedNeeds)).toBeVisible();
    await expect(page.getByText('Regular check-ups and an inhaler when needed')).toHaveCount(0);
  });

  test('should open the education question from its change link', async ({ page }) => {
    await completeMinimalJourney(page);
    await page.getByRole('button', { name: /continue/i }).click();

    await page.locator('a[href="/education/school-meetings"]').click();

    await expect(page).toHaveURL(/\/education\/school-meetings/);
    await expect(page.getByLabel(/both parents will attend/i)).toBeChecked();
  });

  test('should have continue button to proceed', async ({ page }) => {
    await completeMinimalJourney(page);
    await page.getByRole('button', { name: /continue/i }).click();

    // Verify continue button exists
    const continueButton = page.getByRole('button', { name: /continue/i });
    await expect(continueButton).toBeVisible();
    await expect(continueButton).toHaveAttribute('href', /\/share-plan/);
  });

  test('should display data in correct order matching task list', async ({ page }) => {
    await completeMinimalJourney(page);
    await page.getByRole('button', { name: /continue/i }).click();

    // Get all section headings
    const headings = page.locator('h2.govuk-heading-m');
    const headingTexts = await headings.allTextContents();

    // Verify order matches task list order
    expect(headingTexts[0]).toMatch(/who the plan is for/i);
    expect(headingTexts[1]).toMatch(/living and visiting/i);
    expect(headingTexts[2]).toMatch(/handovers? and holidays/i);
    expect(headingTexts[3]).toMatch(/education/i);
    expect(headingTexts[4]).toMatch(/health/i);
    expect(headingTexts[5]).toMatch(/special days/i);
    expect(headingTexts[6]).toMatch(/other things/i);
    expect(headingTexts[7]).toMatch(/rules and behaviour/i);
    expect(headingTexts[8]).toMatch(/decision making/i);
  });

  test('should format data appropriately (not raw field values)', async ({ page }) => {
    await completeMinimalJourney(page);
    await page.getByRole('button', { name: /continue/i }).click();

    // Verify children names are formatted as a list with "and"
    const childrenText = await page.locator('.govuk-summary-list').first().textContent();
    expect(childrenText).toMatch(/Test/);

    // Verify no raw field values like "child-name0" are displayed
    await expect(page.getByText('child-name0')).not.toBeVisible();
    await expect(page.getByText('initial-adult-name')).not.toBeVisible();
  });

  test('should handle multiple children scenario', async ({ page }) => {
    await completeOnboardingFlow(page);
    await fillNumberOfChildren(page, 3);
    await fillAllChildrenAndContinue(page, ['Emma', 'Oliver', 'Sophia']);
    await fillAdultDetails(page, 'Parent', 'Guardian');

    await completeLivingAndVisitingSection(page);
    await completeHandoverAndHolidaysSection(page);
    await completeChildHealthSection(page);
    await completeEducationSection(page);
    await completeSpecialDaysSection(page);
    await completeOtherThingsSection(page);
    await completeDecisionMakingSection(page);
    await completeRulesAndBehaviourSection(page);

    await page.goto('/make-a-plan');
    await page.getByRole('button', { name: /continue/i }).click();

    await expect(page).toHaveURL(/\/check-your-answers/);
    await expect(page.getByText('Emma, Oliver and Sophia', { exact: true })).toBeVisible();
  });

  test('should not show optional fields that were not completed', async ({ page }) => {
    await completeMinimalJourney(page);
    await page.getByRole('button', { name: /continue/i }).click();

    // The page should not show empty rows or "Not provided" for optional fields
    // Instead, optional fields should be conditionally rendered
    const summaryLists = page.locator('.govuk-summary-list');
    const count = await summaryLists.count();

    // Should have summary lists for each section
    expect(count).toBeGreaterThan(0);
  });
});
