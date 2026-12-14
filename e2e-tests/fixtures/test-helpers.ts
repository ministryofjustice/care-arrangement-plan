import { expect, Page, Route } from '@playwright/test';

const SERVICE_ERROR_MESSAGE = 'Sorry, there is a problem with the service';

const SERVICE_ERROR_HTML = `<h1>${SERVICE_ERROR_MESSAGE}</h1><p>You can try reloading the page or <a href="/">start again</a>.</p>`;

export async function interceptPostWithError(page: Page, urlPattern: string | RegExp, status: number = 500) {
  await page.route(urlPattern, (route: Route) => {
    if (route.request().method() === 'POST') {
      return route.fulfill({
        status,
        contentType: 'text/html',
        body: SERVICE_ERROR_HTML,
      });
    }
    return route.continue();
  });
}

/**
 * Intercept POST requests and fail only the first N attempts, then let subsequent requests through.
 */
export async function interceptPostWithTransientError(
  page: Page,
  urlPattern: string | RegExp,
  { status = 500, failCount = 1 }: { status?: number; failCount?: number } = {},
) {
  let requestCount = 0;
  await page.route(urlPattern, (route: Route) => {
    if (route.request().method() === 'POST') {
      requestCount++;
      if (requestCount <= failCount) {
        return route.fulfill({
          status,
          contentType: 'text/html',
          body: SERVICE_ERROR_HTML,
        });
      }
      return route.continue();
    }
    return route.continue();
  });
}

export async function expectServiceErrorPage(page: Page) {
  await expect(page.locator('h1')).toContainText(SERVICE_ERROR_MESSAGE);
}

export function getRadioYes(page: Page) {
  return page.getByRole('radio', { name: 'Yes', exact: true });
}

export function getRadioNo(page: Page) {
  return page.getByRole('radio', { name: 'No', exact: true });
}

export async function continueWithoutSigningIn(page: Page) {
  await page.getByRole('radio', { name: /start a new plan without signing in/i }).check();
  await page.getByRole('button', { name: /^continue$/i }).click();
}

export async function startJourney(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: /start now/i }).click();
  await continueWithoutSigningIn(page);
}

export async function goToSafetyCheck(page: Page) {
  await getRadioNo(page).check();
  await page.getByRole('button', { name: /continue/i }).click();
  await expect(page).toHaveURL(/\/safety-check/);
}

export async function completeSafetyChecks(page: Page) {
  await goToSafetyCheck(page);

  await getRadioNo(page).check();
  await page.getByRole('button', { name: /continue/i }).click();
}

async function clickContinue(page: Page, nextUrl: RegExp) {
  await Promise.all([
    page.waitForURL(nextUrl),
    page.getByRole('button', { name: /^continue$/i }).click(),
  ]);
}

export async function completeOnboardingFlow(page: Page) {
  await startJourney(page);
  await completeSafetyChecks(page);

  // do-whats-best page - check the required checkbox (note: uses fancy apostrophe)
  await page.getByRole('checkbox', { name: /I will put my children.s needs first/i }).check();
  await clickContinue(page, /\/court-order-check/);

  // court-order-check
  await getRadioNo(page).check();
  await clickContinue(page, /\/number-of-children/);
}

export async function fillNumberOfChildren(page: Page, count: number) {
  // The number-of-children page uses a text input, not radio buttons
  await page.getByLabel(/How many children is this for/i).fill(count.toString());
  await clickContinue(page, /\/about-the-children/);
}

export async function fillChildDetails(page: Page, firstName: string, childIndex: number = 0) {
  // The about-the-children page only collects first names
  // Field name is 'child-name0', 'child-name1', etc.
  const fieldName = `child-name${childIndex}`;
  await page.fill(`input[name="${fieldName}"]`, firstName);
}

export async function fillAllChildrenAndContinue(page: Page, childNames: string[]) {
  // Fill all children's first names, then click continue once
  for (let i = 0; i < childNames.length; i++) {
    await fillChildDetails(page, childNames[i], i);
  }
  await clickContinue(page, /\/about-the-adults/);
}

export async function fillNumberOfChildrenAndDetails(page: Page, count: number, childNames: string[]) {
  await fillNumberOfChildren(page, count);
  for (let i = 0; i < childNames.length; i++) {
    await fillChildDetails(page, childNames[i], i);
  }
  await page.getByRole('button', { name: /continue/i }).click();
}

export async function fillAdultDetails(page: Page, adult1FirstName: string, adult2FirstName: string) {
  // The about-the-adults page only collects first names
  await page.fill('input[name="initial-adult-name"]', adult1FirstName);
  await page.fill('input[name="secondary-adult-name"]', adult2FirstName);
  await page.getByRole('button', { name: /continue/i }).click();
}

export async function navigateToTaskList(page: Page) {
  await completeOnboardingFlow(page);
  await fillNumberOfChildren(page, 1);
  await fillAllChildrenAndContinue(page, ['Test']);
  await fillAdultDetails(page, 'Parent', 'Guardian');
  await expect(page).toHaveURL(/\/make-a-plan/);
}

export async function acceptCookies(page: Page) {
  const cookieBanner = page.locator('.govuk-cookie-banner');
  const count = await cookieBanner.count();
  if (count > 0 && (await cookieBanner.isVisible())) {
    const acceptButton = cookieBanner.getByRole('button', { name: /accept/i });
    if ((await acceptButton.count()) > 0) {
      await acceptButton.click();
    }
  }
}

export function generateTestChildData(index: number) {
  const firstNames = ['Emma', 'Oliver', 'Sophia', 'James', 'Isabella'];

  return {
    firstName: firstNames[index % firstNames.length],
  };
}

export async function expectErrorSummaryVisible(page: Page, expectedTitle = 'There is a problem') {
  const errorSummary = page.locator('.govuk-error-summary');
  await expect(errorSummary).toBeVisible();
  await expect(page.locator('.govuk-error-summary__title')).toHaveText(expectedTitle);
}

export async function expectFieldError(page: Page, fieldId: string, errorMessage: string) {
  const errorElement = page.locator(`#${fieldId}-error`);
  await expect(errorElement).toBeVisible();
  await expect(errorElement).toContainText(errorMessage);

  const input = page.locator(`#${fieldId}`);
  await expect(input).toHaveClass(/govuk-input--error/);
}

export async function expectErrorSummaryLinkToField(page: Page, fieldId: string) {
  const errorLink = page.locator(`.govuk-error-summary__list a[href="#${fieldId}"]`);
  await expect(errorLink).toBeVisible();
}

export async function fillLivingAndVisitingSectionAndContinue(
  page: Page,
  url: RegExp,
  heading: string,
  choiceLabels: string[],
) {
  await expect(page).toHaveURL(url);
  await expect(page.locator('h1')).toContainText(heading);
  for (const label of choiceLabels) {
    await page.getByLabel(label).check();
  }
  if (!choiceLabels.includes('Another arrangement')) {
    await page.getByRole('button', { name: /continue/i }).click();
  }
}

export async function fillHandoversAndHolidaySectionAndContinue(
  page: Page,
  url: RegExp,
  heading: string | RegExp,
  choiceLabels: string[] = [],
) {
  await expect(page).toHaveURL(url);
  await expect(page.locator('h1')).toContainText(heading);
  for (const label of choiceLabels) {
    await page.getByLabel(label).check();
  }
  if (choiceLabels.length > 0) {
    await page.getByRole('button', { name: /continue/i }).click();
  }
}

export async function checkDataPersistsAndContinue(
  page: Page,
  choiceLabels: string[] = [],
  textArea: boolean = false,
  textAreaValue: string = '',
) {
  for (const label of choiceLabels) {
    await expect(page.getByLabel(label)).toBeChecked();
  }
  if (textArea) {
    await expect(page.locator('textarea:visible')).toHaveValue(textAreaValue);
  }
  await page.getByRole('button', { name: /continue/i }).click();
}

/**
 * Complete the Living and Visiting section with minimal required data
 */
export async function completeLivingAndVisitingSection(page: Page) {
  // Ensure we're on the task list
  await page.goto('/make-a-plan');

  // Click the first task in Living and Visiting section
  await page.getByRole('link', { name: /Where will the children spend most of their time/i }).click();

  // Where will the children spend most of their time - select first option (With Parent)
  await page.getByLabel(/with parent/i).check();
  await page.getByRole('button', { name: /continue/i }).click();

  // Check if we're on which-schedule page or back at task list
  await page.waitForLoadState('networkidle');
  const urlAfterMostlyLive = page.url();
  if (urlAfterMostlyLive.includes('which-schedule')) {
    await page.getByLabel(/week about/i).check();
    await page.getByRole('button', { name: /continue/i }).click();
  }

  // Check if we're on will-overnights-happen page or back at task list
  await page.waitForLoadState('networkidle');
  if (page.url().includes('will-overnights-happen')) {
    await page.getByLabel(/yes/i).first().check();
    await page.getByRole('button', { name: /continue/i }).click();

    // Which days overnight
    await page.getByLabel(/monday/i).check();
    await page.getByRole('button', { name: /continue/i }).click();
  }

  // Check if we're on will-daytime-visits-happen page or back at task list
  await page.waitForLoadState('networkidle');
  if (page.url().includes('will-daytime-visits-happen')) {
    await page.getByLabel(/no/i).first().check();
    await page.getByRole('button', { name: /continue/i }).click();
  }

  // Wait for return to task list
  await page.waitForURL(/\/make-a-plan/);
}

/**
 * Complete the Handover and Holidays section with minimal required data
 */
export async function completeHandoverAndHolidaysSection(page: Page) {
  // Get between households
  await page.getByRole('link', { name: /how will .* get between households/i }).click();
  await page.getByLabel(/parent collects/i).check();
  await page.getByRole('button', { name: /continue/i }).click();

  // Where handover - checkboxes (flows directly from previous page)
  await page.getByLabel(/at school/i).check();
  await page.getByRole('button', { name: /continue/i }).click();

  // Will change during school holidays (flows directly from previous page)
  await page.getByLabel(/yes/i).first().check();
  await page.getByRole('button', { name: /continue/i }).click();

  // How change during school holidays (flows directly from previous page)
  await page.fill('textarea', 'We will alternate holidays');
  await page.getByRole('button', { name: /continue/i }).click();

  // Items for changeover (flows directly from previous page)
  await page.getByLabel('Clothes and shoes').check();
  await page.getByLabel('School items').check();
  await page.getByRole('button', { name: 'Save and continue' }).click();

  await completeTravelQuestions(page);
}

/**
 * Complete travel abroad, travel documents, consent and travel information.
 * Starts on the travel abroad page and returns to the task list.
 */
export async function completeTravelQuestions(page: Page) {
  await expect(page).toHaveURL(/travel-abroad/);
  await page.getByLabel('At least 4 weeks').check();
  await page.getByRole('button', { name: 'Save and continue' }).click();

  await expect(page).toHaveURL(/travel-documents/);
  await page.getByRole('radio', { name: 'You', exact: true }).check();
  await page.getByRole('button', { name: 'Save and continue' }).click();

  await expect(page).toHaveURL(/consent-to-travel/);
  await page.getByRole('button', { name: 'Continue', exact: true }).click();

  await expect(page).toHaveURL(/travel-information/);
  await page.getByLabel('Travel information (dates, transport details)').check();
  await page.getByLabel('Emergency contact details').check();
  await page.getByRole('button', { name: 'Save and continue' }).click();

  await page.waitForURL(/\/make-a-plan/);
}

/**
 * Complete the Health section with minimal required data
 */
export async function completeChildHealthSection(page: Page) {
  await page.getByRole('link', { name: /routine decisions about .* health/i }).click();
  await page.getByLabel(/both parents will decide/i).check();
  await page.getByRole('button', { name: /save and continue/i }).click();
  await page.waitForURL(/\/child-health-needs/);
  await page.locator('#child-health-needs-description').fill('Regular check-ups and an inhaler when needed');
  await page.getByRole('button', { name: /save and continue/i }).click();
  await page.waitForURL(/\/make-a-plan/);
}

/**
 * Complete the Education section with minimal required data
 */
export async function completeEducationSection(page: Page) {
  await page.getByRole('link', { name: /information from .* school be shared/i }).click();
  await page.getByLabel(/both parents will receive information/i).check();
  await page.getByRole('button', { name: /save and continue/i }).click();
  await page.waitForURL(/\/education\/routine-decisions/);
  await page.getByLabel(/both parents will decide/i).check();
  await page.getByRole('button', { name: /save and continue/i }).click();
  await page.waitForURL(/\/education\/school-meetings/);
  await page.getByLabel(/both parents will attend/i).check();
  await page.getByRole('button', { name: /save and continue/i }).click();
  await page.waitForURL(/\/make-a-plan/);
}

/**
 * Complete the Special Days section with minimal required data
 */
export async function completeSpecialDaysSection(page: Page) {
  // What will happen
  await page.getByRole('link', { name: /what will happen on special days/i }).click();
  await page.fill('textarea', 'We will share birthdays and holidays equally');
  await page.getByRole('button', { name: /continue/i }).click();

  // Wait for return to task list
  await page.waitForURL(/\/make-a-plan/);
}

/**
 * Complete the Other Things section with minimal required data
 */
export async function completeOtherThingsSection(page: Page) {
  // What other things matter
  await page.getByRole('link', { name: /what other things matter to your children/i }).click();
  await page.fill('textarea', 'Regular communication about the children');
  await page.getByRole('button', { name: /continue/i }).click();

  // Wait for return to task list
  await page.waitForURL(/\/make-a-plan/);
}

/**
 * Complete the Rules and Behaviour section with minimal required data
 */
export async function completeRulesAndBehaviourSection(page: Page) {
  await page.getByRole('link', { name: /how will rules and behaviour be managed/i }).click();
  await expect(page).toHaveURL(/\/decision-making\/rules-and-behaviour/);
  await page.fill('textarea', 'Consistent bedtime and screen time routines');
  await page.getByRole('button', { name: /continue/i }).click();
  await page.waitForURL(/\/decision-making\/plan-last-minute-changes/);
  await page.goto('/make-a-plan');
}

/**
 * Complete the Decision Making section with minimal required data
 */
export async function completeDecisionMakingSection(page: Page) {
  // Plan last minute changes - checkboxes
  await page.getByRole('link', { name: /how should last-minute changes be communicated/i }).click();
  await page.getByLabel(/with a phone call/i).check();
  await page.getByRole('button', { name: /continue/i }).click();

  // Plan long term notice - radio buttons (flows directly from previous page)
  await page.getByLabel(/2 weeks/i).check();
  await page.getByRole('button', { name: /continue/i }).click();

  // Plan review - text inputs for months/years (flows directly from previous page)
  await page.getByLabel(/months/i).fill('6');
  await page.getByRole('button', { name: /continue/i }).click();

  // Wait for return to task list
  await page.waitForURL(/\/make-a-plan/);
}

/**
 * Complete a minimal journey through all sections
 * This completes the minimum required to reach check your answers
 */
export async function completeMinimalJourney(page: Page) {
  // Complete onboarding to reach task list
  await navigateToTaskList(page);

  // Complete all required sections
  await completeLivingAndVisitingSection(page);
  await completeHandoverAndHolidaysSection(page);
  await completeChildHealthSection(page);
  await completeEducationSection(page);
  await completeSpecialDaysSection(page);
  await completeOtherThingsSection(page);
  await completeRulesAndBehaviourSection(page);
  await completeDecisionMakingSection(page);

  // Return to task list
  await page.goto('/make-a-plan');
}
