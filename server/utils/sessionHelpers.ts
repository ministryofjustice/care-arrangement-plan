import { Request } from 'express';
import { SessionData } from 'express-session';

import { Plan } from '../@types/plan';

import { formatListOfStrings } from './formValueUtils';
import { validateRedirectUrl } from './redirectValidator';

const PLAN_FIELDS = [
  'numberOfChildren',
  'namesOfChildren',
  'initialAdultName',
  'secondaryAdultName',
  'livingAndVisiting',
  'handoverAndHolidays',
  'education',
  'childHealth',
  'specialDays',
  'otherThings',
  'decisionMaking',
  'completedSteps',
  'planStartTime',
] as const;

const sessionFrom = (value: object): Partial<SessionData> => {
  const record = value as Partial<SessionData> & Partial<Plan>;
  if (record.plans || record.currentPlanId) {
    return record;
  }

  const hasPlanData = PLAN_FIELDS.some((field) => record[field] !== undefined);
  if (!hasPlanData) {
    return record;
  }

  const plan: Plan = {
    arrangementId: 'anonymous',
    planId: 'plan-1',
    ...record,
  };
  return { currentPlanId: plan.planId, plans: [plan] };
};

export const getCurrentPlan = (session?: object): Plan | undefined => {
  if (!session) return undefined;
  const normalized = sessionFrom(session);
  return normalized.plans?.find((plan) => plan.planId === normalized.currentPlanId);
};

export const clearCurrentPlan = (session: Partial<SessionData>): void => {
  const currentPlan = session.plans?.find((plan) => plan.planId === session.currentPlanId);
  if (currentPlan && !currentPlan.createdDate) {
    session.plans = session.plans?.filter((plan) => plan.planId !== currentPlan.planId);
  }
  delete session.currentPlanId;
  delete session.pageHistory;
  delete session.continueWithoutSignIn;
};

export const ensureCurrentPlan = (session: Partial<SessionData>): Plan => {
  const existing = session.plans?.find((plan) => plan.planId === session.currentPlanId);
  if (existing) {
    return existing;
  }

  const record = session as Partial<SessionData> & Partial<Plan>;
  const plan: Plan = {
    arrangementId: session.oneLogin?.sub || 'anonymous',
    planId: `plan-${Date.now()}`,
    status: 'draft',
  };

  PLAN_FIELDS.forEach((field) => {
    if (record[field] !== undefined) {
      plan[field] = record[field] as never;
      delete record[field];
    }
  });

  session.currentPlanId = plan.planId;
  session.plans = [...(session.plans ?? []), plan];
  return plan;
};

export const formattedChildrenNames = (request: Request) =>
  formatListOfStrings(getCurrentPlan(request.session)?.namesOfChildren ?? [], request);

export const childrenReference = (request: Request) => {
  const names = getCurrentPlan(request.session)?.namesOfChildren;
  if (names && names.length > 1) {
    return request.__('checkYourAnswers.change.children');
  }
  return formattedChildrenNames(request);
};

const asPlan = (plan?: object): Partial<Plan> | undefined => plan as Partial<Plan> | undefined;

export const parentMostlyLivedWith = (plan?: object) => {
  const currentPlan = asPlan(plan);
  return currentPlan?.livingAndVisiting?.mostlyLive?.where === 'withInitial'
    ? currentPlan.initialAdultName
    : currentPlan?.secondaryAdultName;
};

export const parentNotMostlyLivedWith = (plan?: object) => {
  const currentPlan = asPlan(plan);
  return currentPlan?.livingAndVisiting?.mostlyLive?.where === 'withInitial'
    ? currentPlan.initialAdultName
    : currentPlan?.secondaryAdultName;
};

export const mostlyLiveComplete = (plan?: object) => {
  const currentPlan = asPlan(plan);
  if (!currentPlan?.livingAndVisiting?.mostlyLive) return false;

  const { mostlyLive, overnightVisits, daytimeVisits, whichSchedule } = currentPlan.livingAndVisiting;

  if (mostlyLive.where === 'other') {
    return true;
  }
  if (mostlyLive.where === 'split') {
    return !!whichSchedule;
  }

  const overnightComplete =
    overnightVisits?.willHappen !== undefined && (!overnightVisits.willHappen || !!overnightVisits.whichDays);
  const daytimeVisitsComplete =
    daytimeVisits?.willHappen !== undefined && (!daytimeVisits.willHappen || !!daytimeVisits.whichDays);
  return overnightComplete && daytimeVisitsComplete;
};

export const getBetweenHouseholdsComplete = (plan?: object) =>
  !!asPlan(plan)?.handoverAndHolidays?.getBetweenHouseholds;

export const whereHandoverComplete = (plan?: object) => !!asPlan(plan)?.handoverAndHolidays?.whereHandover;

export const willChangeDuringSchoolHolidaysComplete = (plan?: object) => {
  const handoverAndHolidays = asPlan(plan)?.handoverAndHolidays;
  if (!handoverAndHolidays?.willChangeDuringSchoolHolidays) return false;

  return !(
    handoverAndHolidays.willChangeDuringSchoolHolidays.willChange && !handoverAndHolidays.howChangeDuringSchoolHolidays
  );
};

export const itemsForChangeoverComplete = (plan?: object) => !!asPlan(plan)?.handoverAndHolidays?.itemsForChangeover;

export const travelAbroadComplete = (plan?: object) => {
  const travelAbroad = asPlan(plan)?.handoverAndHolidays?.travelAbroad;
  return !!travelAbroad?.noDecisionRequired || !!travelAbroad?.options?.length;
};

export const travelDocumentsComplete = (plan?: object) => {
  const travelDocuments = asPlan(plan)?.handoverAndHolidays?.travelDocuments;
  return !!travelDocuments?.noDecisionRequired || !!travelDocuments?.options?.length;
};

export const travelInformationComplete = (plan?: object) => {
  const travelInformation = asPlan(plan)?.handoverAndHolidays?.travelInformation;
  return !!travelInformation?.noDecisionRequired || !!travelInformation?.options?.length;
};

export const whatWillHappenComplete = (plan?: object) => !!asPlan(plan)?.specialDays?.whatWillHappen;

export const whatOtherThingsMatterComplete = (plan?: object) => !!asPlan(plan)?.otherThings?.whatOtherThingsMatter;

export const planLastMinuteChangesComplete = (plan?: object) => !!asPlan(plan)?.decisionMaking?.planLastMinuteChanges;

export const planLongTermNoticeComplete = (plan?: object) => !!asPlan(plan)?.decisionMaking?.planLongTermNotice;

export const educationShareInformationComplete = (plan?: object) => {
  const shareInformation = asPlan(plan)?.education?.shareInformation;
  return !!shareInformation?.noDecisionRequired || !!shareInformation?.options?.length;
};

export const educationRoutineDecisionsComplete = (plan?: object) => {
  const routineDecisions = asPlan(plan)?.education?.routineDecisions;
  return !!routineDecisions?.noDecisionRequired || !!routineDecisions?.options?.length;
};

export const educationSchoolMeetingsComplete = (plan?: object) => {
  const schoolMeetings = asPlan(plan)?.education?.schoolMeetings;
  return !!schoolMeetings?.noDecisionRequired || !!schoolMeetings?.options?.length;
};

export const childHealthComplete = (plan?: object) => {
  const routineDecisions = asPlan(plan)?.childHealth?.routineDecisions;
  return !!routineDecisions?.noDecisionRequired || !!routineDecisions?.options?.length;
};

export const childHealthNeedsComplete = (plan?: object) => {
  const needs = asPlan(plan)?.childHealth?.childHealthNeeds;
  return !!needs?.noDecisionRequired || !!needs?.description || !!needs?.description?.trim().length;
};

export const planReviewComplete = (plan?: object) => !!asPlan(plan)?.decisionMaking?.planReview;

export const getBackUrl = (session: Partial<SessionData>, defaultUrl: string) => {
  if (!session.previousPage) {
    return defaultUrl;
  }
  return validateRedirectUrl(session.previousPage, defaultUrl);
};

export const getRedirectUrlAfterFormSubmit = (session: Partial<SessionData>, defaultUrl: string) => {
  const previousPage = session.previousPage;
  if (previousPage === '/check-your-answers') {
    return validateRedirectUrl(previousPage, defaultUrl);
  }
  return defaultUrl;
};

export const rulesAndBehaviourComplete = (plan?: object) => !!asPlan(plan)?.decisionMaking?.rulesAndBehaviour;
