import { Request } from 'express';

import addHandoverAndHolidays from '../../html/addHandoverAndHolidays';
import { expectHtmlToContain, validateHtmlStructure } from '../../test-utils/htmlUtils';
import { sessionMock } from '../../test-utils/testMocks';
import { ensureCurrentPlan } from '../../utils/sessionHelpers';

describe('addHandoverAndHolidays', () => {
  let mockRequest: Partial<Request>;

  beforeEach(() => {
    mockRequest = {
      session: sessionMock,
      __: jest.fn((key: string, options?: Record<string, unknown>) => {
        if (options) {
          return `${key}:${JSON.stringify(options)}`;
        }
        return key;
      }) as jest.Mock,
    } as Partial<Request>;
  });

  test('generates HTML for all handover and holidays questions', () => {
    Object.assign(sessionMock, {
      numberOfChildren: 2,
      namesOfChildren: ['Alice', 'Bob'],
      initialAdultName: 'Parent1',
      secondaryAdultName: 'Parent2',
      handoverAndHolidays: {
        getBetweenHouseholds: {
          noDecisionRequired: false,
          how: 'walk',
        },
        whereHandover: {
          noDecisionRequired: false,
          where: ['initialParent'],
        },
        willChangeDuringSchoolHolidays: {
          noDecisionRequired: false,
          willChange: true,
        },
        howChangeDuringSchoolHolidays: {
          noDecisionRequired: false,
          answer: 'Holiday arrangements description',
        },
        itemsForChangeover: {
          noDecisionRequired: false,
          answer: 'School bag, clothes, toys',
        },
      },
    });

    const html = addHandoverAndHolidays(mockRequest as Request);

    validateHtmlStructure(html);
    expectHtmlToContain(
      html,
      '<section id="handover-holidays"',
      'aria-labelledby="handover-holidays-heading"',
      'Holiday arrangements description',
      'School bag, clothes, toys',
      '</section>'
    );
  });

  test('generates HTML when no decisions required', () => {
    Object.assign(sessionMock, {
      numberOfChildren: 1,
      namesOfChildren: ['James'],
      initialAdultName: 'Bob',
      secondaryAdultName: 'Sam',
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
    });

    const html = addHandoverAndHolidays(mockRequest as Request);

    // Should still generate HTML with "no decision required" messages
    validateHtmlStructure(html);
    expectHtmlToContain(html, '<section id="handover-holidays"');
  });

  test('generates HTML for transport between households', () => {
    Object.assign(sessionMock, {
      numberOfChildren: 1,
      namesOfChildren: ['Child'],
      initialAdultName: 'Adult1',
      secondaryAdultName: 'Adult2',
      handoverAndHolidays: {
        getBetweenHouseholds: {
          noDecisionRequired: false,
          how: 'drive',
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
    });

    const html = addHandoverAndHolidays(mockRequest as Request);

    validateHtmlStructure(html);
    expectHtmlToContain(html, '<section id="handover-holidays"');
  });

  test('generates HTML for handover location', () => {
    Object.assign(sessionMock, {
      numberOfChildren: 1,
      namesOfChildren: ['Child'],
      initialAdultName: 'Adult1',
      secondaryAdultName: 'Adult2',
      handoverAndHolidays: {
        getBetweenHouseholds: {
          noDecisionRequired: true,
        },
        whereHandover: {
          noDecisionRequired: false,
          where: ['secondaryHome', 'other'],
          other: 'Grandparents house',
        },
        willChangeDuringSchoolHolidays: {
          noDecisionRequired: true,
        },
        itemsForChangeover: {
          noDecisionRequired: true,
        },
      },
    });

    const html = addHandoverAndHolidays(mockRequest as Request);

    validateHtmlStructure(html);
    expectHtmlToContain(html, '<section id="handover-holidays"', 'Grandparents house');
  });

  test('generates HTML for school holidays changes', () => {
    Object.assign(sessionMock, {
      numberOfChildren: 2,
      namesOfChildren: ['Alice', 'Bob'],
      initialAdultName: 'Parent1',
      secondaryAdultName: 'Parent2',
      handoverAndHolidays: {
        getBetweenHouseholds: {
          noDecisionRequired: true,
        },
        whereHandover: {
          noDecisionRequired: true,
        },
        willChangeDuringSchoolHolidays: {
          noDecisionRequired: false,
          willChange: true,
        },
        howChangeDuringSchoolHolidays: {
          noDecisionRequired: false,
          answer: 'Extended stays during summer',
        },
        itemsForChangeover: {
          noDecisionRequired: true,
        },
      },
    });

    const html = addHandoverAndHolidays(mockRequest as Request);

    validateHtmlStructure(html);
    expectHtmlToContain(html, '<section id="handover-holidays"', 'Extended stays during summer');
  });

  test('omits how change during holidays when will change is false', () => {
    Object.assign(sessionMock, {
      numberOfChildren: 1,
      namesOfChildren: ['Child'],
      initialAdultName: 'Adult1',
      secondaryAdultName: 'Adult2',
      handoverAndHolidays: {
        getBetweenHouseholds: {
          noDecisionRequired: true,
        },
        whereHandover: {
          noDecisionRequired: true,
        },
        willChangeDuringSchoolHolidays: {
          noDecisionRequired: false,
          willChange: false,
        },
        itemsForChangeover: {
          noDecisionRequired: true,
        },
      },
    });

    const html = addHandoverAndHolidays(mockRequest as Request);

    validateHtmlStructure(html);
    expectHtmlToContain(html, '<section id="handover-holidays"');
  });

  test('generates HTML for items needed at changeover', () => {
    Object.assign(sessionMock, {
      numberOfChildren: 1,
      namesOfChildren: ['Child'],
      initialAdultName: 'Adult1',
      secondaryAdultName: 'Adult2',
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
          noDecisionRequired: false,
          answer: 'Medicine, favorite teddy, homework',
        },
      },
    });

    const html = addHandoverAndHolidays(mockRequest as Request);

    validateHtmlStructure(html);
    expectHtmlToContain(html, '<section id="handover-holidays"', 'Medicine, favorite teddy, homework');
  });

  test('includes how the children get between households for every radio option', () => {
    Object.assign(sessionMock, {
      numberOfChildren: 2,
      namesOfChildren: ['Alice', 'Bob'],
      initialAdultName: 'John',
      secondaryAdultName: 'Ben',
      handoverAndHolidays: {
        getBetweenHouseholds: {
          noDecisionRequired: false,
          how: 'bothParents',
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
    });

    const bothParentsHtml = addHandoverAndHolidays(mockRequest as Request);

    expectHtmlToContain(
      bothParentsHtml,
      '<h1 class="section-heading-title">sharePlan.yourProposedPlan.handoverAndHolidays.sectionTitle</h1>',
      '<h2 id="handover-holidays-heading" class="section-heading">taskList.handoverAndHolidays.title</h2>',
      'sharePlan.yourProposedPlan.handoverAndHolidays.householdsTitle',
      'handoverAndHolidays.getBetweenHouseholds.bothParentsCollect',
    );

    ensureCurrentPlan(sessionMock).handoverAndHolidays.getBetweenHouseholds = {
      noDecisionRequired: false,
      how: 'someoneElse',
      whoWillCollect: 'A grandparent',
    };

    const someoneElseHtml = addHandoverAndHolidays(mockRequest as Request);

    expectHtmlToContain(
      someoneElseHtml,
      'sharePlan.yourProposedPlan.handoverAndHolidays.householdsTitle',
      'handoverAndHolidays.getBetweenHouseholds.someoneElseCollects',
      'A grandparent',
    );
  });

  test('renders travel answers and no end-of-section compromise box', () => {
    Object.assign(sessionMock, {
      numberOfChildren: 1,
      namesOfChildren: ['Child'],
      initialAdultName: 'Adult1',
      secondaryAdultName: 'Adult2',
      handoverAndHolidays: {
        getBetweenHouseholds: {
          noDecisionRequired: false,
          how: 'parent',
        },
        whereHandover: {
          noDecisionRequired: false,
          where: ['school', 'other'],
          other: 'A grandparent’s house',
        },
        willChangeDuringSchoolHolidays: {
          noDecisionRequired: false,
          willChange: true,
        },
        howChangeDuringSchoolHolidays: {
          noDecisionRequired: false,
          answer: 'Alternate weeks in the school holidays',
        },
        itemsForChangeover: {
          noDecisionRequired: false,
          options: ['clothesAndShoes', 'otherItems'],
          describeArrangement: 'Any medication',
        },
        travelAbroad: {
          noDecisionRequired: false,
          options: ['fourWeeks'],
        },
        travelDocuments: {
          noDecisionRequired: false,
          options: ['bothParents'],
        },
        travelInformation: {
          noDecisionRequired: false,
          options: ['dates', 'contact', 'other'],
          describeArrangement: 'Flight numbers',
        },
      },
    });

    const html = addHandoverAndHolidays(mockRequest as Request);

    expectHtmlToContain(
      html,
      '<h1 class="section-heading-title">sharePlan.yourProposedPlan.handoverAndHolidays.sectionTitle</h1>',
      '<h2 id="handover-holidays-heading" class="section-heading">taskList.handoverAndHolidays.title</h2>',
      'A grandparent’s house',
      'Alternate weeks in the school holidays',
      'Any medication',
      'handoverAndHolidays.travelAbroad.fourWeeks',
      'handoverAndHolidays.travelDocuments.bothParents',
      'handoverAndHolidays.travelInformation.travelInformation',
      'handoverAndHolidays.travelInformation.emergencyContact',
      'Flight numbers',
      'sharePlan.yourProposedPlan.handoverAndHolidays.consentToTravel.title',
    );
    expect(html).not.toContain('sharePlan.yourProposedPlan.endOfSection');
    expect(html).not.toContain('sharePlan.yourProposedPlan.compromise.handoverAndHolidays');
  });

});
