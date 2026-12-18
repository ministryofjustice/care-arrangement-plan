import { ChildHealth } from './childHealth';
import { DecisionMaking } from './decisionMaking';
import { Education } from './education';
import { HandoverAndHolidays } from './handoverAndHolidays';
import { LivingAndVisiting } from './livingAndVisiting';

export interface WhatWillHappen {
  noDecisionRequired: boolean;
  answer?: string;
}

export interface SpecialDays {
  whatWillHappen?: WhatWillHappen;
}

export interface WhatOtherThingsMatter {
  noDecisionRequired: boolean;
  answer?: string;
}

export interface OtherThings {
  whatOtherThingsMatter?: WhatOtherThingsMatter;
}

export interface Plan {
  arrangementId: string;
  planId: string;
  status?: string;
  completedSteps?: string[];
  planStartTime?: number;
  createdDate?: string;
  updatedDate?: string;
  ttl?: number;
  numberOfChildren?: number;
  namesOfChildren?: string[];
  initialAdultName?: string;
  secondaryAdultName?: string;
  livingAndVisiting?: LivingAndVisiting;
  handoverAndHolidays?: HandoverAndHolidays;
  education?: Education;
  childHealth?: ChildHealth;
  specialDays?: SpecialDays;
  otherThings?: OtherThings;
  decisionMaking?: DecisionMaking;
}
