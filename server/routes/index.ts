import { Request, Router } from 'express';

import arrangementRoutes from '../api/arrangementRoutes';
import pdfRoutes from '../api/pdfRoutes';
import planRoutes from '../api/planRoutes';
import config from '../config';
import FORM_STEPS from '../constants/formSteps';
import paths from '../constants/paths';
import devErrorRoutes from '../dev/errorRoutes';
import devSeedRoutes from '../dev/seedRoute';
import addCompletedStep from '../utils/addCompletedStep';

import aboutTheAdultsRoutes from './aboutTheAdults';
import aboutTheChildrenRoutes from './aboutTheChildren';
import accessibilityStatementRoutes from './accessibilityStatement';
import accountRoutes from './account';
import analyticsRoutes from './analytics';
import checkYourAnswersRoutes from './checkYourAnswers';
import childrenSafetyRoutesCheck from './childrenSafetyCheck';
import confirmationRoutes from './confirmation';
import courtOrderCheckRoutes from './courtOrderCheck';
import decisionMakingRoutes from './decisionMaking';
import doWhatsBestRoutes from './doWhatsBest';
import downloadRoutes from './downloads';
import educationRoutes from './education';
import existingCourtOrderRoutes from './existingCourtOrder';
import handoverAndHolidaysRoutes from './handoverAndHolidays';
import healthRoutes from './health';
import livingAndVisitingRoutes from './livingAndVisiting';
import loginAccountRoutes from './loginAccount';
import loginStartRoutes from './loginStart';
import loginYourDetailsRoutes from './loginYourDetails';
import numberOfChildrenRoutes from './numberOfChildren';
import otherThingsRoutes from './otherThings';
import rulesAndBehaviourRoutes from './rulesAndBehaviour';
import safetyCheckRoutes from './safetyCheck';
import sharePlanRoutes from './sharePlan';
import specialDaysRoutes from './specialDays';
import taskListRoutes from './taskList';


function clearSessionData(request: Request): void {
  delete request.session.numberOfChildren;
  delete request.session.namesOfChildren;
  delete request.session.initialAdultName;
  delete request.session.secondaryAdultName;
  delete request.session.livingAndVisiting;
  delete request.session.handoverAndHolidays;
  delete request.session.education;
  delete request.session.childHealth;
  delete request.session.specialDays;
  delete request.session.otherThings;
  delete request.session.decisionMaking;
  delete request.session.pageHistory;
  delete request.session.completedSteps;
  delete request.session.continueWithoutSignIn;
  delete request.session.rulesAndBehaviour;
  request.session.planStartTime = Date.now();
}

const routes = (): Router => {
  const router = Router();

  router.get(paths.START, (request, response) => {
    clearSessionData(request);
    addCompletedStep(request, FORM_STEPS.START);
    response.render('pages/index');
  });

  router.post(paths.START, (request, response) => {
    clearSessionData(request);
    response.redirect(paths.LOGIN_START);
  });

  analyticsRoutes(router);
  loginStartRoutes(router);
  loginAccountRoutes(router);
  loginYourDetailsRoutes(router);
  safetyCheckRoutes(router);
  childrenSafetyRoutesCheck(router);
  doWhatsBestRoutes(router);
  courtOrderCheckRoutes(router);
  existingCourtOrderRoutes(router);
  numberOfChildrenRoutes(router);
  aboutTheChildrenRoutes(router);
  aboutTheAdultsRoutes(router);
  taskListRoutes(router);
  checkYourAnswersRoutes(router);
  sharePlanRoutes(router);
  confirmationRoutes(router);
  livingAndVisitingRoutes(router);
  handoverAndHolidaysRoutes(router);
  healthRoutes(router);
  educationRoutes(router);
  specialDaysRoutes(router);
  otherThingsRoutes(router);
  decisionMakingRoutes(router);
  downloadRoutes(router);
  accessibilityStatementRoutes(router);
  accountRoutes(router);
  planRoutes(router);
  pdfRoutes(router);
  arrangementRoutes(router);
  rulesAndBehaviourRoutes(router);

  if (!config.production) {
    devSeedRoutes(router);
    devErrorRoutes(router);
  }

  return router;
};

export default routes;
