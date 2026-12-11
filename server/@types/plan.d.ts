import { ChildHealth } from './childHealth';
import { Education } from './education';
import { planLastMinuteChangesField } from './fields';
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

export interface RulesAndBehaviour {
  noDecisionRequired?: boolean;
  answer?: string;
}

export interface Plan {
  arrangementId: string;
  planId: string;
  status?: string;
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
  rulesAndBehaviour?: RulesAndBehaviour;
}
