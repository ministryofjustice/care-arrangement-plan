import express, { Express } from 'express';
import { SessionData } from 'express-session';
import request from 'supertest';

import { getBetweenHouseholdsField, planLastMinuteChangesField, whereHandoverField } from '../@types/fields';
import setUpi18n from '../middleware/setUpi18n';
import { sessionMock } from '../test-utils/testMocks';

import {
  mostlyLive,
  whichDaysDaytimeVisits,
  whichDaysOvernight,
  whichSchedule,
  willDaytimeVisitsHappen,
  willOvernightsHappen,
  whatWillHappen,
  itemsForChangeover,
  getBetweenHouseholds,
  whereHandover,
  willChangeDuringSchoolHolidays,
  howChangeDuringSchoolHolidays,
  whatOtherThingsMatter,
  planReview,
  planLongTermNotice,
  planLastMinuteChanges,
  rulesAndBehaviour,
  childHealthNeeds,
  childHealthRoutineDecisions,
  educationRoutineDecisions,
  educationSchoolMeetings,
  educationShareInformation,
  travelAbroad,
  travelDocuments,
  travelInformation,
} from './formattedAnswersForPdf';
import { ensureCurrentPlan, getCurrentPlan } from './sessionHelpers';

const testPath = '/test';

const testAppSetup = (): Express => {
  const app = express();

  app.disable('x-powered-by');
  app.use(setUpi18n());
  app.get(testPath, (request, response) => {
    request.session = sessionMock;
    response.json({
      livingAndVisiting: {
        mostlyLive: mostlyLive(request),
        whichSchedule: whichSchedule(request),
        willOvernightsHappen: willOvernightsHappen(request),
        whichDaysOvernight: whichDaysOvernight(request),
        willDaytimeVisitsHappen: willDaytimeVisitsHappen(request),
        whichDaysDaytimeVisits: whichDaysDaytimeVisits(request),
      },
      handoverAndHolidays: {
        getBetweenHouseholds: getBetweenHouseholds(request),
        whereHandover: whereHandover(request),
        willChangeDuringSchoolHolidays: willChangeDuringSchoolHolidays(request),
        howChangeDuringSchoolHolidays: howChangeDuringSchoolHolidays(request),
        itemsForChangeover: itemsForChangeover(request),
        travelAbroad: travelAbroad(request),
        travelDocuments: travelDocuments(request),
        travelInformation: travelInformation(request),
      },
      specialDays: {
        whatWillHappen: whatWillHappen(request),
      },
      otherThings: {
        whatOtherThingsMatter: whatOtherThingsMatter(request),
      },
      decisionMaking: {
        rulesAndBehaviour: rulesAndBehaviour(request),
        planLastMinuteChanges: planLastMinuteChanges(request),
        planLongTermNotice: planLongTermNotice(request),
        planReview: planReview(request),
      },
      childHealth: {
        routineDecisions: childHealthRoutineDecisions(request),
        healthNeeds: childHealthNeeds(request),
      },
      education: {
        shareInformation: educationShareInformation(request),
        routineDecisions: educationRoutineDecisions(request),
        schoolMeetings: educationSchoolMeetings(request),
      },
    });
  });

  return app;
};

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
    livingAndVisiting: {},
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
      months: 2,
    },
  }
  }]
};

describe('formattedAnswers', () => {
  beforeEach(() => {
    Object.assign(sessionMock, structuredClone(session));
  });

  describe('livingAndVisiting', () => {
    it('should all return undefined if section is not answered', () => {
      return request(app)
        .get(testPath)
        .expect((response) => {
          expect(response.body.livingAndVisiting).toEqual({});
        });
    });

    it('should return correctly for other', () => {
      const arrangement = 'arrangement';
      ensureCurrentPlan(sessionMock).livingAndVisiting = {
        mostlyLive: {
          where: 'other',
          describeArrangement: arrangement,
        },
      };

      return request(app)
        .get(testPath)
        .expect((response) => {
          expect(response.body.livingAndVisiting).toEqual({
            mostlyLive: `${getCurrentPlan(session)?.initialAdultName} suggested:\n"${arrangement}"`,
          });
        });
    });

    it('should return correctly for split with answer', () => {
      const arrangement = 'arrangement';
      ensureCurrentPlan(sessionMock).livingAndVisiting = {
        mostlyLive: {
          where: 'split',
        },
        whichSchedule: {
          noDecisionRequired: false,
          answer: arrangement,
        },
      };

      return request(app)
        .get(testPath)
        .expect((response) => {
          expect(response.body.livingAndVisiting).toEqual({
            mostlyLive: `${getCurrentPlan(session)?.initialAdultName} said the children will split their time between ${getCurrentPlan(session)?.secondaryAdultName}'s home and ${getCurrentPlan(session)?.initialAdultName}'s home.`,
            whichSchedule: `${getCurrentPlan(session)?.initialAdultName} suggested:\n"${arrangement}"`,
          });
        });
    });

    it('should return correctly for split with no decision required', () => {
      ensureCurrentPlan(sessionMock).namesOfChildren = ['James'];
      ensureCurrentPlan(sessionMock).numberOfChildren = 1;
      ensureCurrentPlan(sessionMock).livingAndVisiting = {
        mostlyLive: {
          where: 'split',
        },
        whichSchedule: {
          noDecisionRequired: true,
        },
      };

      return request(app)
        .get(testPath)
        .expect((response) => {
          expect(response.body.livingAndVisiting).toEqual({
            mostlyLive: `${getCurrentPlan(session)?.initialAdultName} said the children will split their time between ${getCurrentPlan(session)?.secondaryAdultName}'s home and ${getCurrentPlan(session)?.initialAdultName}'s home.`,
            whichSchedule: `${getCurrentPlan(session)?.initialAdultName} suggested that this does not need to be decided.`,
          });
        });
    });

    it('should return correctly for with adult with no overnights', () => {
      ensureCurrentPlan(sessionMock).livingAndVisiting = {
        mostlyLive: {
          where: 'withInitial',
        },
        overnightVisits: {
          willHappen: false,
        },
        daytimeVisits: {
          willHappen: true,
          whichDays: {
            noDecisionRequired: true,
          },
        },
      };

      return request(app)
        .get(testPath)
        .expect((response) => {
          expect(response.body.livingAndVisiting).toEqual({
            mostlyLive: `${getCurrentPlan(session)?.initialAdultName} suggested that the children spend most of their time with ${getCurrentPlan(session)?.initialAdultName}.`,
            willOvernightsHappen: `${getCurrentPlan(session)?.initialAdultName} suggested that overnights do not happen at this time.`,
            willDaytimeVisitsHappen: `${getCurrentPlan(session)?.initialAdultName} suggested that the children do daytime visits to ${getCurrentPlan(session)?.initialAdultName}'s home.`,
            whichDaysDaytimeVisits: `${getCurrentPlan(session)?.initialAdultName} suggested that this does not need to be decided.`,
          });
        });
    });

    it('should return correctly for with adult with no daytime visits', () => {
      ensureCurrentPlan(sessionMock).livingAndVisiting = {
        mostlyLive: {
          where: 'withInitial',
        },
        overnightVisits: {
          willHappen: true,
          whichDays: {
            days: ['monday', 'wednesday', 'friday'],
          },
        },
        daytimeVisits: {
          willHappen: false,
        },
      };

      return request(app)
        .get(testPath)
        .expect((response) => {
          expect(response.body.livingAndVisiting).toEqual({
            mostlyLive: `${getCurrentPlan(session)?.initialAdultName} suggested that the children spend most of their time with ${getCurrentPlan(session)?.initialAdultName}.`,
            willOvernightsHappen: `${getCurrentPlan(session)?.initialAdultName} suggested that the children stay overnight at ${getCurrentPlan(session)?.initialAdultName}'s home.`,
            whichDaysOvernight: `${getCurrentPlan(session)?.initialAdultName} suggested that overnight visits happen on Monday, Wednesday and Friday.`,
            willDaytimeVisitsHappen: `${getCurrentPlan(session)?.initialAdultName} suggested that daytime visits do not happen at this time.`,
          });
        });
    });

    it('should return correctly for with adult selected days', () => {
      const arrangement = 'arrangement';
      ensureCurrentPlan(sessionMock).livingAndVisiting = {
        mostlyLive: {
          where: 'withSecondary',
        },
        overnightVisits: {
          willHappen: true,
          whichDays: {
            describeArrangement: arrangement,
          },
        },
        daytimeVisits: {
          willHappen: true,
          whichDays: {
            days: ['saturday'],
          },
        },
      };

      return request(app)
        .get(testPath)
        .expect((response) => {
          expect(response.body.livingAndVisiting).toEqual({
            mostlyLive: `${getCurrentPlan(session)?.initialAdultName} suggested that the children spend most of their time with ${getCurrentPlan(session)?.secondaryAdultName}.`,
            willOvernightsHappen: `${getCurrentPlan(session)?.initialAdultName} suggested that the children stay overnight at ${getCurrentPlan(session)?.secondaryAdultName}'s home.`,
            whichDaysOvernight: `${getCurrentPlan(session)?.initialAdultName} suggested:\n"arrangement"`,
            willDaytimeVisitsHappen: `${getCurrentPlan(session)?.initialAdultName} suggested that the children do daytime visits to ${getCurrentPlan(session)?.secondaryAdultName}'s home.`,
            whichDaysDaytimeVisits: `${getCurrentPlan(session)?.initialAdultName} suggested that daytime visits happen on a Saturday.`,
          });
        });
    });
  });

  describe('handoverAndHolidays', () => {
    it.each([
      [
        {
          getBetweenHouseholds: { noDecisionRequired: true },
          whereHandover: { noDecisionRequired: true },
          willChangeDuringSchoolHolidays: { noDecisionRequired: true },
          itemsForChangeover: { noDecisionRequired: true },
        },
        {
          getBetweenHouseholds: `${getCurrentPlan(session)?.initialAdultName} suggested that this does not need to be decided.`,
          whereHandover: `${getCurrentPlan(session)?.initialAdultName} suggested that this does not need to be decided.`,
          willChangeDuringSchoolHolidays: `${getCurrentPlan(session)?.initialAdultName} suggested that this does not need to be decided.`,
          itemsForChangeover: `${getCurrentPlan(session)?.initialAdultName} suggested that this does not need to be decided.`,
        },
      ],
      [
        {
          getBetweenHouseholds: { noDecisionRequired: false, how: 'parent' as getBetweenHouseholdsField },
          whereHandover: {
            noDecisionRequired: false,
            where: ['neutral', 'initialHome', 'school'] as whereHandoverField[],
          },
          willChangeDuringSchoolHolidays: { noDecisionRequired: false, willChange: false },
          itemsForChangeover: { noDecisionRequired: false, answer: 'itemsForChangeover arrangement' },
        },
        {
          getBetweenHouseholds: `${getCurrentPlan(session)?.initialAdultName} suggested that ${getCurrentPlan(session)?.initialAdultName} collects the children.`,
          whereHandover: `${getCurrentPlan(session)?.initialAdultName} suggested that handover takes place at a neutral location, ${getCurrentPlan(session)?.initialAdultName}'s home and school`,
          willChangeDuringSchoolHolidays: `${getCurrentPlan(session)?.initialAdultName} suggested that these arrangements should not change during school holidays.`,
          itemsForChangeover: `${getCurrentPlan(session)?.initialAdultName} suggested:\n"itemsForChangeover arrangement"`,
        },
      ],
      [
        {
          getBetweenHouseholds: {
            noDecisionRequired: false,
            how: 'anotherArrangement' as getBetweenHouseholdsField,
            describeArrangement: 'getBetweenHouseholds arrangement',
          },
          whereHandover: {
            noDecisionRequired: false,
            where: ['other'] as whereHandoverField[],
            other: 'Grandma',
          },
          willChangeDuringSchoolHolidays: { noDecisionRequired: false, willChange: true },
          howChangeDuringSchoolHolidays: { noDecisionRequired: false, answer: 'howChangeDuringSchoolHolidays answer' },
          itemsForChangeover: { noDecisionRequired: false, answer: 'itemsForChangeover arrangement' },
        },
        {
          getBetweenHouseholds: `${getCurrentPlan(session)?.initialAdultName} suggested:\n"getBetweenHouseholds arrangement"`,
          whereHandover: `${getCurrentPlan(session)?.initialAdultName} suggested that handover takes place at Grandma`,
          willChangeDuringSchoolHolidays: `${getCurrentPlan(session)?.initialAdultName} suggested that these arrangements should change during school holidays.`,
          howChangeDuringSchoolHolidays: `${getCurrentPlan(session)?.initialAdultName} suggested:\n"howChangeDuringSchoolHolidays answer"`,
          itemsForChangeover: `${getCurrentPlan(session)?.initialAdultName} suggested:\n"itemsForChangeover arrangement"`,
        },
      ],
      [
        {
          getBetweenHouseholds: { noDecisionRequired: false, how: 'parent' as getBetweenHouseholdsField },
          whereHandover: {
            noDecisionRequired: false,
            where: ['neutral', 'other'] as whereHandoverField[],
            other: 'the park near school',
          },
          willChangeDuringSchoolHolidays: { noDecisionRequired: false, willChange: false },
          itemsForChangeover: { noDecisionRequired: false, answer: 'itemsForChangeover arrangement' },
        },
        {
          getBetweenHouseholds: `${getCurrentPlan(session)?.initialAdultName} suggested that ${getCurrentPlan(session)?.initialAdultName} collects the children.`,
          whereHandover: `${getCurrentPlan(session)?.initialAdultName} suggested that handover takes place at a neutral location and the park near school`,
          willChangeDuringSchoolHolidays: `${getCurrentPlan(session)?.initialAdultName} suggested that these arrangements should not change during school holidays.`,
          itemsForChangeover: `${getCurrentPlan(session)?.initialAdultName} suggested:\n"itemsForChangeover arrangement"`,
        },
      ],
      [
        {
          getBetweenHouseholds: { noDecisionRequired: false, how: 'bothParents' as getBetweenHouseholdsField },
          whereHandover: { noDecisionRequired: true },
          willChangeDuringSchoolHolidays: { noDecisionRequired: true },
          itemsForChangeover: { noDecisionRequired: true },
        },
        {
          getBetweenHouseholds: `${getCurrentPlan(session)?.initialAdultName} suggested:\n"Both parents take turns collecting the children"`,
          whereHandover: `${getCurrentPlan(session)?.initialAdultName} suggested that this does not need to be decided.`,
          willChangeDuringSchoolHolidays: `${getCurrentPlan(session)?.initialAdultName} suggested that this does not need to be decided.`,
          itemsForChangeover: `${getCurrentPlan(session)?.initialAdultName} suggested that this does not need to be decided.`,
        },
      ],
      [
        {
          getBetweenHouseholds: {
            noDecisionRequired: false,
            how: 'someoneElse' as getBetweenHouseholdsField,
            whoWillCollect: 'Grandmother',
          },
          whereHandover: { noDecisionRequired: true },
          willChangeDuringSchoolHolidays: { noDecisionRequired: true },
          itemsForChangeover: { noDecisionRequired: true },
        },
        {
          getBetweenHouseholds: `${getCurrentPlan(session)?.initialAdultName} suggested:\n"Someone else collects the children: Grandmother"`,
          whereHandover: `${getCurrentPlan(session)?.initialAdultName} suggested that this does not need to be decided.`,
          willChangeDuringSchoolHolidays: `${getCurrentPlan(session)?.initialAdultName} suggested that this does not need to be decided.`,
          itemsForChangeover: `${getCurrentPlan(session)?.initialAdultName} suggested that this does not need to be decided.`,
        },
      ],
      [
        {
          getBetweenHouseholds: { noDecisionRequired: false, how: 'otherParent' as getBetweenHouseholdsField },
          whereHandover: { noDecisionRequired: false, where: ['secondaryHome'] as whereHandoverField[] },
          willChangeDuringSchoolHolidays: { noDecisionRequired: false, willChange: true },
          howChangeDuringSchoolHolidays: { noDecisionRequired: true },
          itemsForChangeover: { noDecisionRequired: false, answer: 'itemsForChangeover arrangement' },
        },
        {
          getBetweenHouseholds: `${getCurrentPlan(session)?.initialAdultName} suggested that ${getCurrentPlan(session)?.secondaryAdultName} collects the children.`,
          whereHandover: `${getCurrentPlan(session)?.initialAdultName} suggested that handover takes place at ${getCurrentPlan(session)?.secondaryAdultName}'s home`,
          willChangeDuringSchoolHolidays: `${getCurrentPlan(session)?.initialAdultName} suggested that these arrangements should change during school holidays.`,
          howChangeDuringSchoolHolidays: `${getCurrentPlan(session)?.initialAdultName} suggested that this does not need to be decided.`,
          itemsForChangeover: `${getCurrentPlan(session)?.initialAdultName} suggested:\n"itemsForChangeover arrangement"`,
        },
      ],
    ])('should return the correct value for handover and holidays', (handoverAndHolidays, expectedValues) => {
      ensureCurrentPlan(sessionMock).handoverAndHolidays = handoverAndHolidays;

      return request(app)
        .get(testPath)
        .expect((response) => {
          expect(response.body.handoverAndHolidays).toEqual(expectedValues);
        });
    });

    it('should list selected changeover items and the other items description', async () => {
      ensureCurrentPlan(sessionMock).handoverAndHolidays = {
        ...getCurrentPlan(session)?.handoverAndHolidays,
        itemsForChangeover: {
          noDecisionRequired: false,
          options: ['clothesAndShoes', 'electronicDevices', 'otherItems'],
          describeArrangement: 'Medication',
        },
      };

      await request(app)
        .get(testPath)
        .expect((response) => {
          expect(response.body.handoverAndHolidays.itemsForChangeover).toBe(
            `${getCurrentPlan(session)?.initialAdultName} suggested:\n"Clothes and shoes, Electronic devices, Medication"`,
          );
        });
    });

    it('should return the travel notice, documents, and information to share', () => {
      ensureCurrentPlan(sessionMock).handoverAndHolidays = {
        ...getCurrentPlan(session)?.handoverAndHolidays,
        travelAbroad: { noDecisionRequired: false, options: ['fourWeeks'] },
        travelDocuments: { noDecisionRequired: false, options: ['parentTravelling'] },
        travelInformation: {
          noDecisionRequired: false,
          options: ['dates', 'contact', 'other'],
          describeArrangement: 'Flight numbers',
        },
      };

      return request(app)
        .get(testPath)
        .expect((response) => {
          expect(response.body.handoverAndHolidays.travelAbroad).toBe(
            `${getCurrentPlan(session)?.initialAdultName} suggested:\n"At least 4 weeks"`,
          );
          expect(response.body.handoverAndHolidays.travelDocuments).toBe(
            `${getCurrentPlan(session)?.initialAdultName} suggested:\n"The parent travelling with the children"`,
          );
          expect(response.body.handoverAndHolidays.travelInformation).toBe(
            `${getCurrentPlan(session)?.initialAdultName} suggested:\n"Travel information (dates, transport details), Emergency contact details and Flight numbers"`,
          );
        });
    });

    it('should return the do not decide wording for unanswered travel arrangements', () => {
      ensureCurrentPlan(sessionMock).handoverAndHolidays = {
        ...getCurrentPlan(session)?.handoverAndHolidays,
        travelAbroad: { noDecisionRequired: true },
        travelDocuments: { noDecisionRequired: true },
        travelInformation: { noDecisionRequired: true },
      };

      return request(app)
        .get(testPath)
        .expect((response) => {
          const doNotDecide = `${getCurrentPlan(session)?.initialAdultName} suggested that this does not need to be decided.`;
          expect(response.body.handoverAndHolidays.travelAbroad).toBe(doNotDecide);
          expect(response.body.handoverAndHolidays.travelDocuments).toBe(doNotDecide);
          expect(response.body.handoverAndHolidays.travelInformation).toBe(doNotDecide);
        });
    });
  });

  describe('specialDays', () => {
    it('should return correctly for no need to decide what will happen', () => {
      ensureCurrentPlan(sessionMock).specialDays = {
        whatWillHappen: {
          noDecisionRequired: true,
        },
      };

      return request(app)
        .get(testPath)
        .expect((response) => {
          expect(response.body.specialDays).toEqual({
            whatWillHappen: `${getCurrentPlan(session)?.initialAdultName} suggested that this does not need to be decided.`,
          });
        });
    });
    it('should return correctly for answer to what will happen', () => {
      const answer = 'answer';
      ensureCurrentPlan(sessionMock).specialDays = {
        whatWillHappen: {
          noDecisionRequired: false,
          answer,
        },
      };

      return request(app)
        .get(testPath)
        .expect((response) => {
          expect(response.body.specialDays).toEqual({
            whatWillHappen: `${getCurrentPlan(session)?.initialAdultName} suggested:\n"${answer}"`,
          });
        });
    });
  });

  describe('otherThings', () => {
    it('should return correctly for no need to decide what will happen', () => {
      ensureCurrentPlan(sessionMock).otherThings = {
        whatOtherThingsMatter: {
          noDecisionRequired: true,
        },
      };

      return request(app)
        .get(testPath)
        .expect((response) => {
          expect(response.body.otherThings).toEqual({
            whatOtherThingsMatter: `${getCurrentPlan(session)?.initialAdultName} suggested that this does not need to be decided.`,
          });
        });
    });

    it('should return correctly for answer to what will happen', () => {
      const answer = 'answer';
      ensureCurrentPlan(sessionMock).otherThings = {
        whatOtherThingsMatter: {
          noDecisionRequired: false,
          answer,
        },
      };

      return request(app)
        .get(testPath)
        .expect((response) => {
          expect(response.body.otherThings).toEqual({
            whatOtherThingsMatter: `${getCurrentPlan(session)?.initialAdultName} suggested:\n"${answer}"`,
          });
        });
    });
  });

  describe('decisionMaking', () => {
    it.each([
      [
        {
          planLastMinuteChanges: { noDecisionRequired: true },
          planLongTermNotice: { noDecisionRequired: true },
          planReview: { months: 1 },
        },
        {
          planLastMinuteChanges: `${getCurrentPlan(session)?.initialAdultName} suggested that this does not need to be decided.`,
          planLongTermNotice: `${getCurrentPlan(session)?.initialAdultName} suggested that this does not need to be decided.`,
          planReview: `${getCurrentPlan(session)?.initialAdultName} suggested that you should review this arrangement in 1 month's time.`,
        },
      ],
      [
        {
          planLastMinuteChanges: {
            options: ['anotherArrangement'] as planLastMinuteChangesField[],
            anotherArrangementDescription: 'planLastMinuteChanges answer',
            noDecisionRequired: false,
          },
          planLongTermNotice: { noDecisionRequired: false, otherAnswer: 'planLongTermNotice answer' },
          planReview: { months: 2 },
        },
        {
          planLastMinuteChanges: `${getCurrentPlan(session)?.initialAdultName} suggested:\n"planLastMinuteChanges answer"`,
          planLongTermNotice: `${getCurrentPlan(session)?.initialAdultName} suggested:\n"planLongTermNotice answer"`,
          planReview: `${getCurrentPlan(session)?.initialAdultName} suggested that you should review this arrangement in 2 months' time.`,
        },
      ],
      [
        {
          planLastMinuteChanges: {
            options: ['phone'] as planLastMinuteChangesField[],
            noDecisionRequired: false,
          },
          planLongTermNotice: { noDecisionRequired: false, weeks: 2 },
          planReview: { years: 1 },
        },
        {
          planLastMinuteChanges: `${getCurrentPlan(session)?.initialAdultName} suggested that last-minute changes should be communicated with a phone call.`,
          planLongTermNotice: `${getCurrentPlan(session)?.initialAdultName} suggested that you should both give each other 2 weeks' notice to change long-term arrangements.`,
          planReview: `${getCurrentPlan(session)?.initialAdultName} suggested that you should review this arrangement in 1 year's time.`,
        },
      ],
      [
        {
          planLastMinuteChanges: {
            options: ['phone', 'app', 'text', 'email'] as planLastMinuteChangesField[],
            noDecisionRequired: false,
          },
          planLongTermNotice: { noDecisionRequired: false, weeks: 4 },
          planReview: { years: 2 },
        },
        {
          planLastMinuteChanges: `${getCurrentPlan(session)?.initialAdultName} suggested that last-minute changes should be communicated with a phone call, using a parenting app, by text message and by email.`,
          planLongTermNotice: `${getCurrentPlan(session)?.initialAdultName} suggested that you should both give each other 4 weeks' notice to change long-term arrangements.`,
          planReview: `${getCurrentPlan(session)?.initialAdultName} suggested that you should review this arrangement in 2 years' time.`,
        },
      ],
    ])('should return the correct value for decision making', (decisionMaking, expectedValues) => {
      ensureCurrentPlan(sessionMock).decisionMaking = decisionMaking;

      return request(app)
        .get(testPath)
        .expect((response) => {
          expect(response.body.decisionMaking).toEqual(expectedValues);
        });
    });

    it('should return correctly for no need to decide rules and behaviour', () => {
      ensureCurrentPlan(sessionMock).decisionMaking.rulesAndBehaviour = {
        noDecisionRequired: true,
      };

      return request(app)
        .get(testPath)
        .expect((response) => {
          expect(response.body.decisionMaking.rulesAndBehaviour).toBe(
            `${getCurrentPlan(session)?.initialAdultName} suggested that this does not need to be decided.`,
          );
        });
    });

    it('should return correctly for an answer to rules and behaviour', () => {
      const answer = 'Bedtime is 8pm on school nights';
      ensureCurrentPlan(sessionMock).decisionMaking.rulesAndBehaviour = {
        noDecisionRequired: false,
        answer,
      };

      return request(app)
        .get(testPath)
        .expect((response) => {
          expect(response.body.decisionMaking.rulesAndBehaviour).toBe(
            `${getCurrentPlan(session)?.initialAdultName} suggested:\n"${answer}"`,
          );
        });
    });
  });

  describe('childHealth', () => {
    it('should return undefined when health has not been answered', () => {
      return request(app)
        .get(testPath)
        .expect((response) => {
          expect(response.body.childHealth).toEqual({});
        });
    });

    it('should return the chosen routine decision and described health needs', () => {
      ensureCurrentPlan(sessionMock).childHealth = {
        routineDecisions: { noDecisionRequired: false, options: ['otherParent'] },
        childHealthNeeds: { noDecisionRequired: false, description: 'Inhaler every morning' },
      };

      return request(app)
        .get(testPath)
        .expect((response) => {
          expect(response.body.childHealth).toEqual({
            routineDecisions: `${getCurrentPlan(session)?.initialAdultName} suggested:\n"The other parent will decide"`,
            healthNeeds: `${getCurrentPlan(session)?.initialAdultName} suggested:\n"Inhaler every morning"`,
          });
        });
    });

    it('should use the described arrangement for routine health decisions', () => {
      ensureCurrentPlan(sessionMock).childHealth = {
        routineDecisions: {
          noDecisionRequired: false,
          options: ['anotherArrangement'],
          describeArrangement: 'A grandparent will decide routine appointments',
        },
        childHealthNeeds: {
          noDecisionRequired: false,
          description: 'Asthma inhaler every morning and a yearly review',
        },
      };

      return request(app)
        .get(testPath)
        .expect((response) => {
          expect(response.body.childHealth).toEqual({
            routineDecisions: `${getCurrentPlan(session)?.initialAdultName} suggested:\n"A grandparent will decide routine appointments"`,
            healthNeeds: `${getCurrentPlan(session)?.initialAdultName} suggested:\n"Asthma inhaler every morning and a yearly review"`,
          });
        });
    });

    it('should return the do not decide wording when no decision is required', () => {
      ensureCurrentPlan(sessionMock).childHealth = {
        routineDecisions: { noDecisionRequired: true },
        childHealthNeeds: { noDecisionRequired: true },
      };

      return request(app)
        .get(testPath)
        .expect((response) => {
          expect(response.body.childHealth).toEqual({
            routineDecisions: `${getCurrentPlan(session)?.initialAdultName} suggested that this does not need to be decided.`,
            healthNeeds: `${getCurrentPlan(session)?.initialAdultName} suggested that this does not need to be decided.`,
          });
        });
    });
  });

  describe('education', () => {
    it('should return undefined when education has not been answered', () => {
      return request(app)
        .get(testPath)
        .expect((response) => {
          expect(response.body.education).toEqual({});
        });
    });

    it('should return the chosen school information, routine decisions, and school meetings', () => {
      ensureCurrentPlan(sessionMock).education = {
        shareInformation: { noDecisionRequired: false, options: ['bothParents'] },
        routineDecisions: { noDecisionRequired: false, options: ['parent'] },
        schoolMeetings: {
          noDecisionRequired: false,
          options: ['anotherArrangement'],
          describeArrangement: 'A grandparent attends parents evening',
        },
      };

      return request(app)
        .get(testPath)
        .expect((response) => {
          expect(response.body.education).toEqual({
            shareInformation: `${getCurrentPlan(session)?.initialAdultName} suggested:\n"Both parents will receive information"`,
            routineDecisions: `${getCurrentPlan(session)?.initialAdultName} suggested:\n"You will decide"`,
            schoolMeetings: `${getCurrentPlan(session)?.initialAdultName} suggested:\n"A grandparent attends parents evening"`,
          });
        });
    });

    it('should name the children when the carer attends school meetings', () => {
      ensureCurrentPlan(sessionMock).education = {
        schoolMeetings: { noDecisionRequired: false, options: ['carer'] },
      };

      return request(app)
        .get(testPath)
        .expect((response) => {
          expect(response.body.education.schoolMeetings).toBe(
            `${getCurrentPlan(session)?.initialAdultName} suggested:\n"The parent caring for the children at the time will attend"`,
          );
        });
    });

    it('should return the do not decide wording when no decision is required', () => {
      ensureCurrentPlan(sessionMock).education = {
        shareInformation: { noDecisionRequired: true },
        routineDecisions: { noDecisionRequired: true },
        schoolMeetings: { noDecisionRequired: true },
      };

      return request(app)
        .get(testPath)
        .expect((response) => {
          expect(response.body.education).toEqual({
            shareInformation: `${getCurrentPlan(session)?.initialAdultName} suggested that this does not need to be decided.`,
            routineDecisions: `${getCurrentPlan(session)?.initialAdultName} suggested that this does not need to be decided.`,
            schoolMeetings: `${getCurrentPlan(session)?.initialAdultName} suggested that this does not need to be decided.`,
          });
        });
    });
  });
});
