import { JSDOM } from 'jsdom';
import request from 'supertest';

import planService from '../api/planService';
import formFields from '../constants/formFields';
import paths from '../constants/paths';
import testAppSetup from '../test-utils/testAppSetup';
import { flashFormValues, flashMock, flashMockErrors, sessionMock } from '../test-utils/testMocks';
import { getCurrentPlan, ensureCurrentPlan } from '../utils/sessionHelpers';

jest.mock('../api/planService', () => ({
  __esModule: true,
  default: {
    createPlan: jest.fn(),
  },
}));

const app = testAppSetup();

describe(paths.ABOUT_THE_ADULTS, () => {
  describe('GET', () => {
    it('should render about the adults page', async () => {
      const response = await request(app).get(paths.ABOUT_THE_ADULTS).expect('Content-Type', /html/);

      const dom = new JSDOM(response.text);

      expect(dom.window.document.querySelector('h1')).toHaveTextContent(
        'About the adults who will care for the children',
      );
      expect(dom.window.document.querySelector('h2.govuk-error-summary__title')).toBeNull();
      expect(
        dom.window.document.querySelector(`#${formFields.INITIAL_ADULT_NAME}`).getAttribute('aria-describedby'),
      ).not.toContain(`${formFields.INITIAL_ADULT_NAME}-error`);
      expect(dom.window.document.querySelector(`#${formFields.SECONDARY_ADULT_NAME}`)).not.toHaveAttribute(
        'aria-describedby',
      );
    });

    it('should render error flash responses correctly', async () => {
      const primaryError = 'errorOne';
      const secondaryError = 'errorTwo';
      Object.assign(flashMockErrors, [
        {
          location: 'body',
          msg: primaryError,
          path: formFields.INITIAL_ADULT_NAME,
          type: 'field',
        },
        {
          location: 'body',
          msg: secondaryError,
          path: formFields.SECONDARY_ADULT_NAME,
          type: 'field',
        },
      ]);

      const dom = new JSDOM((await request(app).get(paths.ABOUT_THE_ADULTS)).text);

      expect(dom.window.document.querySelector('h2.govuk-error-summary__title')).toHaveTextContent(
        'There is a problem',
      );
      expect(dom.window.document.querySelector(`#${formFields.INITIAL_ADULT_NAME}`)).toHaveAttribute(
        'aria-describedby',
        expect.stringContaining(`${formFields.INITIAL_ADULT_NAME}-error`),
      );
      expect(dom.window.document.querySelector(`#${formFields.INITIAL_ADULT_NAME}-error`)).toHaveTextContent(
        primaryError,
      );
      expect(dom.window.document.querySelector(`#${formFields.SECONDARY_ADULT_NAME}`)).toHaveAttribute(
        'aria-describedby',
        `${formFields.SECONDARY_ADULT_NAME}-error`,
      );
      expect(dom.window.document.querySelector(`#${formFields.SECONDARY_ADULT_NAME}-error`)).toHaveTextContent(
        secondaryError,
      );
    });

    it('should render field value flash responses correctly', async () => {
      const initialName = 'initialName';
      const secondaryName = 'secondaryName';
      Object.assign(flashFormValues, [
        { [formFields.INITIAL_ADULT_NAME]: initialName, [formFields.SECONDARY_ADULT_NAME]: secondaryName },
      ]);

      ensureCurrentPlan(sessionMock).initialAdultName = 'wrong initialName';
      ensureCurrentPlan(sessionMock).secondaryAdultName = 'wrong secondaryName';

      const dom = new JSDOM((await request(app).get(paths.ABOUT_THE_ADULTS)).text);

      expect(dom.window.document.querySelector(`#${formFields.INITIAL_ADULT_NAME}`)).toHaveValue(initialName);
      expect(dom.window.document.querySelector(`#${formFields.SECONDARY_ADULT_NAME}`)).toHaveValue(secondaryName);
    });

    it('should render field previous values correctly', async () => {
      const initialName = 'initialName';
      const secondaryName = 'secondaryName';

      ensureCurrentPlan(sessionMock).initialAdultName = initialName;
      ensureCurrentPlan(sessionMock).secondaryAdultName = secondaryName;

      const dom = new JSDOM((await request(app).get(paths.ABOUT_THE_ADULTS)).text);

      expect(dom.window.document.querySelector(`#${formFields.INITIAL_ADULT_NAME}`)).toHaveValue(initialName);
      expect(dom.window.document.querySelector(`#${formFields.SECONDARY_ADULT_NAME}`)).toHaveValue(secondaryName);
    });
  });

  describe('POST', () => {
    beforeEach(() => {
      jest.clearAllMocks();
      delete sessionMock.oneLogin;
      delete sessionMock.plans;
      delete getCurrentPlan(sessionMock)?.numberOfChildren;
      delete getCurrentPlan(sessionMock)?.namesOfChildren;
      (planService.createPlan as jest.Mock).mockResolvedValue({});
    });

    it('should reload page and set flash when the page is not correctly filled', async () => {
      const initialName = 'initialName';
      await request(app)
        .post(paths.ABOUT_THE_ADULTS)
        .send({ [formFields.INITIAL_ADULT_NAME]: initialName })
        .expect(302)
        .expect('location', paths.ABOUT_THE_ADULTS);

      expect(flashMock).toHaveBeenCalledWith('errors', [
        {
          location: 'body',
          msg: 'Enter the name of the other parent or carer',
          path: formFields.SECONDARY_ADULT_NAME,
          type: 'field',
          value: '',
        },
      ]);
      expect(flashMock).toHaveBeenCalledWith('formValues', {
        [formFields.INITIAL_ADULT_NAME]: initialName,
        [formFields.SECONDARY_ADULT_NAME]: '',
      });
      expect(planService.createPlan).not.toHaveBeenCalled();
    });

    it('should reload page and set flash when the initial adult name is missing', async () => {
      const secondaryName = 'secondaryName';
      await request(app)
        .post(paths.ABOUT_THE_ADULTS)
        .send({ [formFields.SECONDARY_ADULT_NAME]: secondaryName })
        .expect(302)
        .expect('location', paths.ABOUT_THE_ADULTS);

      expect(flashMock).toHaveBeenCalledWith('errors', [
        {
          location: 'body',
          msg: 'Enter your first name or the name of the person you represent',
          path: formFields.INITIAL_ADULT_NAME,
          type: 'field',
          value: '',
        },
      ]);
      expect(flashMock).toHaveBeenCalledWith('formValues', {
        [formFields.INITIAL_ADULT_NAME]: '',
        [formFields.SECONDARY_ADULT_NAME]: secondaryName,
      });
    });

    it('should reload page and set flash when the adults have the same name', async () => {
      const initialName = 'initialName';
      await request(app)
        .post(paths.ABOUT_THE_ADULTS)
        .send({ [formFields.INITIAL_ADULT_NAME]: initialName, [formFields.SECONDARY_ADULT_NAME]: initialName })
        .expect(302)
        .expect('location', paths.ABOUT_THE_ADULTS);

      expect(flashMock).toHaveBeenCalledWith('errors', [
        {
          location: 'body',
          msg: 'Enter a way to tell the adults apart',
          path: formFields.SECONDARY_ADULT_NAME,
          type: 'field',
          value: initialName,
        },
      ]);
      expect(flashMock).toHaveBeenCalledWith('formValues', {
        [formFields.INITIAL_ADULT_NAME]: initialName,
        [formFields.SECONDARY_ADULT_NAME]: initialName,
      });
    });

    it('should redirect to task list page if the page is correctly filled', async () => {
      const initialName = 'initialName';
      const secondaryName = 'secondaryName';
      await request(app)
        .post(paths.ABOUT_THE_ADULTS)
        .send({ [formFields.INITIAL_ADULT_NAME]: initialName, [formFields.SECONDARY_ADULT_NAME]: secondaryName })
        .expect(302)
        .expect('location', paths.TASK_LIST);

      expect(getCurrentPlan(sessionMock)?.initialAdultName).toEqual(initialName);
      expect(getCurrentPlan(sessionMock)?.secondaryAdultName).toEqual(secondaryName);
      expect(planService.createPlan).toHaveBeenCalledWith(expect.objectContaining({
        arrangementId: 'anonymous',
        initialAdultName: initialName,
        secondaryAdultName: secondaryName,
        planId: expect.stringMatching(/^plan-\d+$/),
      }));
      expect(sessionMock.plans).toEqual([
        expect.objectContaining({
          arrangementId: 'anonymous',
          initialAdultName: initialName,
          secondaryAdultName: secondaryName,
        }),
      ]);
    });

    it('stores the plan under the signed-in user', async () => {
      sessionMock.oneLogin = { sub: 'user-1', email: 'person@example.com', idToken: 'token' };
      ensureCurrentPlan(sessionMock).numberOfChildren = 1;
      ensureCurrentPlan(sessionMock).namesOfChildren = ['Alex'];

      await request(app)
        .post(paths.ABOUT_THE_ADULTS)
        .send({ [formFields.INITIAL_ADULT_NAME]: 'Harper', [formFields.SECONDARY_ADULT_NAME]: 'Jordan' })
        .expect(302)
        .expect('location', paths.TASK_LIST);

      expect(planService.createPlan).toHaveBeenCalledWith(expect.objectContaining({
        arrangementId: 'user-1',
        numberOfChildren: 1,
        namesOfChildren: ['Alex'],
        initialAdultName: 'Harper',
        secondaryAdultName: 'Jordan',
      }));
    });

    it('updates the same plan each time the adults page is submitted', async () => {
      await request(app)
        .post(paths.ABOUT_THE_ADULTS)
        .send({ [formFields.INITIAL_ADULT_NAME]: 'Harper', [formFields.SECONDARY_ADULT_NAME]: 'Jordan' })
        .expect(302);

      await request(app)
        .post(paths.ABOUT_THE_ADULTS)
        .send({ [formFields.INITIAL_ADULT_NAME]: 'Harper', [formFields.SECONDARY_ADULT_NAME]: 'Sam' })
        .expect(302);

      const createdPlans = (planService.createPlan as jest.Mock).mock.calls.map((call) => call[0].planId);
      expect(createdPlans).toHaveLength(2);
      expect(createdPlans[0]).toEqual(createdPlans[1]);
      expect(sessionMock.plans).toHaveLength(1);
      expect(getCurrentPlan(sessionMock)?.secondaryAdultName).toBe('Sam');
    });
  });
});
