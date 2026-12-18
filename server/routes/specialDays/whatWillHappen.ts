import { Router } from 'express';
import { body, matchedData, validationResult } from 'express-validator';

import formFields from '../../constants/formFields';
import FORM_STEPS from '../../constants/formSteps';
import paths from '../../constants/paths';
import checkFormProgressFromConfig from '../../middleware/checkFormProgressFromConfig';
import addCompletedStep from '../../utils/addCompletedStep';
import {
  ensureCurrentPlan,
  getBackUrl,
  getCurrentPlan,
  getRedirectUrlAfterFormSubmit,
} from '../../utils/sessionHelpers';

type SessionWithActiveChild = Express.Request['session'] & {
  activeChild?: string;
  activeChildName?: string;
};

const whatWillHappenRoutes = (router: Router) => {
  router.get(
    paths.SPECIAL_DAYS_WHAT_WILL_HAPPEN,
    checkFormProgressFromConfig(FORM_STEPS.SPECIAL_DAYS_WHAT_WILL_HAPPEN),
    (request, response) => {
      const currentPlan = getCurrentPlan(request.session);
      const whatWillHappen = currentPlan?.specialDays?.whatWillHappen;

      const session = request.session as SessionWithActiveChild;
      const activeChild = session.activeChild;
      const childrenNames = currentPlan?.namesOfChildren;
      const childName =
        activeChild === 'both'
          ? request.__('theChildren')
          : session.activeChildName ||
            (childrenNames?.length ? childrenNames.join(` ${request.__('and')} `) : request.__('theChildren'));

      const formValues = {
        [formFields.SPECIAL_DAYS]: whatWillHappen?.noDecisionRequired ? '' : whatWillHappen?.answer ?? '',
        ...request.flash('formValues')?.[0],
      };

      response.render('pages/specialDays/whatWillHappen', {
        errors: request.flash('errors'),
        formValues,
        childName,
        title: request.__('specialDays.whatWillHappen.title', { childName }),
        backLinkHref: getBackUrl(request.session, paths.TASK_LIST),
        saveAndComeBackLaterHref: paths.SHARE_PLAN,
      });
    },
  );

  router.post(
    paths.SPECIAL_DAYS_WHAT_WILL_HAPPEN,
    checkFormProgressFromConfig(FORM_STEPS.SPECIAL_DAYS_WHAT_WILL_HAPPEN),
    body(formFields.SPECIAL_DAYS)
      .trim()
      .notEmpty()
      .withMessage((_value, { req }) => req.__('specialDays.whatWillHappen.error')),
    (request, response) => {
      const formData = matchedData<{
        [formFields.SPECIAL_DAYS]: string;
      }>(request, { onlyValidData: false });

      const errors = validationResult(request);

      if (!errors.isEmpty()) {
        request.flash('errors', errors.array());
        request.flash('formValues', formData);
        return response.redirect(paths.SPECIAL_DAYS_WHAT_WILL_HAPPEN);
      }

      const currentPlan = ensureCurrentPlan(request.session);
      currentPlan.specialDays = {
        ...currentPlan.specialDays,
        whatWillHappen: {
          noDecisionRequired: false,
          answer: formData[formFields.SPECIAL_DAYS],
        },
      };

      addCompletedStep(request, FORM_STEPS.SPECIAL_DAYS_WHAT_WILL_HAPPEN);

      return response.redirect(getRedirectUrlAfterFormSubmit(request.session, paths.TASK_LIST));
    },
  );

  router.post(
    paths.SPECIAL_DAYS_WHAT_WILL_HAPPEN_NOT_REQUIRED,
    checkFormProgressFromConfig(FORM_STEPS.SPECIAL_DAYS_WHAT_WILL_HAPPEN),
    (request, response) => {
      const currentPlan = ensureCurrentPlan(request.session);
      currentPlan.specialDays = {
        ...currentPlan.specialDays,
        whatWillHappen: {
          noDecisionRequired: true,
        },
      };

      addCompletedStep(request, FORM_STEPS.SPECIAL_DAYS_WHAT_WILL_HAPPEN);

      return response.redirect(getRedirectUrlAfterFormSubmit(request.session, paths.TASK_LIST));
    },
  );
};

export default whatWillHappenRoutes;