import { Router } from 'express';
import { body, matchedData, validationResult } from 'express-validator';

import { getBetweenHouseholdsField } from '../../@types/fields';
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

const getBetweenHouseholdsRoutes = (router: Router) => {
  router.get(
    paths.HANDOVER_HOLIDAYS_GET_BETWEEN_HOUSEHOLDS,
    checkFormProgressFromConfig(FORM_STEPS.HANDOVER_HOLIDAYS_GET_BETWEEN_HOUSEHOLDS),
    (request, response) => {
      const currentPlan = getCurrentPlan(request.session);
      const formValues = {
        [formFields.GET_BETWEEN_HOUSEHOLDS_DESCRIBE_ARRANGEMENT]:
          currentPlan?.handoverAndHolidays?.getBetweenHouseholds?.describeArrangement,
        [formFields.GET_BETWEEN_HOUSEHOLDS_WHO_WILL_COLLECT]:
          currentPlan?.handoverAndHolidays?.getBetweenHouseholds?.whoWillCollect,
        [formFields.GET_BETWEEN_HOUSEHOLDS]: currentPlan?.handoverAndHolidays?.getBetweenHouseholds?.how,
        ...request.flash('formValues')?.[0],
      };

      const { initialAdultName, secondaryAdultName } = currentPlan ?? {};
      const childrenNames = childrenReference(request);

      response.render('pages/handoverAndHolidays/getBetweenHouseholds', {
        errors: request.flash('errors'),
        title: request.__('handoverAndHolidays.getBetweenHouseholds.title'),
        initialAdultName,
        secondaryAdultName,
        childrenNames,
        formValues,
        backLinkHref: getBackUrl(request.session, paths.TASK_LIST),
      });
    },
  );

  router.post(
    paths.HANDOVER_HOLIDAYS_GET_BETWEEN_HOUSEHOLDS,
    checkFormProgressFromConfig(FORM_STEPS.HANDOVER_HOLIDAYS_GET_BETWEEN_HOUSEHOLDS),
    body(formFields.GET_BETWEEN_HOUSEHOLDS)
      .exists()
      .withMessage((_value, { req }) => req.__('handoverAndHolidays.getBetweenHouseholds.emptyError')),
    body(formFields.GET_BETWEEN_HOUSEHOLDS_DESCRIBE_ARRANGEMENT)
      .if(body(formFields.GET_BETWEEN_HOUSEHOLDS).equals('anotherArrangement'))
      .trim()
      .notEmpty()
      .withMessage((_value, { req }) => req.__('handoverAndHolidays.getBetweenHouseholds.arrangementMissingError')),
    body(formFields.GET_BETWEEN_HOUSEHOLDS_WHO_WILL_COLLECT)
      .if(body(formFields.GET_BETWEEN_HOUSEHOLDS).equals('someoneElse'))
      .trim()
      .notEmpty()
      .withMessage((_value, { req }) => req.__('handoverAndHolidays.getBetweenHouseholds.whoWillCollectEmptyError')),
    (request, response) => {
      const formData = matchedData<{
        [formFields.GET_BETWEEN_HOUSEHOLDS_DESCRIBE_ARRANGEMENT]: string;
        [formFields.GET_BETWEEN_HOUSEHOLDS_WHO_WILL_COLLECT]: string;
        [formFields.GET_BETWEEN_HOUSEHOLDS]: getBetweenHouseholdsField;
      }>(request, { onlyValidData: false });
      const errors = validationResult(request);

      if (!errors.isEmpty()) {
        request.flash('errors', errors.array());
        request.flash('formValues', formData);
        return response.redirect(paths.HANDOVER_HOLIDAYS_GET_BETWEEN_HOUSEHOLDS);
      }

      const {
        [formFields.GET_BETWEEN_HOUSEHOLDS]: howGetBetweenHouseholds,
        [formFields.GET_BETWEEN_HOUSEHOLDS_DESCRIBE_ARRANGEMENT]: describeArrangement,
        [formFields.GET_BETWEEN_HOUSEHOLDS_WHO_WILL_COLLECT]: whoWillCollect,
      } = formData;

      const currentPlan = ensureCurrentPlan(request.session);
      currentPlan.handoverAndHolidays = {
        ...currentPlan.handoverAndHolidays,
        getBetweenHouseholds: {
          noDecisionRequired: false,
          how: howGetBetweenHouseholds,
          describeArrangement: howGetBetweenHouseholds === 'anotherArrangement' ? describeArrangement : undefined,
          whoWillCollect: howGetBetweenHouseholds === 'someoneElse' ? whoWillCollect : undefined,
        },
      };

      addCompletedStep(request, FORM_STEPS.HANDOVER_HOLIDAYS_GET_BETWEEN_HOUSEHOLDS);

      return response.redirect(paths.HANDOVER_HOLIDAYS_WHERE_HANDOVER);
    },
  );

  router.post(
    paths.HANDOVER_HOLIDAYS_GET_BETWEEN_HOUSEHOLDS_NOT_REQUIRED,
    checkFormProgressFromConfig(FORM_STEPS.HANDOVER_HOLIDAYS_GET_BETWEEN_HOUSEHOLDS),
    (request, response) => {
      const currentPlan = ensureCurrentPlan(request.session);
      currentPlan.handoverAndHolidays = {
        ...currentPlan.handoverAndHolidays,
        getBetweenHouseholds: {
          noDecisionRequired: true,
        },
      };

      addCompletedStep(request, FORM_STEPS.HANDOVER_HOLIDAYS_GET_BETWEEN_HOUSEHOLDS);

      return response.redirect(paths.HANDOVER_HOLIDAYS_WHERE_HANDOVER);
    },
  );
};

export default getBetweenHouseholdsRoutes;
