import { childHealthRoutineDecisionsField } from './fields';

export interface ChildHealthRoutineDecisions {
  noDecisionRequired?: boolean;
  options?: childHealthRoutineDecisionsField[];
  describeArrangement?: string;
  answer?: string;
}

export interface ChildHealthNeeds {
  noDecisionRequired?: boolean;
  description?: string;
}

export interface ChildHealth {
  routineDecisions?: ChildHealthRoutineDecisions;
  childHealthNeeds?: ChildHealthNeeds;
}
