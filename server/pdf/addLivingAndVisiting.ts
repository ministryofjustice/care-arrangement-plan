import { Request } from 'express';

import {
  mostlyLive,
  whichDaysDaytimeVisits,
  whichDaysOvernight,
  whichSchedule,
  willDaytimeVisitsHappen,
  willOvernightsHappen,
} from '../utils/formattedAnswersForPdf';
import { getCurrentPlan, parentNotMostlyLivedWith } from '../utils/sessionHelpers';

import addAnswer from './addAnswer';
import addHeading from './addHeading';
import Pdf from './pdf';

const addMostlyLive = (pdf: Pdf, request: Request) => {
  addAnswer(
    pdf,
    request.__('sharePlan.yourProposedPlan.livingAndVisiting.mostlyLiveTitle'),
    undefined,
    mostlyLive(request),
    request.__('sharePlan.yourProposedPlan.doNotAgree.livingAndVisiting.mostlyLive'),
  );
};

const addWhichSchedule = (pdf: Pdf, request: Request) => {
  addAnswer(
    pdf,
    request.__('livingAndVisiting.whichSchedule.title'),
    request.__('livingAndVisiting.whichSchedule.exactSplitWarning'),
    whichSchedule(request),
    request.__('sharePlan.yourProposedPlan.doNotAgree.livingAndVisiting.whichSchedule'),
  );
};

const addWillOvernightsHappen = (pdf: Pdf, request: Request) => {
  const adult = parentNotMostlyLivedWith(getCurrentPlan(request.session));

  addAnswer(
    pdf,
    request.__('livingAndVisiting.willOvernightsHappen.title', { adult }),
    undefined,
    willOvernightsHappen(request),
    request.__('sharePlan.yourProposedPlan.doNotAgree.livingAndVisiting.willOvernightsHappen', { adult }),
  );
};

const addWhichDaysOvernight = (pdf: Pdf, request: Request) => {
  const adult = parentNotMostlyLivedWith(getCurrentPlan(request.session));

  addAnswer(
    pdf,
    request.__('livingAndVisiting.whichDaysOvernight.title'),
    undefined,
    whichDaysOvernight(request),
    request.__('sharePlan.yourProposedPlan.doNotAgree.livingAndVisiting.whichDaysOvernight', {
      adult,
    }),
  );
};

const addWillDaytimeVisitsHappen = (pdf: Pdf, request: Request) => {
  const adult = parentNotMostlyLivedWith(getCurrentPlan(request.session));

  addAnswer(
    pdf,
    request.__('livingAndVisiting.willDaytimeVisitsHappen.title', { adult }),
    undefined,
    willDaytimeVisitsHappen(request),
    request.__('sharePlan.yourProposedPlan.doNotAgree.livingAndVisiting.willDaytimeVisitsHappen'),
  );
};

const addWWhichDaysDaytimeVisits = (pdf: Pdf, request: Request) => {
  addAnswer(
    pdf,
    request.__('livingAndVisiting.whichDaysDaytimeVisits.title'),
    undefined,
    whichDaysDaytimeVisits(request),
    request.__('sharePlan.yourProposedPlan.doNotAgree.livingAndVisiting.whichDaysDaytimeVisits'),
  );
};

const addLivingAndVisiting = (pdf: Pdf) => {
  const request = pdf.request;

  if (
    !mostlyLive(request) &&
    !whichSchedule(request) &&
    !willOvernightsHappen(request) &&
    !whichDaysOvernight(request) &&
    !willDaytimeVisitsHappen(request) &&
    !whichDaysDaytimeVisits(request)
  ) {
    return;
  }

  addHeading(
    pdf,
    request.__('sharePlan.yourProposedPlan.livingAndVisiting.sectionTitle'),
    request.__('taskList.livingAndVisiting'),
  );
  addMostlyLive(pdf, request);
  addWhichSchedule(pdf, request);
  addWillOvernightsHappen(pdf, request);
  addWhichDaysOvernight(pdf, request);
  addWillDaytimeVisitsHappen(pdf, request);
  addWWhichDaysDaytimeVisits(pdf, request);
};

export default addLivingAndVisiting;
