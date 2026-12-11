import { Router } from 'express';
import { body, matchedData, validationResult } from 'express-validator';

import formFields from '../constants/formFields';
import FORM_STEPS from '../constants/formSteps';
import paths from '../constants/paths';
import checkFormProgressFromConfig  from '../middleware/checkFormProgressFromConfig';
import addCompletedStep from '../utils/addCompletedStep';
import { getBackUrl, getRedirectUrlAfterFormSubmit } from '../utils/sessionHelpers';
import { Plan } from '../api/planRepository';
import planService from '../api/planService';

const aboutTheAdultsRoutes = (router: Router) => {
  router.get(paths.ABOUT_THE_ADULTS, checkFormProgressFromConfig(FORM_STEPS.ABOUT_THE_ADULTS), async (request, response) => {
    const formValues = {
      [formFields.INITIAL_ADULT_NAME]: request.session.initialAdultName,
      [formFields.SECONDARY_ADULT_NAME]: request.session.secondaryAdultName,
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

      request.session.initialAdultName = formData[formFields.INITIAL_ADULT_NAME];
      request.session.secondaryAdultName = formData[formFields.SECONDARY_ADULT_NAME];

      const plan: Plan = {
        arrangementId: request.session.oneLogin?.sub || 'anonymous',
        planId: `plan-${Date.now()}`,
        numberOfChildren: request.session.numberOfChildren,
        namesOfChildren: request.session.namesOfChildren,
        initialAdultName: formData[formFields.INITIAL_ADULT_NAME],
        secondaryAdultName: formData[formFields.SECONDARY_ADULT_NAME],
      }

      await planService.createPlan(plan);
      
      request.session.plans = [...(request.session.plans || []), plan];

      console.log('Saved adult names to session:', request.session);

      const ppp = await planService.getPlansByArrangement(request.session.oneLogin?.sub || 'anonymous');
      console.log('Retrieved plans for arrangement:', ppp);

      addCompletedStep(request, FORM_STEPS.ABOUT_THE_ADULTS);
      return response.redirect(getRedirectUrlAfterFormSubmit(request.session, paths.TASK_LIST));
    },
  );
};

export default aboutTheAdultsRoutes;
