import { Router } from 'express';
import { ValidationError } from 'express-validator';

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

const aboutTheChildrenRoutes = (router: Router) => {
  router.get(paths.ABOUT_THE_CHILDREN, checkFormProgressFromConfig(FORM_STEPS.ABOUT_THE_CHILDREN),(request, response) => {
    const { numberOfChildren, namesOfChildren } = getCurrentPlan(request.session) ?? {};

    if (numberOfChildren == null) {
      return response.redirect(paths.NUMBER_OF_CHILDREN);
    }

    const formValues = {
      ...Object.fromEntries(
        Array.from({ length: numberOfChildren }, (_, i) => [formFields.CHILD_NAME + i, namesOfChildren?.[i]]),
      ),
      ...request.flash('formValues')?.[0],
    };

    return response.render('pages/aboutTheChildren', {
      errors: request.flash('errors'),
      formValues,
      title:
        numberOfChildren === 1
          ? request.__('aboutTheChildren.singleTitle')
          : request.__('aboutTheChildren.multipleTitle'),
      backLinkHref: getBackUrl(request.session, paths.NUMBER_OF_CHILDREN),
      numberOfChildren,
    });
  });

  router.post(paths.ABOUT_THE_CHILDREN, checkFormProgressFromConfig(FORM_STEPS.ABOUT_THE_CHILDREN), (request, response) => {
    const currentPlan = ensureCurrentPlan(request.session);
    const { numberOfChildren } = currentPlan ?? {};

    const errors: ValidationError[] = [];
    const values: Record<string, string> = {};

    for (let i = 0; i < numberOfChildren; i++) {
      const fieldName = formFields.CHILD_NAME + i;
      const value: string | null = typeof request.body[fieldName] === 'string' ? request.body[fieldName].trim() : null;
      if (!value) {
        errors.push({
          location: 'body',
          msg: request.__('aboutTheChildren.' + fieldName + 'Error'),
          path: fieldName,
          type: 'field',
        });
      } else {
        values[fieldName] = value;
      }
    }

    if (errors.length > 0) {
      request.flash('errors', errors);
      request.flash('formValues', values);
      return response.redirect(paths.ABOUT_THE_CHILDREN);
    }

    currentPlan.namesOfChildren = Object.values(values);

    addCompletedStep(request, FORM_STEPS.ABOUT_THE_CHILDREN);
    return response.redirect(paths.ABOUT_THE_ADULTS);
  });
};

export default aboutTheChildrenRoutes;
