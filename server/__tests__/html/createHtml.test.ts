import fs from 'fs';
import path from 'path';

import request from 'supertest';

import { CAPSession } from '../../@types/session';
import paths from '../../constants/paths';
import testAppSetup from '../../test-utils/testAppSetup';
import { sessionMock } from '../../test-utils/testMocks';

jest.mock(
  '../../utils/getAssetPath',
  () => (fileName: string) => path.resolve(__dirname, `../../../assets/${fileName}`),
);

jest.mock('../../config', () => ({
  __esModule: true,
  default: {
    buildNumber: '1_0_0',
    gitRef: 'test',
    gitBranch: 'test',
    includeWelshLanguage: true,
    production: false,
    useHttps: false,
    staticResourceCacheDuration: '1h',
    analytics: { ga4Id: undefined as string | undefined },
    dynamo: {
      region: 'eu-west-2',
      tableName: 'test-table',
    },
    cache: {
      enabled: false,
      host: undefined as string | undefined,
      password: undefined as string | undefined,
      tls_enabled: undefined as boolean | undefined,
    },
    session: { secret: 'test-secret', expiryMinutes: 120 },
    passwords: ['test'],
    useAuth: false,
    feedbackUrl: 'https://test.com',
    contactEmail: 'test@test.com',
    previewEnd: new Date('2025-04-30T23:59:59'),
  },
}));

const app = testAppSetup();

describe('createHtml', () => {
  beforeEach(() => {
    Object.keys(sessionMock).forEach((key: keyof CAPSession) => delete sessionMock[key]);
  });

  test('generates and saves an HTML preview', async () => {
    Object.assign(sessionMock, {
      numberOfChildren: 3,
      namesOfChildren: ['James', 'Rachel', 'Jack'],
      initialAdultName: 'Bob',
      secondaryAdultName: 'Sam',
      livingAndVisiting: {
        mostlyLive: {
          where: 'other',
          describeArrangement: 'livingAndVisitingArrangement',
        },
      },
      handoverAndHolidays: {
        getBetweenHouseholds: { noDecisionRequired: true },
        whereHandover: { noDecisionRequired: true },
        willChangeDuringSchoolHolidays: { noDecisionRequired: true },
        itemsForChangeover: { noDecisionRequired: true },
      },
      childHealth: {
        routineDecisions: { noDecisionRequired: false, options: ['otherParent'] },
        childHealthNeeds: { noDecisionRequired: false, description: 'Inhaler every morning' },
      },
      education: {
        shareInformation: { noDecisionRequired: false, options: ['bothParents'] },
        routineDecisions: { noDecisionRequired: false, options: ['parent'] },
        schoolMeetings: {
          noDecisionRequired: false,
          options: ['anotherArrangement'],
          describeArrangement: 'A grandparent attends parents evening',
        },
      },
      specialDays: {
        whatWillHappen: { noDecisionRequired: false, answer: 'whatWillHappenAnswer' },
      },
      otherThings: {
        whatOtherThingsMatter: { noDecisionRequired: false, answer: 'whatOtherThingsMatterAnswer' },
      },
      decisionMaking: {
        rulesAndBehaviour: { noDecisionRequired: false, answer: 'Bedtime is 8pm on school nights' },
        planLastMinuteChanges: { noDecisionRequired: true },
        planLongTermNotice: { noDecisionRequired: true },
        planReview: { months: 1 },
      },
    });

    const response = await request(app).get(paths.DOWNLOAD_HTML);

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toMatch(/text\/html/);
    expect(response.text).toContain(
      'You can also use the service to start your own plan, visit <a href="https://www.propose-child-arrangements-plan.service.gov.uk">www.propose-child-arrangements-plan.service.gov.uk</a>',
    );
    expect(response.text).toContain('<h1 class="section-heading-title">Section 3</h1>');
    expect(response.text).toContain(
      '<h2 id="handover-holidays-heading" class="section-heading">Handovers and holidays</h2>',
    );
    expect(response.text).toContain('How will the children get between households?');
    expect(response.text).toContain('Bob suggested that this does not need to be decided.');
    expect(response.text).toContain('id="education"');
    expect(response.text).toContain('Section 4');
    expect(response.text).toContain('A grandparent attends parents evening');
    expect(response.text).toContain('id="child-health"');
    expect(response.text).toContain('Section 5');
    expect(response.text).toContain('Inhaler every morning');
    expect(response.text).toContain('How will rules and behaviour be managed?');
    expect(response.text).toContain('Bob suggested:\n&quot;Bedtime is 8pm on school nights&quot;');
    expect(response.text).not.toContain('</hp>');

    const outputPath = path.join(process.cwd(), 'test-assets/fullTestOutput.html');
    fs.writeFileSync(outputPath, response.text);
  });
});
