import { Router } from 'express';

import FORM_STEPS from '../constants/formSteps';
import paths from '../constants/paths';
import checkFormProgressFromConfig from '../middleware/checkFormProgressFromConfig';
import addCompletedStep from '../utils/addCompletedStep';
import {
  childHealthComplete,
  childHealthNeedsComplete,
  educationRoutineDecisionsComplete,
  educationSchoolMeetingsComplete,
  educationShareInformationComplete,
  childrenReference,
  formattedChildrenNames,
  getBetweenHouseholdsComplete,
  itemsForChangeoverComplete,
  mostlyLiveComplete,
  rulesAndBehaviourComplete,
  travelAbroadComplete,
  travelDocumentsComplete,
  travelInformationComplete,
  planLastMinuteChangesComplete,
  planLongTermNoticeComplete,
  planReviewComplete,
  whatOtherThingsMatterComplete,
  whatWillHappenComplete,
  whereHandoverComplete,
  willChangeDuringSchoolHolidaysComplete,
  getCurrentPlan
} from '../utils/sessionHelpers';

const taskListRoutes = (router: Router) => {
  router.get(paths.TASK_LIST, checkFormProgressFromConfig(FORM_STEPS.TASK_LIST), (request, response) => {
    const currentPlan = getCurrentPlan(request.session);
    const { numberOfChildren, namesOfChildren } = currentPlan ?? {};

    const isMostlyLiveComplete = mostlyLiveComplete(currentPlan);
    const isGetBetweenHouseholdsComplete = getBetweenHouseholdsComplete(currentPlan);
    const isWhereHandoverComplete = whereHandoverComplete(currentPlan);
    const isWillChangeDuringSchoolHolidaysComplete = willChangeDuringSchoolHolidaysComplete(currentPlan);
    const isItemsForChangeoverComplete = itemsForChangeoverComplete(currentPlan);
    const isTravelAbroadComplete = travelAbroadComplete(currentPlan);
    const isTravelDocumentsComplete = travelDocumentsComplete(currentPlan);
    const isTravelInformationComplete = travelInformationComplete(currentPlan);
    const isWhatWillHappenComplete = whatWillHappenComplete(currentPlan);
    const isWhatOtherThingsMatterComplete = whatOtherThingsMatterComplete(currentPlan);
    const isRulesAndBehaviourComplete = rulesAndBehaviourComplete(currentPlan);
    const isPlanLastMinuteChangesComplete = planLastMinuteChangesComplete(currentPlan);
    const isPlanLongTermNoticeComplete = planLongTermNoticeComplete(currentPlan);
    const isPlanReviewComplete = planReviewComplete(currentPlan);
    const isChildHealthComplete = childHealthComplete(currentPlan);
    const isChildHealthNeedsComplete = childHealthNeedsComplete(currentPlan);
    const isEducationShareInformationComplete = educationShareInformationComplete(currentPlan);
    const isEducationRoutineDecisionsComplete = educationRoutineDecisionsComplete(currentPlan);
    const isEducationSchoolMeetingsComplete = educationSchoolMeetingsComplete(currentPlan);

    addCompletedStep(request, FORM_STEPS.TASK_LIST);

    const allTasksComplete =
      isWhatWillHappenComplete &&
      isMostlyLiveComplete &&
      isGetBetweenHouseholdsComplete &&
      isWhereHandoverComplete &&
      isWillChangeDuringSchoolHolidaysComplete &&
      isItemsForChangeoverComplete &&
      isWhatOtherThingsMatterComplete &&
      isRulesAndBehaviourComplete &&
      isPlanLastMinuteChangesComplete &&
      isPlanLongTermNoticeComplete &&
      isPlanReviewComplete &&
      isChildHealthComplete &&
      isChildHealthNeedsComplete &&
      isEducationShareInformationComplete &&
      isEducationRoutineDecisionsComplete &&
      isEducationSchoolMeetingsComplete;

    const childName = childrenReference(request);

    response.render('pages/taskList', {
      title: request.__('taskList.title', { names: formattedChildrenNames(request) }),
      childName,
      numberOfChildren,
      namesOfChildren,
      showContinue: allTasksComplete,
      mostlyLiveComplete: isMostlyLiveComplete,
      getBetweenHouseholdsComplete: isGetBetweenHouseholdsComplete,
      whereHandoverComplete: isWhereHandoverComplete,
      willChangeDuringSchoolHolidaysComplete: isWillChangeDuringSchoolHolidaysComplete,
      itemsForChangeoverComplete: isItemsForChangeoverComplete,
      travelAbroadComplete: isTravelAbroadComplete,
      travelDocumentsComplete: isTravelDocumentsComplete,
      travelInformationComplete: isTravelInformationComplete,
      whatWillHappenComplete: isWhatWillHappenComplete,
      whatOtherThingsMatterComplete: isWhatOtherThingsMatterComplete,
      rulesAndBehaviourComplete: isRulesAndBehaviourComplete,
      planLastMinuteChangesComplete: isPlanLastMinuteChangesComplete,
      planLongTermNoticeComplete: isPlanLongTermNoticeComplete,
      planReviewComplete: isPlanReviewComplete,
      childHealthComplete: isChildHealthComplete,
      childHealthNeedsComplete: isChildHealthNeedsComplete,
      educationShareInformationComplete: isEducationShareInformationComplete,
      educationRoutineDecisionsComplete: isEducationRoutineDecisionsComplete,
      educationSchoolMeetingsComplete: isEducationSchoolMeetingsComplete,
    });
  });
};

export default taskListRoutes;