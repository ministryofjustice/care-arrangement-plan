import {
  getBetweenHouseholdsField,
  itemsForChangeoverField,
  travelAbroadField,
  travelDocumentsField,
  travelInformationField,
  whereHandoverField
} from './fields';

export interface GetBetweenHouseholds {
  noDecisionRequired: boolean;
  how?: getBetweenHouseholdsField;
  whoWillCollect?: string;
  describeArrangement?: string;
}

export interface WhereHandover {
  noDecisionRequired: boolean;
  where?: whereHandoverField[];
  other?: string;
}

export interface WillChangeDuringSchoolHolidays {
  noDecisionRequired: boolean;
  willChange?: boolean;
}

export interface HowChangeDuringSchoolHolidays {
  noDecisionRequired: boolean;
  answer?: string;
}

export interface ItemsForChangeover {
  noDecisionRequired: boolean;
  options?: itemsForChangeoverField[];
  describeArrangement?: string;
  answer?: string;
}

export interface TravelAbroad {
  noDecisionRequired: boolean;
  options?: travelAbroadField[];
  describeArrangement?: string;
}

export interface TravelDocuments {
  noDecisionRequired: boolean;
  options?: travelDocumentsField[];
  describeArrangement?: string;
}

export interface TravelInformation {
  noDecisionRequired: boolean;
  options?: travelInformationField[];
  describeArrangement?: string;
}

export interface HandoverAndHolidays {
  getBetweenHouseholds?: GetBetweenHouseholds;
  whereHandover?: WhereHandover;
  willChangeDuringSchoolHolidays?: WillChangeDuringSchoolHolidays;
  howChangeDuringSchoolHolidays?: HowChangeDuringSchoolHolidays;
  itemsForChangeover?: ItemsForChangeover;
  travelAbroad?: TravelAbroad;
  travelDocuments?: TravelDocuments;
  travelInformation?: TravelInformation;
}
