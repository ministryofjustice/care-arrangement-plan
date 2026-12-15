import { Request } from 'express';

import {
  planLastMinuteChanges,
  planLongTermNotice,
  planReview,
  rulesAndBehaviour
} from '../utils/formattedAnswersForPdf';

import addAnswer from './addAnswer';
import addHeading from './addHeading';
import Pdf from './pdf';

const addRulesAndBehaviour = (pdf: Pdf, request: Request) => {
  addAnswer(
    pdf,
    request.__('sharePlan.decisionMaking.rulesAndBehaviour.title'),
    request.__('sharePlan.decisionMaking.rulesAndBehaviour.intro'),
    rulesAndBehaviour(request),
    request.__('sharePlan.yourProposedPlan.doNotAgree.decisionMaking.rulesAndBehaviour'),
  );
};

const addPlanLastMinuteChanges = (pdf: Pdf, request: Request) => {
  addAnswer(
    pdf,
    request.__('sharePlan.decisionMaking.planLastMinuteChanges.title'),
    request.__('sharePlan.decisionMaking.planLastMinuteChanges.intro'),
    planLastMinuteChanges(request),
    request.__('sharePlan.yourProposedPlan.doNotAgree.decisionMaking.planLastMinuteChanges'),
  );
};

const addPlanLongTermNotice = (pdf: Pdf, request: Request) => {
  addAnswer(
    pdf,
    request.__('sharePlan.decisionMaking.planLongTermNotice.title'),
    request.__('sharePlan.decisionMaking.planLongTermNotice.intro'),
    planLongTermNotice(request),
    request.__('sharePlan.yourProposedPlan.doNotAgree.decisionMaking.planLongTermNotice'),
  );
};

const addPlanReview = (pdf: Pdf, request: Request) => {
  addAnswer(
    pdf,
    request.__('sharePlan.decisionMaking.planReview.title'),
    request.__('sharePlan.decisionMaking.planReview.intro'),
    planReview(request),
    request.__('sharePlan.yourProposedPlan.doNotAgree.decisionMaking.planReview'),
  );
};

const addDecisionMaking = (pdf: Pdf) => {
  const request = pdf.request;

  if (!rulesAndBehaviour(request) &&
    !planLastMinuteChanges(request) &&
    !planLongTermNotice(request) &&
    !planReview(request)) {
    return;
  }

  addHeading(pdf, request.__('sharePlan.decisionMaking.sectionTitle'), request.__('sharePlan.decisionMaking.title'));
  addRulesAndBehaviour(pdf, request);
  addPlanLastMinuteChanges(pdf, request);
  addPlanLongTermNotice(pdf, request);
  addPlanReview(pdf, request);
};

export default addDecisionMaking;
