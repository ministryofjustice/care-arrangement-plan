import { Request, Response, NextFunction, Router } from 'express';

import {
  logException,
  logLinkClick,
  logPageExit,
  logQuickExit,
} from '../services/analyticsService';

/**
 * Prevents analytics requests from saving the session back to Redis.
 * Without this, `resave: true` causes analytics beacons (fired during
 * beforeunload/visibilitychange) to race with form-submission POSTs,
 * potentially overwriting freshly-written completedSteps data in Redis.
 * See PR #194 for prior history of this bug.
 */
function skipSessionSave(req: Request, _res: Response, next: NextFunction) {
  if (req.session) {
    req.session.save = ((cb?: (err?: unknown) => void) => {
      if (cb) cb();
      return req.session;
    }) as typeof req.session.save;
  }
  next();
}

/**
 * Routes for analytics events
 * Handles client-side analytics tracking
 */
const analyticsRoutes = (router: Router) => {
  router.use('/api/analytics', skipSessionSave);

  /**
   * POST endpoint for logging link clicks (both internal and external)
   * Called by client-side JavaScript when a user clicks a link
   */
  router.post('/api/analytics/link-click', (request, response) => {
    const { url, linkText, linkType, currentPage } = request.body;

    if (!url || typeof url !== 'string') {
      return response.status(400).json({ error: 'Invalid request: url is required' });
    }

    logLinkClick(request, url, linkText, linkType, currentPage);
    response.status(204).send();
  });

  /**
   * POST endpoint for logging page exits
   * Called by client-side JavaScript when a user closes tab/window or navigates away
   */
  router.post('/api/analytics/page-exit', (request, response) => {
    const { exitPage, destinationUrl } = request.body;

    if (!exitPage || typeof exitPage !== 'string') {
      return response.status(400).json({ error: 'Invalid request: exitPage is required' });
    }

    logPageExit(request, exitPage, destinationUrl);
    response.status(204).send();
  });

  /**
   * POST endpoint for logging quick exits
   * Called by client-side JavaScript when a user clicks the quick exit button
   */
  router.post('/api/analytics/quick-exit', (request, response) => {
    const { exitPage } = request.body;

    if (!exitPage || typeof exitPage !== 'string') {
      return response.status(400).json({ error: 'Invalid request: exitPage is required' });
    }

    logQuickExit(request, exitPage);
    response.status(204).send();
  });

  /**
   * POST endpoint for logging exceptions
   * Called by client-side code when an exception occurs
   */
  router.post('/api/analytics/exception', (request, response) => {
    const { description, fatal = false, currentPage } = request.body;

    if (!description || typeof description !== 'string') {
      return response.status(400).json({ error: 'Invalid request: description is required' });
    }

    if (typeof fatal !== 'boolean') {
      return response.status(400).json({ error: 'Invalid request: fatal must be a boolean' });
    }

    if (currentPage !== undefined && typeof currentPage !== 'string') {
      return response.status(400).json({ error: 'Invalid request: currentPage must be a string' });
    }

    logException(request, description, fatal, currentPage);
    response.status(204).send();
  });
};

export default analyticsRoutes;