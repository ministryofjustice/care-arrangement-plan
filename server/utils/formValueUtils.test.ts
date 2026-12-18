import { Request } from 'express';
import i18n from 'i18n';

import { dayValues, itemsForChangeoverField, planLastMinuteChangesField } from '../@types/fields';
import { WhichDays } from '../@types/livingAndVisiting';

import {
  convertBooleanValueToRadioButtonValue,
  convertWhichDaysFieldToSessionValue,
  convertWhichDaysSessionValueToField,
  formatItemsForChangeover,
  formatItemsForChangeoverList,
  formatListOfStrings,
  formatPlanChangesOptionsIntoList,
  formatUnorderedList,
  formatWhichDaysSessionValue,
} from './formValueUtils';

const mockRequest = {
  __: i18n.__,
} as Request;

describe('formValueUtils', () => {
  describe('formatUnorderedList', () => {
    test('returns undefined when there is nothing to list', () => {
      expect(formatUnorderedList([])).toBeUndefined();
      expect(formatUnorderedList([undefined, ''])).toBeUndefined();
    });

    test('returns an escaped bullet list', () => {
      expect(formatUnorderedList(['Clothes and shoes', "At Parent's home", 'Meds <daily> & "cream"'])).toBe(
        '<ul class="govuk-list govuk-list--bullet govuk-!-margin-bottom-0"><li>Clothes and shoes</li><li>At Parent&#039;s home</li><li>Meds &lt;daily&gt; &amp; &quot;cream&quot;</li></ul>',
      );
    });
  });

  describe('formatItemsForChangeoverList', () => {
    test('returns undefined when no items are selected', () => {
      expect(formatItemsForChangeoverList(undefined, 'Medication', mockRequest)).toBeUndefined();
      expect(formatItemsForChangeoverList([], 'Medication', mockRequest)).toBeUndefined();
    });

    test('returns selected items and the other description as a bullet list', () => {
      const options: itemsForChangeoverField[] = ['clothesAndShoes', 'schoolItems', 'otherItems'];

      expect(formatItemsForChangeoverList(options, 'Medication <daily> & cream', mockRequest)).toBe(
        '<ul class="govuk-list govuk-list--bullet govuk-!-margin-bottom-0"><li>Clothes and shoes</li><li>School items</li><li>Medication &lt;daily&gt; &amp; cream</li></ul>',
      );
    });

    test('keeps a comma-separated list for the proposed plan', () => {
      const options: itemsForChangeoverField[] = ['clothesAndShoes', 'schoolItems'];

      expect(formatItemsForChangeover(options, undefined, mockRequest)).toBe('Clothes and shoes, School items');
    });
  });

  describe('formatListOfStrings', () => {
    test.each([
      [undefined, ''],
      [[], ''],
      [['James'], 'James'],
      [['James', 'Rachel'], 'James and Rachel'],
      [['James', 'Rachel', 'Jack'], 'James, Rachel and Jack'],
      [['James', 'Rachel', 'Jack', 'Molly'], 'James, Rachel, Jack and Molly'],
    ])('returns the correct name for %s', (names, expectedFormattedNames) => {
      expect(formatListOfStrings(names, mockRequest)).toEqual(expectedFormattedNames);
    });
  });

  describe('convertBooleanValueToRadioButtonValue', () => {
    test.each([
      [true, 'Yes'],
      [false, 'No'],
      [undefined, undefined],
    ])('returns the correct value for %s', (value, expectedResponse) => {
      expect(convertBooleanValueToRadioButtonValue(value)).toEqual(expectedResponse);
    });
  });

  describe('convertWhichDaysFieldToSessionValue', () => {
    test('returns correctly for other', () => {
      const arrangement = 'arrangement';
      expect(convertWhichDaysFieldToSessionValue(['other'], arrangement)).toEqual({ describeArrangement: arrangement });
    });

    test('returns correctly for days', () => {
      expect(convertWhichDaysFieldToSessionValue(['monday', 'friday', 'saturday'], undefined)).toEqual({
        days: ['monday', 'friday', 'saturday'],
      });
    });
  });

  describe('convertWhichDaysSessionValueToField', () => {
    test('returns correctly with describe arrangement', () => {
      const arrangement = 'arrangement';
      expect(convertWhichDaysSessionValueToField({ describeArrangement: arrangement })).toEqual([
        ['other'],
        arrangement,
      ]);
    });

    test('returns correctly for days', () => {
      expect(
        convertWhichDaysSessionValueToField({
          days: ['monday', 'friday', 'saturday'],
        }),
      ).toEqual([['monday', 'friday', 'saturday']]);
    });

    test('returns undefined days when no session value is set', () => {
      expect(convertWhichDaysSessionValueToField(undefined)).toEqual([undefined, undefined]);
    });
  });

  describe('formatWhichDaysSessionValue', () => {
    test.each([
      [undefined, ''],
      [{ noDecisionRequired: true }, ''],
      [{ days: ['monday'] as dayValues[] }, 'a Monday'],
      [{ days: ['monday', 'tuesday'] as dayValues[] }, 'Monday and Tuesday'],
      [{ days: ['monday', 'tuesday', 'wednesday'] as dayValues[] }, 'Monday, Tuesday and Wednesday'],
    ])('returns the correct name for %s', (whichDays: WhichDays, expectedFormattedDays) => {
      expect(formatWhichDaysSessionValue(whichDays, mockRequest)).toEqual(expectedFormattedDays);
    });
  });

  describe('formatPlanChangesOptionsIntoList', () => {
    test.each([
      [['phone'], 'with a phone call'],
      [['phone', 'email'], 'with a phone call and by email'],
      [['phone', 'app', 'text', 'email'], 'with a phone call, using a parenting app, by text message and by email'],
    ])('returns the correct list for %s', (options, expectedList) => {
      const request = {
        __: i18n.__,
        session: {
          currentPlanId: 'plan-1',
          plans: [{
            arrangementId: 'anonymous',
            planId: 'plan-1',
            decisionMaking: {
              planLastMinuteChanges: {
                options: options as planLastMinuteChangesField[],
              },
            },
          }],
        },
      } as unknown as Request;

      expect(formatPlanChangesOptionsIntoList(request)).toEqual(expectedList);
    });
  });
});
