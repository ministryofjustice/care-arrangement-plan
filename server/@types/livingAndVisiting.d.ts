import { dayValues, whereMostlyLive } from './fields';

export interface WhichDays {
  days?: dayValues[];
  describeArrangement?: string;
  noDecisionRequired?: boolean;
}

export interface MostlyLive {
  where: whereMostlyLive;
  describeArrangement?: string;
}

export interface WhichSchedule {
  noDecisionRequired: boolean;
  answer?: string;
}

export interface OvernightVisits {
  willHappen: boolean;
  whichDays?: WhichDays;
}

export interface DaytimeVisits {
  willHappen: boolean;
  whichDays?: WhichDays;
}

export interface LivingAndVisiting {
  mostlyLive?: MostlyLive;
  whichSchedule?: WhichSchedule;
  overnightVisits?: OvernightVisits;
  daytimeVisits?: DaytimeVisits;
}
