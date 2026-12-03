import type { Request, Response, NextFunction } from 'express';
import type { HTTPError } from 'superagent';

import config from './config';
import { AppError } from './errors/appError';
import logger from './logging/logger';

// Some user agents (notably Chrome) probe these URLs automatically.
// They can safely 404 and shouldn't be logged as application errors.
const QUIET_404_PATH_PREFIXES = ['/.well-known/appspecific/'];

function shouldQuiet404(request: Request, status: number): boolean {
  if (status !== 404) return false;
  return QUIET_404_PATH_PREFIXES.some((prefix) => request.originalUrl?.startsWith(prefix));
}

function isApiRequest(request: Request): boolean {
  return request.originalUrl?.startsWith('/api/') || request.path?.startsWith('/api/');
}

export default function createErrorHandler() {
  return (error: HTTPError | AppError | Error, request: Request, response: Response, _next: NextFunction): void => {
    const { production } = config;

    const status =
      error instanceof AppError
        ? error.statusCode
        : 'status' in error && typeof error.status === 'number'
          ? error.status
          : 500;

    if (shouldQuiet404(request, status)) {
      logger.debug(`404 for '${request.originalUrl}' (suppressed)`);
    } else {
      logger.error(`Error handling request for '${request.originalUrl}'`, error);
    }

    if (isApiRequest(request)) {
      const code =
        error instanceof AppError
          ? error.code
          : status === 404
            ? 'NOT_FOUND'
            : status === 401
              ? 'UNAUTHORIZED'
              : status === 403
                ? 'FORBIDDEN'
                : 'INTERNAL_SERVER_ERROR';

      const isOperational =
        error instanceof AppError ||
        (typeof (error as { isOperational?: boolean })?.isOperational === 'boolean' &&
          Boolean((error as { isOperational?: boolean }).isOperational));

      const message = isOperational && error instanceof Error && error.message
        ? error.message
        : 'An unexpected error occurred';

      response.status(status).json({
        error: message,
        code,
      });
      return;
    }

    response.locals.status = production ? undefined : status;
    response.locals.stack = production ? undefined : error.stack;

    response.status(status);

    if (status === 403) {
      return response.render('pages/errors/timeOut', {
        title: request.__('errors.timeOut.unAuthenticatedRoute.title'),
      });
    }

    return status === 404
      ? response.render('pages/errors/notFound', { title: request.__('errors.notFound.title') })
      : response.render('pages/errors/generic', {
        production,
        errorPage: request.originalUrl,
        title: production ? request.__('errors.generic.title') : error.message,
      });
  };
}