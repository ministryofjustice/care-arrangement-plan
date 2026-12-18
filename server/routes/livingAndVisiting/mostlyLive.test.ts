import { SessionData } from 'express-session';
import { JSDOM } from 'jsdom';
import request from 'supertest';

import { whereMostlyLive } from '../../@types/fields';
import formFields from '../../constants/formFields';
import paths from '../../constants/paths';
import testAppSetup from '../../test-utils/testAppSetup';
import { flashFormValues, flashMock, flashMockErrors, sessionMock } from '../../test-utils/testMocks';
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
    secondaryAdultName: 'Steph'
  }]
};

describe(paths.LIVING_VISITING_MOSTLY_LIVE, () => {
  describe('GET', () => {
    beforeEach(() => {
      Object.assign(sessionMock, structuredClone(session));
    });

    it('should render the mostly live page', async () => {
      const response = await request(app).get(paths.LIVING_VISITING_MOSTLY_LIVE).expect('Content-Type', /html/);

      const dom = new JSDOM(response.text);

      expect(dom.window.document.querySelector('h1')).toHaveTextContent('Where will the children spend most of their time?');
      expect(dom.window.document.querySelector('h2.govuk-error-summary__title')).toBeNull();
      expect(dom.window.document.querySelector(':checked')).toBeNull();
      expect(dom.window.document.querySelector('fieldset')).not.toHaveAttribute('aria-describedby');
      expect(dom.window.document.querySelector(`label[for="${formFields.MOSTLY_LIVE_WHERE}"]`)).toHaveTextContent(
        `With ${getCurrentPlan(session)?.initialAdultName}`,
      );
      expect(dom.window.document.querySelector(`label[for="${formFields.MOSTLY_LIVE_WHERE}-2"]`)).toHaveTextContent(
        `With ${getCurrentPlan(session)?.secondaryAdultName}`,
      );
      expect(dom.window.document.querySelector(`label[for="${formFields.MOSTLY_LIVE_WHERE}-3"]`)).toHaveTextContent(
        `They will split time between ${getCurrentPlan(session)?.initialAdultName} and ${getCurrentPlan(session)?.secondaryAdultName}`,
      );
      expect(dom.window.document.querySelector(`#${formFields.MOSTLY_LIVE_DESCRIBE_ARRANGEMENT}`)).not.toHaveAttribute(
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
          path: formFields.MOSTLY_LIVE_WHERE,
          type: 'field',
        },
        {
          location: 'body',
          msg: secondaryError,
          path: formFields.MOSTLY_LIVE_DESCRIBE_ARRANGEMENT,
          type: 'field',
        },
      ]);

      const dom = new JSDOM((await request(app).get(paths.LIVING_VISITING_MOSTLY_LIVE)).text);

      expect(dom.window.document.querySelector('h2.govuk-error-summary__title')).toHaveTextContent(
        'There is a problem',
      );
      expect(dom.window.document.querySelector('fieldset')).toHaveAttribute(
        'aria-describedby',
        `${formFields.MOSTLY_LIVE_WHERE}-error`,
      );
      expect(dom.window.document.querySelector(`#${formFields.MOSTLY_LIVE_WHERE}-error`)).toHaveTextContent(
        primaryError,
      );
      expect(dom.window.document.querySelector(`#${formFields.MOSTLY_LIVE_DESCRIBE_ARRANGEMENT}`)).toHaveAttribute(
        'aria-describedby',
        `${formFields.MOSTLY_LIVE_DESCRIBE_ARRANGEMENT}-error`,
      );
      expect(
        dom.window.document.querySelector(`#${formFields.MOSTLY_LIVE_DESCRIBE_ARRANGEMENT}-error`),
      ).toHaveTextContent(secondaryError);
    });

    it('should render field value flash responses correctly', async () => {
      const arrangement = 'arrangement';
      Object.assign(flashFormValues, [
        { [formFields.MOSTLY_LIVE_DESCRIBE_ARRANGEMENT]: arrangement, [formFields.MOSTLY_LIVE_WHERE]: 'other' },
      ]);

      ensureCurrentPlan(sessionMock).livingAndVisiting = {
        mostlyLive: {
          where: 'withInitial',
          describeArrangement: 'wrong arrangement',
        },
      };

      const dom = new JSDOM((await request(app).get(paths.LIVING_VISITING_MOSTLY_LIVE)).text);

      expect(dom.window.document.querySelector(`#${formFields.MOSTLY_LIVE_WHERE}-5`)).toBeChecked();
      expect(dom.window.document.querySelector(`#${formFields.MOSTLY_LIVE_DESCRIBE_ARRANGEMENT}`)).toHaveValue(
        arrangement,
      );
    });

    it('should render field previous values correctly', async () => {
      const arrangement = 'arrangement';

      ensureCurrentPlan(sessionMock).livingAndVisiting = {
        mostlyLive: {
          where: 'other',
          describeArrangement: arrangement,
        },
      };

      const dom = new JSDOM((await request(app).get(paths.LIVING_VISITING_MOSTLY_LIVE)).text);

      expect(dom.window.document.querySelector(`#${formFields.MOSTLY_LIVE_WHERE}-5`)).toBeChecked();
      expect(dom.window.document.querySelector(`#${formFields.MOSTLY_LIVE_DESCRIBE_ARRANGEMENT}`)).toHaveValue(
        arrangement,
      );
    });
  });

  describe('POST', () => {
    it('should reload page and set flash when the radio button is not filled', async () => {
      await request(app)
        .post(paths.LIVING_VISITING_MOSTLY_LIVE)
        .expect(302)
        .expect('location', paths.LIVING_VISITING_MOSTLY_LIVE);

      expect(flashMock).toHaveBeenCalledWith('errors', [
        {
          location: 'body',
          msg: 'Choose where the children will spend most of their time',
          path: formFields.MOSTLY_LIVE_WHERE,
          type: 'field',
        },
      ]);
    });

    it('should reload page and set flash when the radio button is other, but arrangements are not described', async () => {
      await request(app)
        .post(paths.LIVING_VISITING_MOSTLY_LIVE)
        .send({ [formFields.MOSTLY_LIVE_WHERE]: 'other' })
        .expect(302)
        .expect('location', paths.LIVING_VISITING_MOSTLY_LIVE);

      expect(flashMock).toHaveBeenCalledWith('errors', [
        {
          location: 'body',
          msg: 'Describe the living arrangement you are proposing',
          path: formFields.MOSTLY_LIVE_DESCRIBE_ARRANGEMENT,
          type: 'field',
          value: '',
        },
      ]);
    });

    it('should redirect to task list page if the page is correctly filled and other is selected', async () => {
      const where = 'other';
      const describeArrangement = 'arrangement';
      await request(app)
        .post(paths.LIVING_VISITING_MOSTLY_LIVE)
        .send({
          [formFields.MOSTLY_LIVE_WHERE]: where,
          [formFields.MOSTLY_LIVE_DESCRIBE_ARRANGEMENT]: describeArrangement,
        })
        .expect(302)
        .expect('location', paths.TASK_LIST);

      expect(getCurrentPlan(sessionMock)?.livingAndVisiting).toEqual({ mostlyLive: { where, describeArrangement } });
    });

    it.each([
      [paths.LIVING_VISITING_WILL_OVERNIGHTS_HAPPEN, 'withInitial'],
      [paths.LIVING_VISITING_WILL_OVERNIGHTS_HAPPEN, 'withSecondary'],
      [paths.LIVING_VISITING_WHICH_SCHEDULE, 'split'],
    ])(
      'should redirect to %s if the page is correctly filled and %s is selected',
      async (expectedRedirect, selection) => {
        ensureCurrentPlan(sessionMock).livingAndVisiting = { mostlyLive: { where: 'other' }, overnightVisits: { willHappen: true } };

        await request(app)
          .post(paths.LIVING_VISITING_MOSTLY_LIVE)
          .send({
            [formFields.MOSTLY_LIVE_WHERE]: selection,
            [formFields.MOSTLY_LIVE_DESCRIBE_ARRANGEMENT]: 'arrangement',
          })
          .expect(302)
          .expect('location', expectedRedirect);

        expect(getCurrentPlan(sessionMock)?.livingAndVisiting).toEqual({ mostlyLive: { where: selection } });
      },
    );

    it('should not reset the livingAndVisiting data if the same option is set', async () => {
      const where: whereMostlyLive = 'withInitial';
      const initialLivingAndVisiting = { mostlyLive: { where }, overnightVisits: { willHappen: true } };

      ensureCurrentPlan(sessionMock).livingAndVisiting = initialLivingAndVisiting;

      await request(app)
        .post(paths.LIVING_VISITING_MOSTLY_LIVE)
        .send({ [formFields.MOSTLY_LIVE_WHERE]: where })
        .expect(302)
        .expect('location', paths.LIVING_VISITING_WILL_OVERNIGHTS_HAPPEN);

      expect(getCurrentPlan(sessionMock)?.livingAndVisiting).toEqual(initialLivingAndVisiting);
    });

    it('should not reset the livingAndVisiting data if the option is other', async () => {
      const where: whereMostlyLive = 'other';
      const arrangement = 'new arrangement';

      ensureCurrentPlan(sessionMock).livingAndVisiting = { mostlyLive: { where, describeArrangement: 'old arrangement' } };

      await request(app)
        .post(paths.LIVING_VISITING_MOSTLY_LIVE)
        .send({ [formFields.MOSTLY_LIVE_WHERE]: where, [formFields.MOSTLY_LIVE_DESCRIBE_ARRANGEMENT]: arrangement });

      expect(getCurrentPlan(sessionMock)?.livingAndVisiting).toEqual({ mostlyLive: { where, describeArrangement: arrangement } });
    });
  });
});
