import { SessionData } from 'express-session';
import { JSDOM } from 'jsdom';
import request from 'supertest';

import config from '../config';
import paths from '../constants/paths';
import testAppSetup from '../test-utils/testAppSetup';
import { sessionMock } from '../test-utils/testMocks';

const app = testAppSetup();

const session: Partial<SessionData> = {
  namesOfChildren: ['James', 'Rachel', 'Jack'],
  initialAdultName: 'Bob',
  secondaryAdultName: 'Sam',
  livingAndVisiting: {
    mostlyLive: {
      where: 'other',
      describeArrangement: 'describeArrangement',
    },
  },
  handoverAndHolidays: {
    getBetweenHouseholds: {
      noDecisionRequired: true,
    },
    whereHandover: {
      noDecisionRequired: true,
    },
    willChangeDuringSchoolHolidays: {
      noDecisionRequired: true,
    },
    itemsForChangeover: {
      noDecisionRequired: true,
    },
  },
  specialDays: {
    whatWillHappen: {
      noDecisionRequired: true,
    },
  },
  otherThings: {
    whatOtherThingsMatter: {
      noDecisionRequired: true,
    },
  },
  decisionMaking: {
    planLastMinuteChanges: {
      noDecisionRequired: true,
    },
    planLongTermNotice: {
      noDecisionRequired: true,
    },
    planReview: {
      months: 1,
    },
  },
};

describe(`GET ${paths.CHECK_YOUR_ANSWERS}`, () => {
  beforeEach(() => {
    delete sessionMock.lang;
  });

  it('should render the plan heading and browser title with the children names', async () => {
    Object.assign(sessionMock, structuredClone(session));

    const response = await request(app).get(paths.CHECK_YOUR_ANSWERS).expect('Content-Type', /html/);
    const document = new JSDOM(response.text).window.document;

    expect(document.querySelector('h1')).toHaveTextContent('Child arrangements plan for James, Rachel and Jack');
    expect(document.title).toContain('Child arrangement plan with child(ren) details');
    expect(response.text).toContain('Bob and Sam');
    expect(response.text).toContain('James, Rachel and Jack');
  });

  it('should render the Welsh plan heading and browser title', async () => {
    config.includeWelshLanguage = true;
    const welshApp = testAppSetup();
    Object.assign(sessionMock, structuredClone(session));

    const response = await request(welshApp)
      .get(`${paths.CHECK_YOUR_ANSWERS}?lang=cy`)
      .expect('Content-Type', /html/);
    const document = new JSDOM(response.text).window.document;

    expect(document.querySelector('h1')).toHaveTextContent('Cynllun trefniadau plant ar gyfer James, Rachel and Jack');
    expect(document.title).toContain('Cynllun trefniadau plant gyda manylion y plentyn/plant');
  });
});
