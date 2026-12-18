import { JSDOM } from 'jsdom';
import request from 'supertest';

import formFields from '../../constants/formFields';
import FORM_STEPS from '../../constants/formSteps';
import paths from '../../constants/paths';
import testAppSetup from '../../test-utils/testAppSetup';
import { flashMock, flashMockErrors, sessionMock } from '../../test-utils/testMocks';
import { getCurrentPlan, ensureCurrentPlan } from '../../utils/sessionHelpers';

const app = testAppSetup();

describe(paths.DECISION_MAKING_RULES_AND_BEHAVIOUR, () => {
  describe('GET', () => {
    it('should render the rules and behaviour page', async () => {
      ensureCurrentPlan(sessionMock).namesOfChildren = ['Alex'];

      const response = await request(app).get(paths.DECISION_MAKING_RULES_AND_BEHAVIOUR).expect('Content-Type', /html/);
      const dom = new JSDOM(response.text);

      expect(dom.window.document.querySelector('h1')).toHaveTextContent(
        'How will rules and behaviour be managed for Alex?',
      );
      expect(dom.window.document.querySelector('form')).toHaveAttribute(
        'action',
        paths.DECISION_MAKING_RULES_AND_BEHAVIOUR,
      );
      expect(dom.window.document.querySelector('h2.govuk-error-summary__title')).toBeNull();
      expect(
        dom.window.document.querySelector(`#${formFields.RULES_AND_BEHAVIOUR}`).getAttribute('aria-describedby'),
      ).not.toContain(`${formFields.RULES_AND_BEHAVIOUR}-error`);
    });

    it('should render error flash responses correctly', async () => {
      Object.assign(flashMockErrors, [
        {
          location: 'body',
          msg: 'Invalid value',
          path: formFields.RULES_AND_BEHAVIOUR,
          type: 'field',
        },
      ]);

      const dom = new JSDOM((await request(app).get(paths.DECISION_MAKING_RULES_AND_BEHAVIOUR)).text);

      expect(dom.window.document.querySelector('h2.govuk-error-summary__title')).toHaveTextContent(
        'There is a problem',
      );
      expect(dom.window.document.querySelector(`#${formFields.RULES_AND_BEHAVIOUR}`)).toHaveAttribute(
        'aria-describedby',
        expect.stringContaining(`${formFields.RULES_AND_BEHAVIOUR}-error`),
      );
    });

    it('should render an existing answer', async () => {
      const answer = 'Bedtime is 8pm on school nights';
      ensureCurrentPlan(sessionMock).namesOfChildren = ['Alex'];
      ensureCurrentPlan(sessionMock).decisionMaking = {
        rulesAndBehaviour: {
          noDecisionRequired: false,
          answer,
        },
      };

      const dom = new JSDOM((await request(app).get(paths.DECISION_MAKING_RULES_AND_BEHAVIOUR)).text);

      expect(dom.window.document.querySelector(`#${formFields.RULES_AND_BEHAVIOUR}`)).toHaveValue(answer);
    });
  });

  describe('POST', () => {
    it('should reload the page and set flash when the answer is empty', async () => {
      await request(app).post(paths.DECISION_MAKING_RULES_AND_BEHAVIOUR).expect(302).expect('location', paths.DECISION_MAKING_RULES_AND_BEHAVIOUR);

      expect(flashMock).toHaveBeenCalledWith('errors', [
        {
          location: 'body',
          msg: 'Enter how rules and behaviour will be managed',
          path: formFields.RULES_AND_BEHAVIOUR,
          type: 'field',
          value: '',
        },
      ]);
    });

    it('should save the answer and continue to last-minute changes', async () => {
      const answer = 'Bedtime is 8pm on school nights';

      await request(app)
        .post(paths.DECISION_MAKING_RULES_AND_BEHAVIOUR)
        .send({ [formFields.RULES_AND_BEHAVIOUR]: answer })
        .expect(302)
        .expect('location', paths.DECISION_MAKING_PLAN_LAST_MINUTE_CHANGES);

      expect(getCurrentPlan(sessionMock)?.decisionMaking?.rulesAndBehaviour).toEqual({ noDecisionRequired: false, answer });
      expect(getCurrentPlan(sessionMock)?.completedSteps).toContain(FORM_STEPS.DECISION_MAKING_RULES_AND_BEHAVIOUR);
    });

    it('should record that no decision is required when the question is skipped', async () => {
      await request(app)
        .post(paths.DECISION_MAKING_RULES_AND_BEHAVIOUR)
        .send({ skip: 'true' })
        .expect(302)
        .expect('location', paths.DECISION_MAKING_PLAN_LAST_MINUTE_CHANGES);

      expect(getCurrentPlan(sessionMock)?.decisionMaking?.rulesAndBehaviour).toEqual({
        noDecisionRequired: true,
        answer: undefined,
      });
      expect(getCurrentPlan(sessionMock)?.completedSteps).toContain(FORM_STEPS.DECISION_MAKING_RULES_AND_BEHAVIOUR);
    });
  });
});
