import { Request, Router } from 'express';

import FORM_STEPS from '../constants/formSteps';
import paths from '../constants/paths';
import devSeedData from '../dev/seedData';
import checkFormProgressFromConfig from '../middleware/checkFormProgressFromConfig';
import addCompletedStep from '../utils/addCompletedStep';

const assignDebugSession = (request: Request) => {
  Object.assign(request.session, devSeedData, { planStartTime: Date.now() });
  request.session.completedSteps = Object.values(FORM_STEPS);
  request.session.pageHistory = [paths.START];
};

const safetyCheckRoutes = (router: Router) => {
  router.get(
    paths.CHILDREN_SAFETY_CHECK,
    checkFormProgressFromConfig(FORM_STEPS.CHILDREN_SAFETY_CHECK),
    (request, response) => {
      assignDebugSession(request);
      return response.redirect(paths.DOWNLOAD_HTML);
    },
  );

  router.get(
    paths.CHILDREN_NOT_SAFE,
    checkFormProgressFromConfig(FORM_STEPS.CHILDREN_NOT_SAFE),
    (request, response) => {
      addCompletedStep(request, FORM_STEPS.CHILDREN_NOT_SAFE);
      response.render('pages/childrenNotSafe', {
        title: request.__('childrenNotSafe.title'),
        backLinkHref: paths.CHILDREN_SAFETY_CHECK,
      });
    },
  );

  router.post(
    paths.CHILDREN_SAFETY_CHECK,
    checkFormProgressFromConfig(FORM_STEPS.CHILDREN_SAFETY_CHECK),
    (request, response) => {
      assignDebugSession(request);
      return response.redirect(paths.DOWNLOAD_HTML);
    },
  );
};

export default safetyCheckRoutes;
