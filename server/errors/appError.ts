export class AppError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly isOperational: boolean;

  constructor(
    message: string,
    options: {
      statusCode?: number;
      code?: string;
      isOperational?: boolean;
      cause?: unknown;
    } = {},
  ) {
    super(message, options.cause !== undefined ? { cause: options.cause } : undefined);
    this.name = new.target.name;
    this.statusCode = options.statusCode ?? 500;
    this.code = options.code ?? 'INTERNAL_ERROR';
    this.isOperational = options.isOperational ?? true;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, cause?: unknown) {
    super(message, { statusCode: 400, code: 'VALIDATION_ERROR', isOperational: true, cause });
  }
}

export class NotFoundError extends AppError {
  constructor(message: string, cause?: unknown) {
    super(message, { statusCode: 404, code: 'NOT_FOUND', isOperational: true, cause });
  }
}

export class UpstreamServiceError extends AppError {
  constructor(message: string, cause?: unknown) {
    super(message, {
      statusCode: 502,
      code: 'UPSTREAM_SERVICE_ERROR',
      isOperational: true,
      cause,
    });
  }
}
