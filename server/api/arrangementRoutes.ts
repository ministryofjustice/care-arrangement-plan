import { NextFunction, Request, RequestHandler, Response, Router } from 'express';

import { ValidationError } from '../errors/appError';

import arrangementService from './arrangementService';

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

const arrangementRoutes = (router: Router) => {
  router.post(
    '/api/arrangements',
    asyncHandler(async (request, response) => {
      await arrangementService.createArrangement(request.body);

      response.sendStatus(201);
    }),
  );

  router.get(
    '/api/arrangements/user/:userId',
    asyncHandler(async (request, response) => {
      const userId = getParam(request.params.userId, 'userId');

      const arrangements = await arrangementService.getArrangementsByUserId(userId);

      response.status(200).json(arrangements.Items ?? []);
    }),
  );

  router.get(
    '/api/arrangements/:userId/:arrangementId',
    asyncHandler(async (request, response) => {
      const userId = getParam(request.params.userId, 'userId');
      const arrangementId = getParam(request.params.arrangementId, 'arrangementId');

      const arrangement = await arrangementService.getArrangement(userId, arrangementId);

      response.status(200).json(arrangement);
    }),
  );

  router.put(
    '/api/arrangements',
    asyncHandler(async (request, response) => {
      await arrangementService.updateArrangement(request.body);

      response.sendStatus(204);
    }),
  );
};

export default arrangementRoutes;