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

describe(paths.NUMBER_OF_CHILDREN, () => {
  describe('GET', () => {
    it('should render number of children page', async () => {
      const response = await request(app).get(paths.NUMBER_OF_CHILDREN).expect('Content-Type', /html/);

      const dom = new JSDOM(response.text);

      expect(dom.window.document.querySelector('h1')).toHaveTextContent('How many children is this for?');
      expect(dom.window.document.querySelector('h2.govuk-error-summary__title')).toBeNull();
      expect(dom.window.document.querySelector(`#${formFields.NUMBER_OF_CHILDREN}`)).not.toHaveAttribute(
        'aria-describedby',
      );
    });

    it('should render error flash responses correctly', async () => {
      ensureCurrentPlan(sessionMock).numberOfChildren = 4;

      Object.assign(flashMockErrors, [
        {
          location: 'body',
          msg: 'Invalid value',
          path: formFields.NUMBER_OF_CHILDREN,
          type: 'field',
          value: 7,
        },
      ]);
      Object.assign(flashFormValues, [{ [formFields.NUMBER_OF_CHILDREN]: '7' }]);

      const dom = new JSDOM((await request(app).get(paths.NUMBER_OF_CHILDREN)).text);

      expect(dom.window.document.querySelector('h2.govuk-error-summary__title')).toHaveTextContent(
        'There is a problem',
      );
      expect(dom.window.document.querySelector(`#${formFields.NUMBER_OF_CHILDREN}`)).toHaveValue('7');
      expect(dom.window.document.querySelector(`#${formFields.NUMBER_OF_CHILDREN}`)).toHaveAttribute(
        'aria-describedby',
        `${formFields.NUMBER_OF_CHILDREN}-error`,
      );
    });

    it('should render the previous value if it exists', async () => {
      const numberOfChildren = 4;

      ensureCurrentPlan(sessionMock).numberOfChildren = numberOfChildren;

      const dom = new JSDOM((await request(app).get(paths.NUMBER_OF_CHILDREN)).text);

      expect(dom.window.document.querySelector(`#${formFields.NUMBER_OF_CHILDREN}`)).toHaveValue(`${numberOfChildren}`);
    });
  });

  describe('POST', () => {
    beforeEach(() => {
      (planService.createPlan as jest.Mock).mockReset();
      (planService.createPlan as jest.Mock).mockResolvedValue({});
    });

    it.each([
      ['', 'Enter how many children this agreement is for'],
      ['abc', 'Enter numbers only'],
      ['7', 'Your agreement cannot be for more than 6 children'],
      ['6!', 'Enter numbers only'],
      ['0', 'Your agreement must be for at least 1 child'],
      ['four', 'Enter numbers only'],
    ])("should reload page and set flash when the number of children is '%s'", async (numberOfChildren, error) => {
      await request(app)
        .post(paths.NUMBER_OF_CHILDREN)
        .send({ [formFields.NUMBER_OF_CHILDREN]: numberOfChildren })
        .expect(302)
        .expect('location', paths.NUMBER_OF_CHILDREN);

      expect(flashMock).toHaveBeenCalledWith('errors', [
        {
          location: 'body',
          msg: error,
          path: formFields.NUMBER_OF_CHILDREN,
          type: 'field',
          value: numberOfChildren,
        },
      ]);
      expect(flashMock).toHaveBeenCalledWith('formValues', { [formFields.NUMBER_OF_CHILDREN]: numberOfChildren });
      expect(planService.createPlan).not.toHaveBeenCalled();
    });

    it.each([
      ['6', 6],
      ['1', 1],
      ['  2  ', 2],
    ])(
      "should redirect to about the children page and set session data if the number of children is '%s'",
      async (numberOfChildrenBody, numberOfChildren) => {
        await request(app)
          .post(paths.NUMBER_OF_CHILDREN)
          .send({ [formFields.NUMBER_OF_CHILDREN]: numberOfChildrenBody })
          .expect(302)
          .expect('location', paths.ABOUT_THE_CHILDREN);

        expect(getCurrentPlan(sessionMock)?.numberOfChildren).toEqual(numberOfChildren);
        expect(planService.createPlan).toHaveBeenCalledWith(
          expect.objectContaining({
            arrangementId: 'anonymous',
            numberOfChildren,
            status: 'draft',
            planId: getCurrentPlan(sessionMock)?.planId,
          }),
        );
      },
    );

    it("should reset the children's names when a new number of children is set", async () => {
      ensureCurrentPlan(sessionMock).namesOfChildren = ['James', 'Rachel', 'Jack'];
      ensureCurrentPlan(sessionMock).numberOfChildren = 3;

      await request(app)
        .post(paths.NUMBER_OF_CHILDREN)
        .send({ [formFields.NUMBER_OF_CHILDREN]: 2 })
        .expect(302)
        .expect('location', paths.ABOUT_THE_CHILDREN);

      expect(getCurrentPlan(sessionMock)?.namesOfChildren).toBeUndefined();
      expect(getCurrentPlan(sessionMock)?.numberOfChildren).toBe(2);
      expect(planService.createPlan).toHaveBeenCalledWith(
        expect.not.objectContaining({ namesOfChildren: expect.anything() }),
      );
    });

    it("should not reset the children's names when the same number of children is set", async () => {
      const namesOfChildren = ['James', 'Rachel', 'Jack'];
      ensureCurrentPlan(sessionMock).namesOfChildren = namesOfChildren;
      ensureCurrentPlan(sessionMock).numberOfChildren = 3;

      await request(app)
        .post(paths.NUMBER_OF_CHILDREN)
        .send({ [formFields.NUMBER_OF_CHILDREN]: 3 })
        .expect(302)
        .expect('location', paths.ABOUT_THE_CHILDREN);

      expect(getCurrentPlan(sessionMock)?.namesOfChildren).toEqual(namesOfChildren);
      expect(getCurrentPlan(sessionMock)?.numberOfChildren).toBe(3);
      expect(planService.createPlan).toHaveBeenCalledWith(
        expect.objectContaining({
          numberOfChildren: 3,
          namesOfChildren,
        }),
      );
    });

    it('stores the plan under the signed-in user', async () => {
      sessionMock.oneLogin = { sub: 'user-1', email: 'person@example.com', idToken: 'token' };

      await request(app)
        .post(paths.NUMBER_OF_CHILDREN)
        .send({ [formFields.NUMBER_OF_CHILDREN]: '2' })
        .expect(302)
        .expect('location', paths.ABOUT_THE_CHILDREN);

      expect(planService.createPlan).toHaveBeenCalledWith(
        expect.objectContaining({
          arrangementId: 'user-1',
          numberOfChildren: 2,
        }),
      );
    });
  });
});
