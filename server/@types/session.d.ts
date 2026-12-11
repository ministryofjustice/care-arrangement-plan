import {
  dayValues,
  getBetweenHouseholdsField,
  childHealthRoutineDecisionsField,
  planLastMinuteChangesField,
  itemsForChangeoverField,
  whereHandoverField,
  whereMostlyLive,
  travelAbroadField,
} from './fields';

export type WhichDays = {
  days?: dayValues[];
  describeArrangement?: string;
  noDecisionRequired?: boolean;
};

export type CAPSession = {
  completedSteps?: string[];
  planStartTime?: number;
  numberOfChildren: number;
  namesOfChildren: string[];
  initialAdultName: string;
  secondaryAdultName: string;
  livingAndVisiting?: {
    mostlyLive?: {
      where: whereMostlyLive;
      describeArrangement?: string;
    };
    whichSchedule?: {
      noDecisionRequired: boolean;
      answer?: string;
    };
    overnightVisits?: {
      willHappen: boolean;
      whichDays?: WhichDays;
    };
    daytimeVisits?: {
      willHappen: boolean;
      whichDays?: WhichDays;
    };
  };
  handoverAndHolidays?: {
    getBetweenHouseholds?: {
      noDecisionRequired: boolean;
      how?: getBetweenHouseholdsField;
      whoWillCollect?: string;
      describeArrangement?: string;
    };
    whereHandover?: {
      noDecisionRequired: boolean;
      where?: whereHandoverField[];
      other?: string;
    };
    willChangeDuringSchoolHolidays?: {
      noDecisionRequired: boolean;
      willChange?: boolean;
    };
    howChangeDuringSchoolHolidays?: {
      noDecisionRequired: boolean;
      answer?: string;
    };
    itemsForChangeover?: {
      noDecisionRequired: boolean;
      options?: itemsForChangeoverField[];
      describeArrangement?: string;
      answer?: string;
    };
    travelAbroad?: {
      noDecisionRequired: boolean;
      options?: travelAbroadField[];
      describeArrangement?: string;
    };
    travelDocuments?: {
      noDecisionRequired: boolean;
      options?: travelDocumentsField[];
      describeArrangement?: string;
    };
    travelInformation?: {
      noDecisionRequired: boolean;
      options?: travelInformationField[];
      describeArrangement?: string;
    };
  };
  education?: {
    shareInformation?: {
      noDecisionRequired?: boolean;
      options?: educationShareInformationField[];
      describeArrangement?: string;
      answer?: string;
    };
    routineDecisions?: {
      noDecisionRequired?: boolean;
      options?: educationRoutineDecisionsField[];
      describeArrangement?: string;
      answer?: string;
    };
    schoolMeetings?: {
      noDecisionRequired?: boolean;
      options?: educationSchoolMeetingsField[];
      describeArrangement?: string;
      answer?: string;
    };
  };
  childHealth?: {
    routineDecisions?: {
      noDecisionRequired?: boolean;
      options?: childHealthRoutineDecisionsField[];
      describeArrangement?: string;
      answer?: string;
    };
    childHealthNeeds?: {
      noDecisionRequired?: boolean;
      description?: string;
    };
  };
  specialDays?: {
    whatWillHappen?: {
      noDecisionRequired: boolean;
      answer?: string;
    };
  };
  otherThings?: {
    whatOtherThingsMatter?: {
      noDecisionRequired: boolean;
      answer?: string;
    };
  };
  decisionMaking?: {
    planLastMinuteChanges?: {
      options?: planLastMinuteChangesField[];
      anotherArrangementDescription?: string;
      noDecisionRequired: boolean;
    };
    planLongTermNotice?: {
      weeks?: number;
      otherAnswer?: string;
      noDecisionRequired: boolean;
    };
    planReview?: {
      months?: number;
      years?: number;
    }; 
  };
  rulesAndBehaviour?: {
    noDecisionRequired?: boolean;
    answer?: string;
  };
  plans?: any[];
};
