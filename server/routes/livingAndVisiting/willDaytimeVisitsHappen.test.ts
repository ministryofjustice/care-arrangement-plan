import { SessionData } from 'express-session';
import { JSDOM } from 'jsdom';
import request from 'supertest';

import formFields from '../../constants/formFields';
import paths from '../../constants/paths';
import testAppSetup from '../../test-utils/testAppSetup';
import { flashMock, flashMockErrors, sessionMock } from '../../test-utils/testMocks';
import { getCurrentPlan, ensureCurrentPlan } from '../../utils/sessionHelpers';

const app = testAppSetup();

const session: Partial<SessionData> = {
  currentPlanId: 'plan-1',
  plans: [{
    arrangementId: 'anonymous',
    planId: 'plan-1',
    namesOfChildren: ['James', 'Rachel', 'Jack'],
    numberOfChildren: 3,
    initialAdultName: 'Sarah',
    secondaryAdultName: 'Steph',
    livingAndVisiting: {
    mostlyLive: {
      where: 'withInitial',
    },
  }
  }]
};

describe(paths.LIVING_VISITING_WILL_DAYTIME_VISITS_HAPPEN, () => {
  describe('GET', () => {
    beforeEach(() => {
      Object.assign(sessionMock, structuredClone(session));
    });

    it('should render the will daytime visits happen page for the primary adult', async () => {
      ensureCurrentPlan(sessionMock).numberOfChildren = 1;
      ensureCurrentPlan(sessionMock).namesOfChildren = ['James'];

      const response = await request(app)
        .get(paths.LIVING_VISITING_WILL_DAYTIME_VISITS_HAPPEN)
        .expect('Content-Type', /html/);

      const dom = new JSDOM(response.text);

      expect(dom.window.document.querySelector('h1')).toHaveTextContent(
        `Will the children do daytime visits with ${getCurrentPlan(session)?.initialAdultName}?`,
      );
      expect(dom.window.document.querySelector('h2.govuk-error-summary__title')).toBeNull();
      expect(dom.window.document.querySelector(':checked')).toBeNull();
      expect(dom.window.document.querySelector('fieldset')).not.toHaveAttribute('aria-describedby');
    });

    it('should render the will daytime visits happen page for the initial adult', () => {
      ensureCurrentPlan(sessionMock).livingAndVisiting.mostlyLive.where = 'withSecondary';

      return request(app)
        .get(paths.LIVING_VISITING_WILL_DAYTIME_VISITS_HAPPEN)
        .expect('Content-Type', /html/)
        .expect((response) => {
          expect(response.text).toContain(`Will the children do daytime visits with ${getCurrentPlan(session)?.secondaryAdultName}?`);
        });
    });

    it('should render error flash responses correctly', async () => {
      Object.assign(flashMockErrors, [
        {
          location: 'body',
          msg: 'Invalid value',
          path: formFields.WILL_DAYTIME_VISITS_HAPPEN,
          type: 'field',
        },
      ]);

      const dom = new JSDOM((await request(app).get(paths.LIVING_VISITING_WILL_DAYTIME_VISITS_HAPPEN)).text);

      expect(dom.window.document.querySelector('h2.govuk-error-summary__title')).toHaveTextContent(
        'There is a problem',
      );
      expect(dom.window.document.querySelector('fieldset')).toHaveAttribute(
        'aria-describedby',
        `${formFields.WILL_DAYTIME_VISITS_HAPPEN}-error`,
      );
    });

    it('should render field value of yes correctly', async () => {
      ensureCurrentPlan(sessionMock).livingAndVisiting.daytimeVisits = { willHappen: true };

      const dom = new JSDOM((await request(app).get(paths.LIVING_VISITING_WILL_DAYTIME_VISITS_HAPPEN)).text);

      expect(dom.window.document.querySelector(`#${formFields.WILL_DAYTIME_VISITS_HAPPEN}`)).toBeChecked();
    });

    it('should render field value of no correctly', async () => {
      ensureCurrentPlan(sessionMock).livingAndVisiting.daytimeVisits = { willHappen: false };

      const dom = new JSDOM((await request(app).get(paths.LIVING_VISITING_WILL_DAYTIME_VISITS_HAPPEN)).text);

      expect(dom.window.document.querySelector(`#${formFields.WILL_DAYTIME_VISITS_HAPPEN}-2`)).toHaveAttribute(
        'checked',
      );
    });
  });

  describe('POST', () => {
    it('should reload page and set flash when there is no body', async () => {
      await request(app)
        .post(paths.LIVING_VISITING_WILL_DAYTIME_VISITS_HAPPEN)
        .expect(302)
        .expect('location', paths.LIVING_VISITING_WILL_DAYTIME_VISITS_HAPPEN);

      expect(flashMock).toHaveBeenCalledWith('errors', [
        {
          location: 'body',
          msg: 'Select whether the children will have daytime visits',
          value: undefined,
          path: formFields.WILL_DAYTIME_VISITS_HAPPEN,
          type: 'field',
        },
      ]);
    });

    it('should redirect to task list if the answer is no', async () => {
      await request(app)
        .post(paths.LIVING_VISITING_WILL_DAYTIME_VISITS_HAPPEN)
        .send({ [formFields.WILL_DAYTIME_VISITS_HAPPEN]: 'No' })
        .expect(302)
        .expect('location', paths.TASK_LIST);

      expect(getCurrentPlan(sessionMock)?.livingAndVisiting.daytimeVisits).toEqual({ willHappen: false });
    });

    it('should redirect to which days daytime visits if the answer is yes', async () => {
      await request(app)
        .post(paths.LIVING_VISITING_WILL_DAYTIME_VISITS_HAPPEN)
        .send({ [formFields.WILL_DAYTIME_VISITS_HAPPEN]: 'Yes' })
        .expect(302)
        .expect('location', paths.LIVING_VISITING_WHICH_DAYS_DAYTIME_VISITS);

      expect(getCurrentPlan(sessionMock)?.livingAndVisiting.daytimeVisits).toEqual({ willHappen: true });
    });

    it('should not override existing session if the answer is the same the existing answer', async () => {
      const daytimeVisits = { willHappen: true, whichDays: { noDecisionRequired: true } };

      ensureCurrentPlan(sessionMock).livingAndVisiting = { daytimeVisits };

      await request(app)
        .post(paths.LIVING_VISITING_WILL_DAYTIME_VISITS_HAPPEN)
        .send({ [formFields.WILL_DAYTIME_VISITS_HAPPEN]: 'Yes' })
        .expect(302)
        .expect('location', paths.LIVING_VISITING_WHICH_DAYS_DAYTIME_VISITS);

      expect(getCurrentPlan(sessionMock)?.livingAndVisiting.daytimeVisits).toEqual(daytimeVisits);
    });
  });
});
