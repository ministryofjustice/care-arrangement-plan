import { Router } from 'express';

import FORM_STEPS from '../constants/formSteps';
import paths from '../constants/paths';

import devSeedData from './seedData';

const devSeedRoutes = (router: Router) => {
  router.get('/dev/seed', (request, response) => {
    Object.assign(request.session, devSeedData);
    request.session.currentPlanId = devSeedData.plans?.[0]?.planId;
    request.session.plans[0].planStartTime = Date.now();
    request.session.plans[0].completedSteps = Object.values(FORM_STEPS);
    request.session.pageHistory = [paths.START];

    const redirect = request.query.redirect as string;
    const allowedPaths = Object.values(paths) as string[];
    const matchIndex = allowedPaths.indexOf(redirect);
    const target = matchIndex !== -1 ? allowedPaths[matchIndex] : paths.TASK_LIST;

    response.redirect(target);
  });
};

export default devSeedRoutes;
