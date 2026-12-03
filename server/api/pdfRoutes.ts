import { NextFunction, Request, RequestHandler, Response, Router } from 'express';

import { ValidationError } from '../errors/appError';

import pdfService from './pdfService';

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

const pdfRoutes = (router: Router) => {
  router.post(
    '/api/pdfs',
    asyncHandler(async (request, response) => {
      await pdfService.createPdf(request.body);

      response.sendStatus(201);
    }),
  );

  router.get(
    '/api/pdfs/plan/:planId',
    asyncHandler(async (request, response) => {
      const planId = getParam(request.params.planId, 'planId');

      const pdfs = await pdfService.getPdfsByPlanId(planId);

      response.status(200).json(pdfs.Items ?? []);
    }),
  );

  router.get(
    '/api/pdfs/:userId/:pdfId',
    asyncHandler(async (request, response) => {
      const userId = getParam(request.params.userId, 'userId');
      const pdfId = getParam(request.params.pdfId, 'pdfId');

      const pdf = await pdfService.getPdf(userId, pdfId);

      response.status(200).json(pdf);
    }),
  );

  router.put(
    '/api/pdfs',
    asyncHandler(async (request, response) => {
      await pdfService.updatePdf(request.body);

      response.sendStatus(204);
    }),
  );
};

export default pdfRoutes;