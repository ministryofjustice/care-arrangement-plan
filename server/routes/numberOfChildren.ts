import { Router } from 'express';
import { body, matchedData, validationResult } from 'express-validator';

import planService from '../api/planService';
import formFields from '../constants/formFields';
import FORM_STEPS from '../constants/formSteps';
import paths from '../constants/paths';
import checkFormProgressFromConfig  from '../middleware/checkFormProgressFromConfig';
import addCompletedStep from '../utils/addCompletedStep';
import {
  getBackUrl,
  getCurrentPlan,
  ensureCurrentPlan
} from '../utils/sessionHelpers';

const numberOfChildrenRoutes = (router: Router) => {
  router.get(paths.NUMBER_OF_CHILDREN, checkFormProgressFromConfig(FORM_STEPS.NUMBER_OF_CHILDREN), (request, response) => {
    const formValues = {
      [formFields.NUMBER_OF_CHILDREN]: getCurrentPlan(request.session)?.numberOfChildren,
      ...request.flash('formValues')?.[0],
    };

    response.render('pages/numberOfChildren', {
      errors: request.flash('errors'),
      formValues,
      title: request.__('numberOfChildren.title'),
      backLinkHref: getBackUrl(request.session, paths.COURT_ORDER_CHECK),
    });
  });

  router.post(
    paths.NUMBER_OF_CHILDREN,
    checkFormProgressFromConfig(FORM_STEPS.NUMBER_OF_CHILDREN),
    body(formFields.NUMBER_OF_CHILDREN)
      .trim()
      .notEmpty()
      .withMessage((_value, { req }) => req.__('numberOfChildren.emptyError'))
      .bail()
      .isInt()
      .withMessage((_value, { req }) => req.__('numberOfChildren.notANumberError'))
      .bail()
      .isInt({ min: 1 })
      .withMessage((_value, { req }) => req.__('numberOfChildren.tooFewError'))
      .bail()
      .isInt({ max: 6 })
      .withMessage((_value, { req }) => req.__('numberOfChildren.tooManyError')),
    async (request, response) => {
      const formData = matchedData<{
        [formFields.NUMBER_OF_CHILDREN]: string;
      }>(request, { onlyValidData: false });
      const errors = validationResult(request);

      if (!errors.isEmpty()) {
        request.flash('errors', errors.array());
        request.flash('formValues', formData);
        return response.redirect(paths.NUMBER_OF_CHILDREN);
      }

      const numberOfChildren = Number(formData[formFields.NUMBER_OF_CHILDREN]);
      const currentPlan = ensureCurrentPlan(request.session);
      const timestamp = new Date().toISOString();

      if (numberOfChildren !== currentPlan.numberOfChildren) {
        currentPlan.numberOfChildren = numberOfChildren;
        delete currentPlan.namesOfChildren;
      }

      currentPlan.arrangementId = request.session.oneLogin?.sub || currentPlan.arrangementId || 'anonymous';
      currentPlan.status = currentPlan.status || 'draft';
      currentPlan.createdDate = currentPlan.createdDate || timestamp;
      currentPlan.updatedDate = timestamp;

      addCompletedStep(request, FORM_STEPS.NUMBER_OF_CHILDREN);
      await planService.createPlan(currentPlan);
      request.session.currentPlanId = currentPlan.planId;

      return response.redirect(paths.ABOUT_THE_CHILDREN);
    },
  );
};

export default numberOfChildrenRoutes;
