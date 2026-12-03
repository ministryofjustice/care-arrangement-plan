import { NextFunction, Request, RequestHandler, Response, Router } from 'express';

import { ValidationError } from '../errors/appError';

import planService from './planService';

const asyncHandler =
  (fn: (request: Request, response: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (request, response, next) => {
    Promise.resolve(fn(request, response, next)).catch(next);
  };

const getParam = (value: string | string[] | undefined, name: string): string => {
  if (typeof value === 'string' && value.trim()) {
    return value;
  }
  throw new ValidationError(`${name} is required`);
};

const planRoutes = (router: Router) => {
  router.post(
    '/api/plans',
    asyncHandler(async (request, response) => {
      await planService.createPlan(request.body);

      response.sendStatus(201);
    }),
  );

  router.get(
    '/api/plans/arrangement/:arrangementId',
    asyncHandler(async (request, response) => {
      const arrangementId = getParam(request.params.arrangementId, 'arrangementId');

      const plans = await planService.getPlansByArrangement(arrangementId);

      response.status(200).json(plans.Items ?? plans);
    }),
  );

  router.get(
    '/api/plans/:arrangementId/:planId',
    asyncHandler(async (request, response) => {
      const arrangementId = getParam(request.params.arrangementId, 'arrangementId');
      const planId = getParam(request.params.planId, 'planId');

      const plan = await planService.getPlan(arrangementId, planId);

      response.status(200).json(plan);
    }),
  );

  router.put(
    '/api/plans',
    asyncHandler(async (request, response) => {
      await planService.updatePlan(request.body);

      response.sendStatus(204);
    }),
  );
};

export default planRoutes;