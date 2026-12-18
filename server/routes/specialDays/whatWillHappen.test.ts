import { JSDOM } from 'jsdom';
import request from 'supertest';

import formFields from '../../constants/formFields';
import paths from '../../constants/paths';
import testAppSetup from '../../test-utils/testAppSetup';
import { flashFormValues, flashMock, flashMockErrors, sessionMock } from '../../test-utils/testMocks';
import { ensureCurrentPlan, getCurrentPlan } from '../../utils/sessionHelpers';

const app = testAppSetup();

describe(paths.SPECIAL_DAYS_WHAT_WILL_HAPPEN, () => {
  describe('GET', () => {
    it('should render what will happen on special days page', async () => {
      ensureCurrentPlan(sessionMock).namesOfChildren = ['Jason'];

      const response = await request(app).get(paths.SPECIAL_DAYS_WHAT_WILL_HAPPEN).expect('Content-Type', /html/);

      const dom = new JSDOM(response.text);

      expect(dom.window.document.querySelector('h1')).toHaveTextContent(
        'What will happen on special days for Jason?',
      );
      expect(dom.window.document.querySelector('h2.govuk-error-summary__title')).toBeNull();
      expect(dom.window.document.querySelector(`textarea[name="${formFields.SPECIAL_DAYS}"]`)).not.toBeNull();
    });

    it('should render error flash responses correctly', async () => {
      const errorMessage = 'Describe what you propose will happen on special days';

      Object.assign(flashMockErrors, [
        {
          location: 'body',
          msg: errorMessage,
          path: formFields.SPECIAL_DAYS,
          type: 'field',
        },
      ]);

      const dom = new JSDOM((await request(app).get(paths.SPECIAL_DAYS_WHAT_WILL_HAPPEN)).text);

      expect(dom.window.document.querySelector('h2.govuk-error-summary__title')).toHaveTextContent(
        'There is a problem',
      );
      expect(dom.window.document.querySelector(`#${formFields.SPECIAL_DAYS}-error`)).toHaveTextContent(errorMessage);
    });

    it('should render flash form values over saved plan values', async () => {
      const flashAnswer = 'Christmas Eve with one parent, Christmas Day with the other';

      Object.assign(flashFormValues, [
        {
          [formFields.SPECIAL_DAYS]: flashAnswer,
        },
      ]);

      ensureCurrentPlan(sessionMock).specialDays = {
        whatWillHappen: {
          noDecisionRequired: false,
          answer: 'Previous saved answer',
        },
      };

      const dom = new JSDOM((await request(app).get(paths.SPECIAL_DAYS_WHAT_WILL_HAPPEN)).text);

      expect(dom.window.document.querySelector(`#${formFields.SPECIAL_DAYS}`)).toHaveValue(flashAnswer);
    });

    it('should render previously saved answer in the current plan', async () => {
      const savedAnswer = 'Alternate birthdays each year';

      ensureCurrentPlan(sessionMock).specialDays = {
        whatWillHappen: {
          noDecisionRequired: false,
          answer: savedAnswer,
        },
      };

      const dom = new JSDOM((await request(app).get(paths.SPECIAL_DAYS_WHAT_WILL_HAPPEN)).text);

      expect(dom.window.document.querySelector(`#${formFields.SPECIAL_DAYS}`)).toHaveValue(savedAnswer);
    });
  });

  describe('POST', () => {
    it('should reload page and set flash when answer is empty', async () => {
      await request(app)
        .post(paths.SPECIAL_DAYS_WHAT_WILL_HAPPEN)
        .send({ [formFields.SPECIAL_DAYS]: '   ' })
        .expect(302)
        .expect('location', paths.SPECIAL_DAYS_WHAT_WILL_HAPPEN);

      expect(flashMock).toHaveBeenCalledWith('errors', [
        {
          location: 'body',
          msg: 'Describe what you propose will happen on special days',
          path: formFields.SPECIAL_DAYS,
          type: 'field',
          value: '',
        },
      ]);
    });

    it(`should redirect to ${paths.TASK_LIST} and save answer in current plan`, async () => {
      const answer = 'Share Eid and Christmas across alternating years';

      await request(app)
        .post(paths.SPECIAL_DAYS_WHAT_WILL_HAPPEN)
        .send({ [formFields.SPECIAL_DAYS]: answer })
        .expect(302)
        .expect('location', paths.TASK_LIST);

      expect(getCurrentPlan(sessionMock)?.specialDays?.whatWillHappen).toEqual({
        noDecisionRequired: false,
        answer,
      });
    });

    it('should mark noDecisionRequired on NOT_REQUIRED post', async () => {
      await request(app)
        .post(paths.SPECIAL_DAYS_WHAT_WILL_HAPPEN_NOT_REQUIRED)
        .expect(302)
        .expect('location', paths.TASK_LIST);

      expect(getCurrentPlan(sessionMock)?.specialDays?.whatWillHappen).toEqual({
        noDecisionRequired: true,
      });
    });
  });
});