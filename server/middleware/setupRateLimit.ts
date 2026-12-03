import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import type { Request, Response } from 'express-serve-static-core';

import config from '../config';
import createRedisStore from '../utils/redisStoreFactory';

// v8 attaches ipKeyGenerator to the default export. A custom key that reads
// req.ip must call it, or startup fails with ERR_ERL_KEY_GEN_IPV6.
const { ipKeyGenerator } = rateLimit as typeof rateLimit & {
  ipKeyGenerator: (ip: string, ipv6Subnet?: number | false) => string;
};

const clientKey = (req: Request) => (req.ip ? ipKeyGenerator(req.ip) : 'unknown');

const setupRateLimit = () => {
  const router = Router();

  // A full local run uses several browsers against one server and exceeds the test ceiling.
  if (process.env.NODE_ENV === 'test') {
    return router;
  }

  const rateLimitHandler = (request: Request, response: Response) => {
    const { production } = config;
    response.status(429).render('pages/errors/rateLimit', {
      production: config.production,
      title: production ? request.__('errors.rateLimit.title') : 'Too many requests',
    });
  };

  const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 250,
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    validate: { trustProxy: true },
    keyGenerator: clientKey,
    store: createRedisStore('general:'),
    skip: (req: Request) => {
      return '/health' === req.path || req.path.startsWith('/assets');
    },
    handler: rateLimitHandler,
  });

  // download/PDF generation endpoints (resource-intensive)
  const downloadLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    validate: { trustProxy: true },
    keyGenerator: clientKey,
    store: createRedisStore('download:'),
    handler: rateLimitHandler,
    skipSuccessfulRequests: false, // Count all requests, even successful ones
  });

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    validate: { trustProxy: true },
    keyGenerator: clientKey,
    store: createRedisStore('auth:'),
    handler: rateLimitHandler,
    skipSuccessfulRequests: true, // Only count failed requests
  });

  // Apply specific limiters first (more specific routes)
  router.use('/download-pdf', downloadLimiter);
  router.use('/download-html', downloadLimiter);
  router.use('/print-pdf', downloadLimiter);
  router.use('/download-paper-form', downloadLimiter);
  router.use('/password', authLimiter);
  router.use('/sign-in', authLimiter);
  router.use('/oidc/authorization-code/callback', authLimiter);
  router.use('/sign-out', authLimiter);

  // Apply general limiter to all other routes
  router.use(generalLimiter);

  return router;
};

export default setupRateLimit;
