export interface RulesAndBehaviour {
  noDecisionRequired?: boolean;
  answer?: string;
}
export interface PlanLastMinuteChanges {
  options?: planLastMinuteChangesField[];
  anotherArrangementDescription?: string;
  noDecisionRequired: boolean;
}

export interface PlanLongTermNotice {
  weeks?: number;
  otherAnswer?: string;
  noDecisionRequired: boolean;
}

export interface PlanReview {
  option?: string;
  details?: string;
  months?: number;
  years?: number;
}

export interface DecisionMaking {
  rulesAndBehaviour?: RulesAndBehaviour;
  planLastMinuteChanges?: PlanLastMinuteChanges;
  planLongTermNotice?: PlanLongTermNotice;
  planReview?: PlanReview;
}
