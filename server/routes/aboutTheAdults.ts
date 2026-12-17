import { Router } from 'express';
import { body, matchedData, validationResult } from 'express-validator';

import planService from '../api/planService';
import formFields from '../constants/formFields';
import FORM_STEPS from '../constants/formSteps';
import paths from '../constants/paths';
import checkFormProgressFromConfig from '../middleware/checkFormProgressFromConfig';
import addCompletedStep from '../utils/addCompletedStep';
import {
  getBackUrl,
  getRedirectUrlAfterFormSubmit,
  getCurrentPlan,
  ensureCurrentPlan
} from '../utils/sessionHelpers';

const aboutTheAdultsRoutes = (router: Router) => {
  router.get(paths.ABOUT_THE_ADULTS, checkFormProgressFromConfig(FORM_STEPS.ABOUT_THE_ADULTS), async (request, response) => {
    const currentPlan = getCurrentPlan(request.session);
    const formValues = {
      [formFields.INITIAL_ADULT_NAME]: currentPlan?.initialAdultName,
      [formFields.SECONDARY_ADULT_NAME]: currentPlan?.secondaryAdultName,
      ...request.flash('formValues')?.[0],
    };

    response.render('pages/aboutTheAdults', {
      errors: request.flash('errors'),
      formValues,
      title: request.__('aboutTheAdults.title'),
      backLinkHref: getBackUrl(request.session, paths.ABOUT_THE_CHILDREN),
    });
  });

  router.post(
    paths.ABOUT_THE_ADULTS,
    checkFormProgressFromConfig(FORM_STEPS.ABOUT_THE_ADULTS),
    body(formFields.INITIAL_ADULT_NAME)
      .trim()
      .notEmpty()
      .withMessage((_value, { req }) => req.__('aboutTheAdults.initialError'))
      .bail(),
    body(formFields.SECONDARY_ADULT_NAME)
      .trim()
      .notEmpty()
      .withMessage((_value, { req }) => req.__('aboutTheAdults.secondaryError'))
      .bail(),
    body(formFields.SECONDARY_ADULT_NAME)
      .custom((value: string, { req }) => {
        const initialAdultName = typeof req.body[formFields.INITIAL_ADULT_NAME] === 'string'
          ? req.body[formFields.INITIAL_ADULT_NAME].trim()
          : '';
        const secondaryAdultName = typeof value === 'string' ? value.trim() : '';

        if (!initialAdultName || !secondaryAdultName) {
          return true;
        }

        return secondaryAdultName !== initialAdultName;
      })
      .withMessage((_value, { req }) => req.__('aboutTheAdults.sameNameError')),
    async (request, response) => {
      const formData = matchedData<{
        [formFields.INITIAL_ADULT_NAME]: string;
        [formFields.SECONDARY_ADULT_NAME]: string;
      }>(request, { onlyValidData: false });
      const errors = validationResult(request);

      if (!errors.isEmpty()) {
        request.flash('errors', errors.array());
        request.flash('formValues', formData);
        return response.redirect(paths.ABOUT_THE_ADULTS);
      }

      const plan = ensureCurrentPlan(request.session);
      const timestamp = new Date().toISOString();
      plan.arrangementId = request.session.oneLogin?.sub || plan.arrangementId || 'anonymous';
      plan.initialAdultName = formData[formFields.INITIAL_ADULT_NAME];
      plan.secondaryAdultName = formData[formFields.SECONDARY_ADULT_NAME];
      plan.status = plan.status || 'draft';
      plan.createdDate = plan.createdDate || timestamp;
      plan.updatedDate = timestamp;

      await planService.createPlan(plan);
      request.session.currentPlanId = plan.planId;

      // await planService.getPlansByArrangement(request.session.oneLogin?.sub || 'anonymous');

      addCompletedStep(request, FORM_STEPS.ABOUT_THE_ADULTS);
      return response.redirect(getRedirectUrlAfterFormSubmit(request.session, paths.TASK_LIST));
    },
  );
};

export default aboutTheAdultsRoutes;