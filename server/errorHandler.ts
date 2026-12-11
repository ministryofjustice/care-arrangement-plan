import type { Request, Response, NextFunction } from 'express';
import type { HTTPError } from 'superagent';

import config from './config';
import { AppError } from './errors/appError';
import logger from './logging/logger';

// Some user agents (notably Chrome) probe these URLs automatically.
// They can safely 404 and shouldn't be logged as application errors.
const QUIET_404_PATH_PREFIXES = ['/.well-known/appspecific/'];

const SAFE_API_ERROR_MESSAGES = {
  BAD_REQUEST: 'Invalid request',
  VALIDATION_ERROR: 'Invalid request parameters',
  UNAUTHORIZED: 'Authentication required',
  FORBIDDEN: 'Access denied',
  NOT_FOUND: 'Resource not found',
  CONFLICT: 'Resource conflict',
  UNPROCESSABLE_ENTITY: 'Unable to process request',
  TOO_MANY_REQUESTS: 'Too many requests',
  INTERNAL_SERVER_ERROR: 'An unexpected error occurred',
} as const;

type SafeErrorCode = keyof typeof SAFE_API_ERROR_MESSAGES;

function shouldQuiet404(request: Request, status: number): boolean {
  if (status !== 404) return false;
  return QUIET_404_PATH_PREFIXES.some((prefix) => request.originalUrl?.startsWith(prefix));
}

function isApiRequest(request: Request): boolean {
  return request.originalUrl?.startsWith('/api/') || request.path?.startsWith('/api/');
}

function getSafeErrorCode(rawCode: unknown, status: number): SafeErrorCode {
  switch (rawCode) {
    case 'BAD_REQUEST':
      return 'BAD_REQUEST';
    case 'VALIDATION_ERROR':
      return 'VALIDATION_ERROR';
    case 'UNAUTHORIZED':
      return 'UNAUTHORIZED';
    case 'FORBIDDEN':
      return 'FORBIDDEN';
    case 'NOT_FOUND':
      return 'NOT_FOUND';
    case 'CONFLICT':
      return 'CONFLICT';
    case 'UNPROCESSABLE_ENTITY':
      return 'UNPROCESSABLE_ENTITY';
    case 'TOO_MANY_REQUESTS':
      return 'TOO_MANY_REQUESTS';
    case 'INTERNAL_SERVER_ERROR':
      return 'INTERNAL_SERVER_ERROR';
    default:
      break;
  }

  switch (status) {
    case 400:
      return 'BAD_REQUEST';
    case 401:
      return 'UNAUTHORIZED';
    case 403:
      return 'FORBIDDEN';
    case 404:
      return 'NOT_FOUND';
    case 409:
      return 'CONFLICT';
    case 422:
      return 'UNPROCESSABLE_ENTITY';
    case 429:
      return 'TOO_MANY_REQUESTS';
    default:
      return 'INTERNAL_SERVER_ERROR';
  }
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
      const isOperational =
        error instanceof AppError ||
        (typeof (error as { isOperational?: boolean })?.isOperational === 'boolean' &&
          Boolean((error as { isOperational?: boolean }).isOperational));

      const rawCode = error instanceof AppError ? error.code : undefined;
      const safeCode: SafeErrorCode = isOperational
        ? getSafeErrorCode(rawCode, status)
        : 'INTERNAL_SERVER_ERROR';

      const safeMessage = SAFE_API_ERROR_MESSAGES[safeCode];

      response.status(status).json({
        error: safeMessage,
        code: safeCode,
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