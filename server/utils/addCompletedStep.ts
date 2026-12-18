import { Request } from 'express';

import { ensureCurrentPlan } from './sessionHelpers';

/**
 * Adds a step key to the current plan's completedSteps array only if it doesn't already exist.
 * @param req The Express Request object.
 * @param stepKey The key of the step that was just completed (e.g., 'step2').
 */
function addCompletedStep(req: Request, stepKey: string): void {
  const plan = ensureCurrentPlan(req.session);
  if (!plan.completedSteps) {
    plan.completedSteps = [];
  }

  if (!plan.completedSteps.includes(stepKey)) {
    plan.completedSteps.push(stepKey);
  }
}

export default addCompletedStep;