import { SessionData } from 'express-session';
import { JSDOM } from 'jsdom';
import request from 'supertest';

import config from '../config';
import paths from '../constants/paths';
import testAppSetup from '../test-utils/testAppSetup';
import { sessionMock } from '../test-utils/testMocks';
import { getCurrentPlan } from '../utils/sessionHelpers';

const app = testAppSetup();

const session: Partial<SessionData> = {
  currentPlanId: 'plan-1',
  plans: [{
    arrangementId: 'anonymous',
    planId: 'plan-1',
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
    rulesAndBehaviour: {
      noDecisionRequired: false,
      answer: 'Agree on consistent routines and boundaries.',
    },
    planLastMinuteChanges: {
      noDecisionRequired: true,
    },
    planLongTermNotice: {
      noDecisionRequired: true,
    },
    planReview: {
      months: 1,
    },
  }
  }]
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
    expect(response.text).toContain('Special days');
    expect(response.text).toContain('How will rules and behaviour be managed for the children?');
    expect(response.text).toContain('Agree on consistent routines and boundaries.');
    expect(response.text).toContain(paths.DECISION_MAKING_RULES_AND_BEHAVIOUR);
  });

  it('should render the Welsh plan heading and browser title', async () => {
    config.includeWelshLanguage = true;
    const welshApp = testAppSetup();
    Object.assign(sessionMock, structuredClone(session));

    const response = await request(welshApp).get(`${paths.CHECK_YOUR_ANSWERS}?lang=cy`).expect('Content-Type', /html/);
    const document = new JSDOM(response.text).window.document;

    expect(document.querySelector('h1')).toHaveTextContent('Cynllun trefniadau plant ar gyfer James, Rachel a/ac Jack');
    expect(document.title).toContain('Cynllun trefniadau plant gyda manylion y plentyn/plant');
  });

  it('should render changeover items and travel information as unordered lists', () => {
    Object.assign(sessionMock, structuredClone(session));
    const plan = getCurrentPlan(sessionMock);
    plan.handoverAndHolidays = {
      ...plan.handoverAndHolidays,
      whereHandover: {
        noDecisionRequired: false,
        where: ['neutral', 'other'],
        other: 'the park <near> school & library',
      },
      itemsForChangeover: {
        noDecisionRequired: false,
        options: ['clothesAndShoes', 'schoolItems', 'otherItems'],
        describeArrangement: 'Medication <daily> & cream',
      },
      travelInformation: {
        noDecisionRequired: false,
        options: ['dates', 'contact', 'other'],
        describeArrangement: 'Flight numbers',
      },
    };

    return request(app)
      .get(paths.CHECK_YOUR_ANSWERS)
      .expect('Content-Type', /html/)
      .expect((response) => {
        expect(response.text).toContain(
          '<ul class="govuk-list govuk-list--bullet govuk-!-margin-bottom-0"><li>Neutral location</li><li>the park &lt;near&gt; school &amp; library</li></ul>',
        );
        expect(response.text).toContain(
          '<ul class="govuk-list govuk-list--bullet govuk-!-margin-bottom-0"><li>Clothes and shoes</li><li>School items</li><li>Medication &lt;daily&gt; &amp; cream</li></ul>',
        );
        expect(response.text).toContain(
          '<ul class="govuk-list govuk-list--bullet govuk-!-margin-bottom-0"><li>Travel information (dates, transport details)</li><li>Emergency contact details</li><li>Flight numbers</li></ul>',
        );
        expect(response.text).not.toContain('Neutral location, the park');
        expect(response.text).not.toContain('Clothes and shoes, School items');
        expect(response.text).not.toContain('Emergency contact details, Flight numbers');
      });
  });

  it('should render education and health answers with links back to those questions', () => {
    Object.assign(sessionMock, structuredClone(session));
    const plan = getCurrentPlan(sessionMock);
    plan.education = {
      shareInformation: { noDecisionRequired: false, options: ['bothParents'] },
      routineDecisions: { noDecisionRequired: false, options: ['parent'] },
      schoolMeetings: {
        noDecisionRequired: false,
        options: ['anotherArrangement'],
        describeArrangement: 'A grandparent attends parents evening',
      },
    };
    plan.childHealth = {
      routineDecisions: { noDecisionRequired: false, options: ['otherParent'] },
      childHealthNeeds: { noDecisionRequired: false, description: 'Inhaler every morning' },
    };

    return request(app)
      .get(paths.CHECK_YOUR_ANSWERS)
      .expect('Content-Type', /html/)
      .expect((response) => {
        expect(response.text).toContain('Education');
        expect(response.text).toContain('Health');
        expect(response.text).toContain('Both Parents will receive updates');
        expect(response.text).toContain('Parent will make decisions');
        expect(response.text).toContain('A grandparent attends parents evening');
        expect(response.text).toContain('Other Parent will decide');
        expect(response.text).toContain('Inhaler every morning');
        expect(response.text).toContain(`href="${paths.EDUCATION_SHARE_INFORMATION}"`);
        expect(response.text).toContain(`href="${paths.EDUCATION_ROUTINE_DECISIONS}"`);
        expect(response.text).toContain(`href="${paths.EDUCATION_SCHOOL_MEETINGS}"`);
        expect(response.text).toContain(`href="${paths.CHILD_HEALTH}"`);
        expect(response.text).toContain(`href="${paths.CHILD_HEALTH_NEEDS}"`);
      });
  });
});
