import { Router } from 'express';

import FORM_STEPS from '../constants/formSteps';
import paths from '../constants/paths';
import checkFormProgressFromConfig from '../middleware/checkFormProgressFromConfig';
import planService from '../api/planService';

const loginAccountRoutes = (router: Router) => {
  router.get(paths.LOGIN_ACCOUNT, checkFormProgressFromConfig(FORM_STEPS.LOGIN_ACCOUNT), async (request, response) => {

    const plans = await planService.getPlansByArrangement(request.session.oneLogin?.sub || 'anonymous');

    console.log('Retrieved plans for arrangementtttt:', plans);

    response.render('pages/loginAccount', {
      errors: request.flash('errors'),
      title: request.__('loginAccount.title'),
      plans,
    });
  });
};

export default loginAccountRoutes;
