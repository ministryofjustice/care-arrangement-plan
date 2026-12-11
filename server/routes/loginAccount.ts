import { Router } from 'express';

import planService from '../api/planService';
import FORM_STEPS from '../constants/formSteps';
import paths from '../constants/paths';
import checkFormProgressFromConfig from '../middleware/checkFormProgressFromConfig';

const loginAccountRoutes = (router: Router) => {
  router.get(paths.LOGIN_ACCOUNT, checkFormProgressFromConfig(FORM_STEPS.LOGIN_ACCOUNT), async (request, response) => {

    const plans = await planService.getPlansByArrangement(request.session.oneLogin?.sub || 'anonymous');

    response.render('pages/loginAccount', {
      errors: request.flash('errors'),
      title: request.__('loginAccount.title'),
      plans,
    });
  });
};

export default loginAccountRoutes;
