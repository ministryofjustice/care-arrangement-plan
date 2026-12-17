import { Router } from 'express';

import FORM_STEPS from '../constants/formSteps';
import paths from '../constants/paths';
import checkFormProgressFromConfig from '../middleware/checkFormProgressFromConfig';
import addCompletedStep from '../utils/addCompletedStep';
import {
  travelInformation,
  childHealthNeeds,
  childHealthRoutineDecisions,
  educationRoutineDecisions,
  educationSchoolMeetings,
  educationShareInformation,
  getBetweenHouseholds,
  howChangeDuringSchoolHolidays,
  itemsForChangeover,
  mostlyLive,
  planLastMinuteChanges,
  planLongTermNotice,
  planReview,
  rulesAndBehaviour,
  travelAbroad,
  travelDocuments,
  whatOtherThingsMatter,
  whatWillHappen,
  whereHandover,
  whichDaysDaytimeVisits,
  whichDaysOvernight,
  whichSchedule,
  willChangeDuringSchoolHolidays,
  willDaytimeVisitsHappen,
  willOvernightsHappen,
} from '../utils/formattedAnswersForCheckAnswers';
import { formatListOfStrings } from '../utils/formValueUtils';
import {
  childrenReference,
  formattedChildrenNames,
  getBackUrl,
  parentNotMostlyLivedWith,
  getCurrentPlan
} from '../utils/sessionHelpers';

const checkYourAnswersRoutes = (router: Router) => {
  router.get(
    paths.CHECK_YOUR_ANSWERS,
    checkFormProgressFromConfig(FORM_STEPS.CHECK_YOUR_ANSWERS),
    (request, response) => {
      const currentPlan = getCurrentPlan(request.session);
      const { initialAdultName, secondaryAdultName, numberOfChildren } = currentPlan ?? {};

      addCompletedStep(request, FORM_STEPS.CHECK_YOUR_ANSWERS);
      response.render('pages/checkYourAnswers', {
        title: request.__('checkYourAnswers.title', { names: formattedChildrenNames(request) }),
        backLinkHref: getBackUrl(request.session, paths.TASK_LIST),
        values: {
          numberOfChildren,
          childrenNames: formattedChildrenNames(request),
          children: childrenReference(request),
          adultNames: formatListOfStrings([initialAdultName, secondaryAdultName], request),
          parentNotMostlyLivedWith: parentNotMostlyLivedWith(currentPlan),
          mostlyLive: mostlyLive(request),
          whichSchedule: whichSchedule(request),
          willOvernightsHappen: willOvernightsHappen(request),
          whichDaysOvernight: whichDaysOvernight(request),
          willDaytimeVisitsHappen: willDaytimeVisitsHappen(request),
          whichDaysDaytimeVisits: whichDaysDaytimeVisits(request),
          getBetweenHouseholds: getBetweenHouseholds(request),
          whereHandover: whereHandover(request),
          willChangeDuringSchoolHolidays: willChangeDuringSchoolHolidays(request),
          howChangeDuringSchoolHolidays: howChangeDuringSchoolHolidays(request),
          itemsForChangeover: itemsForChangeover(request),
          travelAbroad: travelAbroad(request),
          travelDocuments: travelDocuments(request),
          travelInformation: travelInformation(request),
          whatWillHappen: whatWillHappen(request),
          whatOtherThingsMatter: whatOtherThingsMatter(request),
          rulesAndBehaviour: rulesAndBehaviour(request),
          planLastMinuteChanges: planLastMinuteChanges(request),
          planLongTermNotice: planLongTermNotice(request),
          planReview: planReview(request),
          educationShareInformation: educationShareInformation(request),
          educationRoutineDecisions: educationRoutineDecisions(request),
          educationSchoolMeetings: educationSchoolMeetings(request),
          childHealthRoutineDecisions: childHealthRoutineDecisions(request),
          childHealthNeeds: childHealthNeeds(request),
        },
      });
    },
  );
};

export default checkYourAnswersRoutes;