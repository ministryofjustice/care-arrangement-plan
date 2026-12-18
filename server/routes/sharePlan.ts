import { Router } from 'express';

import FORM_STEPS from '../constants/formSteps';
import paths from '../constants/paths';
import checkFormProgressFromConfig  from '../middleware/checkFormProgressFromConfig';
import addCompletedStep from '../utils/addCompletedStep';
import {
  whatWillHappen,
  mostlyLive,
  whichDaysDaytimeVisits,
  whichDaysOvernight,
  whichSchedule,
  willDaytimeVisitsHappen,
  willOvernightsHappen,
  getBetweenHouseholds,
  whereHandover,
  willChangeDuringSchoolHolidays,
  howChangeDuringSchoolHolidays,
  itemsForChangeover,
  whatOtherThingsMatter,
  planLastMinuteChanges,
  planLongTermNotice,
  planReview,
} from '../utils/formattedAnswersForPdf';
import { formattedChildrenNames, getCurrentPlan, parentNotMostlyLivedWith } from '../utils/sessionHelpers';

const sharePlanRoutes = (router: Router) => {
  router.get(paths.SHARE_PLAN, checkFormProgressFromConfig(FORM_STEPS.SHARE_PLAN), (request, response) => {
    const currentPlan = getCurrentPlan(request.session);
    const childrenNames = formattedChildrenNames(request);

    addCompletedStep(request, FORM_STEPS.SHARE_PLAN);
    response.render('pages/sharePlan', {
      title: request.__('sharePlan.title', { names: childrenNames }),
      values: {
        ...request.session,
        ...currentPlan,
        childrenNames,
        parentNotMostlyLivedWith: parentNotMostlyLivedWith(currentPlan),
        mostlyLiveAnswer: mostlyLive(request),
        whichScheduleAnswer: whichSchedule(request),
        willOvernightsHappenAnswer: willOvernightsHappen(request),
        whichDaysOvernightAnswer: whichDaysOvernight(request),
        willDaytimeVisitsHappenAnswer: willDaytimeVisitsHappen(request),
        whichDaysDaytimeVisitsAnswer: whichDaysDaytimeVisits(request),
        getBetweenHouseholdsAnswer: getBetweenHouseholds(request),
        whereHandoverAnswer: whereHandover(request),
        willChangeDuringSchoolHolidaysAnswer: willChangeDuringSchoolHolidays(request),
        howChangeDuringSchoolHolidaysAnswer: howChangeDuringSchoolHolidays(request),
        itemsForChangeoverAnswer: itemsForChangeover(request),
        whatWillHappenAnswer: whatWillHappen(request),
        whatOtherThingsMatterAnswer: whatOtherThingsMatter(request),
        planLastMinuteChanges: planLastMinuteChanges(request),
        planLongTermNotice: planLongTermNotice(request),
        planReview: planReview(request),
      },
    });
  });
};

export default sharePlanRoutes;
