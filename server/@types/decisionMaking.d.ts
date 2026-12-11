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
  months?: number;
  years?: number;
}

export interface DecisionMaking {
  planLastMinuteChanges?: PlanLastMinuteChanges;
  planLongTermNotice?: PlanLongTermNotice;
  planReview?: PlanReview;
}
