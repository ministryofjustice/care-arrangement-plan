import { SessionData } from 'express-session';
import { JSDOM } from 'jsdom';
import request from 'supertest';

import paths from '../constants/paths';
import testAppSetup from '../test-utils/testAppSetup';
import { sessionMock } from '../test-utils/testMocks';
import { getCurrentPlan, ensureCurrentPlan } from '../utils/sessionHelpers';

const app = testAppSetup();

const getContinueButton = (document: Document) =>
  document.querySelector(`a.govuk-button[href="${paths.CHECK_YOUR_ANSWERS}"]`);

const expectContinueButtonHidden = (document: Document) => {
  expect(getContinueButton(document)).toBeNull();
  expect(document.querySelector('.govuk-exit-this-page__button')).not.toBeNull();
};

const session: Partial<SessionData> = {
  currentPlanId: 'plan-1',
  plans: [{
    arrangementId: 'anonymous',
    planId: 'plan-1',
    namesOfChildren: ['James', 'Rachel', 'Jack'],
    livingAndVisiting: {
    mostlyLive: {
      where: 'other',
      describeArrangement: 'arrangement',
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
    travelAbroad: {
      noDecisionRequired: true,
    },
    travelDocuments: {
      noDecisionRequired: true,
    },
    travelInformation: {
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
  },
    childHealth: {
    routineDecisions: {
      noDecisionRequired: false,
      options: ['bothParents'],
    },
    childHealthNeeds: {
      noDecisionRequired: false,
      description: 'Regular check-ups',
    },
  },
    education: {
    shareInformation: {
      noDecisionRequired: false,
      options: ['bothParents'],
    },
    routineDecisions: {
      noDecisionRequired: false,
      options: ['bothParents'],
    },
    schoolMeetings: {
      noDecisionRequired: false,
      options: ['bothParents'],
    },
  }
  }]
};

describe(`GET ${paths.TASK_LIST}`, () => {
  beforeEach(() => {
    Object.assign(sessionMock, structuredClone(session));
  });

  it('should render task list page', async () => {
    const response = await request(app).get(paths.TASK_LIST).expect('Content-Type', /html/);

    expect(response.text).not.toContain('Incomplete');

    const dom = new JSDOM(response.text);

    expect(dom.window.document.querySelector('h1')).toHaveTextContent(
      'Child arrangements plan for James, Rachel and Jack',
    );
    expect(response.text).toContain('How will the children get between households?');
    expect(response.text).not.toContain('How will James, Rachel and Jack get between households?');
    expect(dom.window.document.title).toContain('Child arrangement plan with child(ren) details');
    expect(getContinueButton(dom.window.document)).not.toBeNull();
    expect(getContinueButton(dom.window.document)).toHaveTextContent('Continue');
  });

  it('should show travel questions as incomplete until they are answered', async () => {
    delete getCurrentPlan(sessionMock)?.handoverAndHolidays?.travelAbroad;
    delete getCurrentPlan(sessionMock)?.handoverAndHolidays?.travelDocuments;
    delete getCurrentPlan(sessionMock)?.handoverAndHolidays?.travelInformation;

    const dom = new JSDOM((await request(app).get(paths.TASK_LIST)).text);

    const travelAbroadStatus = dom.window.document.querySelector('#handoverAndHolidays-taskList-5-status');
    const travelDocumentsStatus = dom.window.document.querySelector('#handoverAndHolidays-taskList-6-status');
    const travelInformationStatus = dom.window.document.querySelector('#handoverAndHolidays-taskList-8-status');

    expect(travelAbroadStatus).toHaveTextContent('Incomplete');
    expect(travelAbroadStatus?.closest('li')?.querySelector('a')).toHaveAttribute(
      'href',
      paths.HANDOVER_HOLIDAYS_TRAVEL_ABROAD,
    );
    expect(travelDocumentsStatus).toHaveTextContent('Cannot start yet');
    expect(travelDocumentsStatus?.closest('li')?.querySelector('a')).toBeNull();
    expect(travelInformationStatus).toHaveTextContent('Cannot start yet');
    expect(travelInformationStatus?.closest('li')?.querySelector('a')).toBeNull();
  });

  it('should render the browser page title without child names', async () => {
    const response = await request(app).get(paths.TASK_LIST).expect('Content-Type', /html/);
    const dom = new JSDOM(response.text);

    expect(dom.window.document.title).toContain('Child arrangement plan with child(ren) details');
    expect(dom.window.document.title).not.toContain('James');
    expect(dom.window.document.title).not.toContain('Rachel');
    expect(dom.window.document.title).not.toContain('Jack');
  });

  it('should not render the continue button if the where will the children mostly live section is not filled out', async () => {
    ensureCurrentPlan(sessionMock).livingAndVisiting = null;

    const response = await request(app).get(paths.TASK_LIST).expect('Content-Type', /html/);

    const dom = new JSDOM(response.text);

    expectContinueButtonHidden(dom.window.document);
  });

  it('should not render the continue button if the get between households section is not filled out', async () => {
    ensureCurrentPlan(sessionMock).handoverAndHolidays.getBetweenHouseholds = null;

    const response = await request(app).get(paths.TASK_LIST).expect('Content-Type', /html/);

    const dom = new JSDOM(response.text);

    expectContinueButtonHidden(dom.window.document);
  });

  it('should not render the continue button if the where handover section is not filled out', async () => {
    ensureCurrentPlan(sessionMock).handoverAndHolidays.whereHandover = null;

    const response = await request(app).get(paths.TASK_LIST).expect('Content-Type', /html/);

    const dom = new JSDOM(response.text);

    expectContinueButtonHidden(dom.window.document);
  });

  it('should not render the continue button if the will change during school holidays section is not filled out', async () => {
    ensureCurrentPlan(sessionMock).handoverAndHolidays.willChangeDuringSchoolHolidays = null;

    const response = await request(app).get(paths.TASK_LIST).expect('Content-Type', /html/);

    const dom = new JSDOM(response.text);

    expectContinueButtonHidden(dom.window.document);
  });

  it('should not render the continue button if the items for changeover section is not filled out', async () => {
    ensureCurrentPlan(sessionMock).handoverAndHolidays.itemsForChangeover = null;

    const response = await request(app).get(paths.TASK_LIST).expect('Content-Type', /html/);

    const dom = new JSDOM(response.text);

    expectContinueButtonHidden(dom.window.document);
  });

  it('should not render the continue button if the what will happen section is not filled out', async () => {
    ensureCurrentPlan(sessionMock).specialDays = null;

    const response = await request(app).get(paths.TASK_LIST).expect('Content-Type', /html/);

    const dom = new JSDOM(response.text);

    expectContinueButtonHidden(dom.window.document);
  });

  it('should not render the continue button if the what other things matter section is not filled out', async () => {
    ensureCurrentPlan(sessionMock).otherThings = null;

    const response = await request(app).get(paths.TASK_LIST).expect('Content-Type', /html/);

    const dom = new JSDOM(response.text);

    expectContinueButtonHidden(dom.window.document);
  });

  it('should keep last-minute changes locked until rules and behaviour is answered', async () => {
    ensureCurrentPlan(sessionMock).decisionMaking = {};

    const response = await request(app).get(paths.TASK_LIST).expect('Content-Type', /html/);

    expect(response.text).toContain(paths.DECISION_MAKING_RULES_AND_BEHAVIOUR);
    expect(response.text).not.toContain(paths.DECISION_MAKING_PLAN_LAST_MINUTE_CHANGES);
    expect(response.text).toContain('Cannot start yet');
  });

  it('should link last-minute changes after rules and behaviour is answered', async () => {
    ensureCurrentPlan(sessionMock).decisionMaking = {
      rulesAndBehaviour: { noDecisionRequired: true },
    };

    const response = await request(app).get(paths.TASK_LIST).expect('Content-Type', /html/);

    expect(response.text).toContain(paths.DECISION_MAKING_RULES_AND_BEHAVIOUR);
    expect(response.text).toContain(paths.DECISION_MAKING_PLAN_LAST_MINUTE_CHANGES);
    expect(response.text).not.toContain(paths.DECISION_MAKING_PLAN_LONG_TERM_NOTICE);
  });

  it('should not render the continue button if the decision making section is not filled out', async () => {
    ensureCurrentPlan(sessionMock).decisionMaking = null;

    const response = await request(app).get(paths.TASK_LIST).expect('Content-Type', /html/);

    const dom = new JSDOM(response.text);

    expectContinueButtonHidden(dom.window.document);
  });

  it('should not render the continue button if the plan last minute changes section is not filled out', async () => {
    ensureCurrentPlan(sessionMock).decisionMaking.planLastMinuteChanges = null;

    const response = await request(app).get(paths.TASK_LIST).expect('Content-Type', /html/);

    const dom = new JSDOM(response.text);

    expectContinueButtonHidden(dom.window.document);
  });

  it('should not render the continue button if the plan long term notice section is not filled out', async () => {
    ensureCurrentPlan(sessionMock).decisionMaking.planLongTermNotice = null;

    const response = await request(app).get(paths.TASK_LIST).expect('Content-Type', /html/);

    const dom = new JSDOM(response.text);

    expectContinueButtonHidden(dom.window.document);
  });

  it('should not render the continue button if routine health decisions are not filled out', async () => {
    ensureCurrentPlan(sessionMock).childHealth = null;

    const response = await request(app).get(paths.TASK_LIST).expect('Content-Type', /html/);

    const dom = new JSDOM(response.text);

    expectContinueButtonHidden(dom.window.document);
  });

  it('should keep later education tasks locked until school information sharing is answered', async () => {
    ensureCurrentPlan(sessionMock).education = {};

    const response = await request(app).get(paths.TASK_LIST).expect('Content-Type', /html/);

    expect(response.text).toContain(paths.EDUCATION_SHARE_INFORMATION);
    expect(response.text).not.toContain(paths.EDUCATION_ROUTINE_DECISIONS);
    expect(response.text).not.toContain(paths.EDUCATION_SCHOOL_MEETINGS);
    expect(response.text).toContain('Cannot start yet');
  });

  it('should link later education tasks after school information sharing is answered', async () => {
    ensureCurrentPlan(sessionMock).education.shareInformation = { noDecisionRequired: true };

    const response = await request(app).get(paths.TASK_LIST).expect('Content-Type', /html/);

    expect(response.text).toContain(paths.EDUCATION_ROUTINE_DECISIONS);
    expect(response.text).toContain(paths.EDUCATION_SCHOOL_MEETINGS);
  });

  it('should not render the continue button if school information sharing is not filled out', async () => {
    ensureCurrentPlan(sessionMock).education.shareInformation = null;

    const response = await request(app).get(paths.TASK_LIST).expect('Content-Type', /html/);

    const dom = new JSDOM(response.text);

    expectContinueButtonHidden(dom.window.document);
  });

  it('should not render the continue button if routine education decisions are not filled out', async () => {
    ensureCurrentPlan(sessionMock).education.routineDecisions = null;

    const response = await request(app).get(paths.TASK_LIST).expect('Content-Type', /html/);

    const dom = new JSDOM(response.text);

    expectContinueButtonHidden(dom.window.document);
  });

  it('should not render the continue button if school meetings are not filled out', async () => {
    ensureCurrentPlan(sessionMock).education.schoolMeetings = null;

    const response = await request(app).get(paths.TASK_LIST).expect('Content-Type', /html/);

    const dom = new JSDOM(response.text);

    expectContinueButtonHidden(dom.window.document);
  });

  it('should keep health needs locked until routine decisions are answered', async () => {
    ensureCurrentPlan(sessionMock).childHealth = {};

    const response = await request(app).get(paths.TASK_LIST).expect('Content-Type', /html/);

    expect(response.text).toContain(paths.CHILD_HEALTH);
    expect(response.text).not.toContain(paths.CHILD_HEALTH_NEEDS);
    expect(response.text).toContain('Cannot start yet');
  });

  it('should link health needs after routine decisions are answered', async () => {
    ensureCurrentPlan(sessionMock).childHealth = {
      routineDecisions: { noDecisionRequired: true },
    };

    const response = await request(app).get(paths.TASK_LIST).expect('Content-Type', /html/);

    expect(response.text).toContain(paths.CHILD_HEALTH_NEEDS);
  });

  it('should not render the continue button if health needs are not filled out', async () => {
    ensureCurrentPlan(sessionMock).childHealth.childHealthNeeds = null;

    const response = await request(app).get(paths.TASK_LIST).expect('Content-Type', /html/);

    const dom = new JSDOM(response.text);

    expectContinueButtonHidden(dom.window.document);
  });

  it('should not render the continue button if the plan review section is not filled out', async () => {
    ensureCurrentPlan(sessionMock).decisionMaking.planReview = null;

    const response = await request(app).get(paths.TASK_LIST).expect('Content-Type', /html/);

    const dom = new JSDOM(response.text);

    expectContinueButtonHidden(dom.window.document);
  });
});
