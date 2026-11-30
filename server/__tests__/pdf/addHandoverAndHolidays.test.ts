import path from 'path';

import request from 'supertest';

import addHandoverAndHolidays from '../../pdf/addHandoverAndHolidays';
import { validateResponseAgainstSnapshot } from '../../test-utils/pdfUtils';
import { sessionMock } from '../../test-utils/testMocks';
import testAppSetup, { TEST_PATH } from '../../test-utils/testPdfAppSetup';

jest.mock(
  '../../utils/getAssetPath',
  () => (fileName: string) => path.resolve(__dirname, `../../../assets/${fileName}`),
);

const app = testAppSetup(addHandoverAndHolidays);

const session = {
  initialAdultName: 'Bob',
  secondaryAdultName: 'Sam',
};

describe('addHandoverAndHolidays', () => {
  test.each([
    [
      'addHandoverAndHolidays-1',
      {
        getBetweenHouseholds: { noDecisionRequired: true },
        whereHandover: { noDecisionRequired: true },
        willChangeDuringSchoolHolidays: { noDecisionRequired: true },
        itemsForChangeover: { noDecisionRequired: true },
      },
    ],
    [
      'addHandoverAndHolidays-2',
      {
        getBetweenHouseholds: { noDecisionRequired: false, how: 'parent' },
        whereHandover: { noDecisionRequired: false, where: ['neutral', 'initialHome', 'school'] },
        willChangeDuringSchoolHolidays: { noDecisionRequired: false, willChange: false },
        itemsForChangeover: { noDecisionRequired: false, answer: 'itemsForChangeover arrangement' },
      },
    ],
    [
      'addHandoverAndHolidays-3',
      {
        getBetweenHouseholds: {
          noDecisionRequired: false,
          how: 'anotherArrangement',
          describeArrangement: 'getBetweenHouseholds arrangement',
        },
        whereHandover: { noDecisionRequired: false, where: ['neutral', 'other'], other: 'Grandma' },
        willChangeDuringSchoolHolidays: { noDecisionRequired: false, willChange: true },
        howChangeDuringSchoolHolidays: { noDecisionRequired: false, answer: 'howChangeDuringSchoolHolidays answer' },
        itemsForChangeover: { noDecisionRequired: false, answer: 'itemsForChangeover arrangement' },
      },
    ],
    [
      'addHandoverAndHolidays-4',
      {
        getBetweenHouseholds: { noDecisionRequired: false, how: 'otherParent' },
        whereHandover: { noDecisionRequired: false, where: ['secondaryHome'] },
        willChangeDuringSchoolHolidays: { noDecisionRequired: false, willChange: true },
        howChangeDuringSchoolHolidays: { noDecisionRequired: true },
        itemsForChangeover: { noDecisionRequired: false, answer: 'itemsForChangeover arrangement' },
      },
    ],
    [
      'addHandoverAndHolidays-no-transport-answer',
      {
        whereHandover: { noDecisionRequired: true },
        willChangeDuringSchoolHolidays: { noDecisionRequired: true },
        itemsForChangeover: { noDecisionRequired: true },
        travelAbroad: { noDecisionRequired: false, options: ['fourWeeks'] },
      },
    ],
    [
      'addHandoverAndHolidays-5',
      {
        getBetweenHouseholds: { noDecisionRequired: true },
        whereHandover: { noDecisionRequired: true },
        willChangeDuringSchoolHolidays: { noDecisionRequired: true },
        itemsForChangeover: { noDecisionRequired: true },
        travelAbroad: { noDecisionRequired: false, options: ['fourWeeks'] },
        travelDocuments: { noDecisionRequired: false, options: ['parentTravelling'] },
        travelInformation: {
          noDecisionRequired: false,
          options: ['dates', 'contact', 'other'],
          describeArrangement: 'Flight numbers',
        },
      },
    ],
  ])('pdf matches for %s', async (pdfName, handoverAndHolidays) => {
    Object.assign(sessionMock, {
      ...session,
      handoverAndHolidays,
    });

    const response = await request(app).get(TEST_PATH);
    validateResponseAgainstSnapshot(response.body, `test-assets/${pdfName}.pdf`);
  });
});
