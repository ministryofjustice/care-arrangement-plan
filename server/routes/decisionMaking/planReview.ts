import { Router } from 'express';
import { body, matchedData, validationResult } from 'express-validator';

import formFields from '../../constants/formFields';
import FORM_STEPS from '../../constants/formSteps';
import paths from '../../constants/paths';
import checkFormProgressFromConfig from '../../middleware/checkFormProgressFromConfig';
import addCompletedStep from '../../utils/addCompletedStep';
import {
  getBackUrl,
  getRedirectUrlAfterFormSubmit,
  getCurrentPlan,
  ensureCurrentPlan,
} from '../../utils/sessionHelpers';

const planReviewRoutes = (router: Router) => {
  router.get(
    paths.DECISION_MAKING_PLAN_REVIEW,
    checkFormProgressFromConfig(FORM_STEPS.DECISION_MAKING_PLAN_REVIEW),
    (request, response) => {
      const planReview = getCurrentPlan(request.session)?.decisionMaking?.planReview;

      const formValues = {
        [formFields.PLAN_REVIEW_OPTION]: planReview?.option,
        [formFields.PLAN_REVIEW_DETAILS]: planReview?.details,
        ...request.flash('formValues')?.[0],
      };

      response.render('pages/decisionMaking/planReview', {
        errors: request.flash('errors'),
        formValues,
        title: request.__('decisionMaking.planReview.title'),
        backLinkHref: getBackUrl(request.session, paths.DECISION_MAKING_PLAN_LONG_TERM_NOTICE),
      });
    },
  );

  router.post(
    paths.DECISION_MAKING_PLAN_REVIEW,
    checkFormProgressFromConfig(FORM_STEPS.DECISION_MAKING_PLAN_REVIEW),
    body(formFields.PLAN_REVIEW_OPTION)
      .notEmpty()
      .withMessage((_value, { req }) => req.__('decisionMaking.planReview.optionEmptyError')),
    body(formFields.PLAN_REVIEW_DETAILS)
      .if(body(formFields.PLAN_REVIEW_OPTION).equals('another'))
      .trim()
      .notEmpty()
      .withMessage((_value, { req }) => req.__('decisionMaking.planReview.detailsEmptyError')),
    (request, response) => {
      const formData = matchedData<{
        [formFields.PLAN_REVIEW_OPTION]: string;
        [formFields.PLAN_REVIEW_DETAILS]: string;
      }>(request, { onlyValidData: false });

      const errors = validationResult(request);

      if (!errors.isEmpty()) {
        request.flash('errors', errors.array());
        request.flash('formValues', formData);
        return response.redirect(paths.DECISION_MAKING_PLAN_REVIEW);
      }

      const {
        [formFields.PLAN_REVIEW_OPTION]: option,
        [formFields.PLAN_REVIEW_DETAILS]: details,
      } = formData;

      const currentPlan = ensureCurrentPlan(request.session);
      currentPlan.decisionMaking = {
        ...currentPlan.decisionMaking,
        planReview: {
          option,
          details: option === 'another' ? details : undefined,
        },
      };

      addCompletedStep(request, FORM_STEPS.DECISION_MAKING_PLAN_REVIEW);
      return response.redirect(getRedirectUrlAfterFormSubmit(request.session, paths.TASK_LIST));
    },
  );
};

export default planReviewRoutes;