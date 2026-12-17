import { ChildHealth } from './childHealth';
import { DecisionMaking } from './decisionMaking';
import { Education } from './education';
import { HandoverAndHolidays } from './handoverAndHolidays';
import { LivingAndVisiting } from './livingAndVisiting';
import { OtherThings, Plan, SpecialDays } from './plan';
import { RulesAndBehaviour } from './rulesAndBehaviour';

export type CAPSession = {
  completedSteps?: string[];
  planStartTime?: number;
  numberOfChildren: number;
  namesOfChildren: string[];
  initialAdultName: string;
  secondaryAdultName: string;
  livingAndVisiting?: LivingAndVisiting;
  handoverAndHolidays?: HandoverAndHolidays;
  education?: Education;
  childHealth?: ChildHealth;
  specialDays?: SpecialDays;
  otherThings?: OtherThings;
  decisionMaking?: DecisionMaking;
  rulesAndBehaviour?: RulesAndBehaviour;
  plans?: Plan[];
};