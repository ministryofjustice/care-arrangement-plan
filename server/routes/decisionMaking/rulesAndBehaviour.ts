import { Router } from 'express';
import { body, matchedData, validationResult } from 'express-validator';

import formFields from '../../constants/formFields';
import FORM_STEPS from '../../constants/formSteps';
import paths from '../../constants/paths';
import checkFormProgressFromConfig from '../../middleware/checkFormProgressFromConfig';
import addCompletedStep from '../../utils/addCompletedStep';
import {
  childrenReference,
  getBackUrl,
  getCurrentPlan,
  ensureCurrentPlan
} from '../../utils/sessionHelpers';

const rulesAndBehaviourRoutes = (router: Router) => {
  router.get(paths.DECISION_MAKING_RULES_AND_BEHAVIOUR, checkFormProgressFromConfig(FORM_STEPS.DECISION_MAKING_RULES_AND_BEHAVIOUR), (request, response) => {
    const errors = request.flash('errors');
    const childName = childrenReference(request);
    const formValues = {
      [formFields.RULES_AND_BEHAVIOUR]: getCurrentPlan(request.session)?.decisionMaking?.rulesAndBehaviour?.answer,
      ...request.flash('formValues')?.[0],
    };

    response.render('pages/decisionMaking/rulesAndBehaviour', {
      title: request.__('decisionMaking.rulesAndBehaviour.title', { childName }),
      backLinkHref: getBackUrl(request.session, paths.TASK_LIST),
      errors,
      formValues,
    });
  });

  router.post(
    paths.DECISION_MAKING_RULES_AND_BEHAVIOUR,
    checkFormProgressFromConfig(FORM_STEPS.DECISION_MAKING_RULES_AND_BEHAVIOUR),
    (request, response, next) => {
      if (request.body.skip !== 'true') {
        return next();
      }

      const currentPlan = ensureCurrentPlan(request.session);
      currentPlan.decisionMaking = {
        ...currentPlan.decisionMaking,
        rulesAndBehaviour: {
          noDecisionRequired: true,
          answer: undefined,
        },
      };

      addCompletedStep(request, FORM_STEPS.DECISION_MAKING_RULES_AND_BEHAVIOUR);

      return response.redirect(paths.DECISION_MAKING_PLAN_LAST_MINUTE_CHANGES);
    },
    body(formFields.RULES_AND_BEHAVIOUR)
      .trim()
      .notEmpty()
      .withMessage((_value, { req }) => req.__('decisionMaking.rulesAndBehaviour.emptyError')),
    (request, response) => {
      const formData = matchedData<{
        [formFields.RULES_AND_BEHAVIOUR]: string;
      }>(request, { onlyValidData: false });

      const errors = validationResult(request);

      if (!errors.isEmpty()) {
        request.flash('errors', errors.array());
        request.flash('formValues', formData);
        return response.redirect(paths.DECISION_MAKING_RULES_AND_BEHAVIOUR);
      }

      const { [formFields.RULES_AND_BEHAVIOUR]: answer } = formData;

      const currentPlan = ensureCurrentPlan(request.session);
      currentPlan.decisionMaking = {
        ...currentPlan.decisionMaking,
        rulesAndBehaviour: {
          noDecisionRequired: false,
          answer,
        },
      };

      addCompletedStep(request, FORM_STEPS.DECISION_MAKING_RULES_AND_BEHAVIOUR);

      return response.redirect(paths.DECISION_MAKING_PLAN_LAST_MINUTE_CHANGES);
    },
  );
};

export default rulesAndBehaviourRoutes;