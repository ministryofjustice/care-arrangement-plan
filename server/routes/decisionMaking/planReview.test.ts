import { JSDOM } from 'jsdom';
import request from 'supertest';

import formFields from '../../constants/formFields';
import paths from '../../constants/paths';
import testAppSetup from '../../test-utils/testAppSetup';
import { flashFormValues, flashMock, flashMockErrors, sessionMock } from '../../test-utils/testMocks';
import { getCurrentPlan, ensureCurrentPlan } from '../../utils/sessionHelpers';

const app = testAppSetup();

describe(paths.DECISION_MAKING_PLAN_REVIEW, () => {
  describe('GET', () => {
    it('should render plan review page', async () => {
      const response = await request(app).get(paths.DECISION_MAKING_PLAN_REVIEW).expect('Content-Type', /html/);

      const dom = new JSDOM(response.text);

      expect(dom.window.document.querySelector('h1')).toHaveTextContent('When would you like to review this plan?');
      expect(dom.window.document.querySelector('h2.govuk-error-summary__title')).toBeNull();
      expect(dom.window.document.querySelector(`input[name="${formFields.PLAN_REVIEW_OPTION}"]`)).not.toBeNull();
      expect(dom.window.document.querySelector(`#${formFields.PLAN_REVIEW_DETAILS}`)).not.toHaveAttribute(
        'aria-describedby',
      );
    });

    it('should render error flash responses correctly', async () => {
      const optionError = 'Select when you would like to review this plan';
      const detailsError = 'Describe the arrangement';

      Object.assign(flashMockErrors, [
        {
          location: 'body',
          msg: optionError,
          path: `${formFields.PLAN_REVIEW_OPTION}`,
          type: 'field',
        },
        {
          location: 'body',
          msg: detailsError,
          path: `${formFields.PLAN_REVIEW_DETAILS}`,
          type: 'field',
        },
      ]);

      const dom = new JSDOM((await request(app).get(paths.DECISION_MAKING_PLAN_REVIEW)).text);

      expect(dom.window.document.querySelector('h2.govuk-error-summary__title')).toHaveTextContent(
        'There is a problem',
      );
      expect(dom.window.document.querySelector(`#${formFields.PLAN_REVIEW_OPTION}-error`)).toHaveTextContent(
        optionError,
      );
      expect(dom.window.document.querySelector(`#${formFields.PLAN_REVIEW_DETAILS}`)).toHaveAttribute(
        'aria-describedby',
        expect.stringContaining(`${formFields.PLAN_REVIEW_DETAILS}-error`),
      );
      expect(dom.window.document.querySelector(`#${formFields.PLAN_REVIEW_DETAILS}-error`)).toHaveTextContent(
        detailsError,
      );
    });

    it('should render flash option correctly', async () => {
      const testValue = 'In 6 months';

      Object.assign(flashFormValues, [
        {
          [formFields.PLAN_REVIEW_OPTION]: testValue,
        },
      ]);

      ensureCurrentPlan(sessionMock).decisionMaking = {
        planReview: {
          option: 'In 1 year',
        },
      };

      const dom = new JSDOM((await request(app).get(paths.DECISION_MAKING_PLAN_REVIEW)).text);

      expect(
        dom.window.document.querySelector(`input[name="${formFields.PLAN_REVIEW_OPTION}"][value="${testValue}"]`),
      ).toBeChecked();
      expect(
        dom.window.document.querySelector(`input[name="${formFields.PLAN_REVIEW_OPTION}"][value="In 1 year"]`),
      ).not.toBeChecked();
    });

    it('should render flash details correctly when another arrangement is selected', async () => {
      const testDetails = 'Review after the school year ends';

      Object.assign(flashFormValues, [
        {
          [formFields.PLAN_REVIEW_OPTION]: 'another',
          [formFields.PLAN_REVIEW_DETAILS]: testDetails,
        },
      ]);

      ensureCurrentPlan(sessionMock).decisionMaking = {
        planReview: {
          option: 'In 6 months',
        },
      };

      const dom = new JSDOM((await request(app).get(paths.DECISION_MAKING_PLAN_REVIEW)).text);

      expect(
        dom.window.document.querySelector(`input[name="${formFields.PLAN_REVIEW_OPTION}"][value="another"]`),
      ).toBeChecked();
      expect(dom.window.document.querySelector(`#${formFields.PLAN_REVIEW_DETAILS}`)).toHaveValue(testDetails);
    });

    it('should render previous option correctly', async () => {
      const testValue = 'In 2 years';
      ensureCurrentPlan(sessionMock).decisionMaking = {
        planReview: {
          option: testValue,
        },
      };

      const dom = new JSDOM((await request(app).get(paths.DECISION_MAKING_PLAN_REVIEW)).text);

      expect(
        dom.window.document.querySelector(`input[name="${formFields.PLAN_REVIEW_OPTION}"][value="${testValue}"]`),
      ).toBeChecked();
    });

    it('should render previous details correctly when another arrangement was saved', async () => {
      const testDetails = 'Review every Easter';
      ensureCurrentPlan(sessionMock).decisionMaking = {
        planReview: {
          option: 'another',
          details: testDetails,
        },
      };

      const dom = new JSDOM((await request(app).get(paths.DECISION_MAKING_PLAN_REVIEW)).text);

      expect(
        dom.window.document.querySelector(`input[name="${formFields.PLAN_REVIEW_OPTION}"][value="another"]`),
      ).toBeChecked();
      expect(dom.window.document.querySelector(`#${formFields.PLAN_REVIEW_DETAILS}`)).toHaveValue(testDetails);
    });
  });

  describe('POST', () => {
    it('should reload page and set flash when there is no body', async () => {
      await request(app)
        .post(paths.DECISION_MAKING_PLAN_REVIEW)
        .expect(302)
        .expect('location', paths.DECISION_MAKING_PLAN_REVIEW);

      expect(flashMock).toHaveBeenCalledWith('errors', [
        {
          location: 'body',
          msg: 'Select when you would like to review this plan',
          path: formFields.PLAN_REVIEW_OPTION,
          type: 'field',
          value: undefined,
        },
      ]);
    });

    it('should set flash when another arrangement is selected without details', async () => {
      await request(app)
        .post(paths.DECISION_MAKING_PLAN_REVIEW)
        .send({
          [formFields.PLAN_REVIEW_OPTION]: 'another',
          [formFields.PLAN_REVIEW_DETAILS]: '',
        })
        .expect(302)
        .expect('location', paths.DECISION_MAKING_PLAN_REVIEW);

      expect(flashMock).toHaveBeenCalledWith('errors', [
        {
          location: 'body',
          msg: 'Describe the arrangement',
          path: formFields.PLAN_REVIEW_DETAILS,
          type: 'field',
          value: '',
        },
      ]);
    });

    it(`should redirect to ${paths.TASK_LIST} when a radio option is selected and set values in the session`, async () => {
      const initialDecisionMaking = { planLongTermNotice: { noDecisionRequired: true } };
      ensureCurrentPlan(sessionMock).decisionMaking = initialDecisionMaking;
      const option = 'In 6 months';

      await request(app)
        .post(paths.DECISION_MAKING_PLAN_REVIEW)
        .send({
          [formFields.PLAN_REVIEW_OPTION]: option,
        })
        .expect(302)
        .expect('location', paths.TASK_LIST);

      expect(getCurrentPlan(sessionMock)?.decisionMaking).toEqual({
        ...initialDecisionMaking,
        planReview: {
          option,
        },
      });
    });

    it(`should redirect to ${paths.TASK_LIST} when another arrangement and details are entered`, async () => {
      const initialDecisionMaking = { planLongTermNotice: { noDecisionRequired: true } };
      ensureCurrentPlan(sessionMock).decisionMaking = initialDecisionMaking;
      const details = 'Review at the start of every school year';

      await request(app)
        .post(paths.DECISION_MAKING_PLAN_REVIEW)
        .send({
          [formFields.PLAN_REVIEW_OPTION]: 'another',
          [formFields.PLAN_REVIEW_DETAILS]: details,
        })
        .expect(302)
        .expect('location', paths.TASK_LIST);

      expect(getCurrentPlan(sessionMock)?.decisionMaking).toEqual({
        ...initialDecisionMaking,
        planReview: {
          option: 'another',
          details,
        },
      });
    });
  });
});