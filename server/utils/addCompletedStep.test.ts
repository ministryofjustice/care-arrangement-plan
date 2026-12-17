import { Request } from 'express';

import addCompletedStep from './addCompletedStep';
import { getCurrentPlan } from './sessionHelpers';

const sessionWithSteps = (completedSteps?: string[]) => ({
  currentPlanId: 'plan-1',
  plans: [{
    arrangementId: 'anonymous',
    planId: 'plan-1',
    ...(completedSteps ? { completedSteps } : {}),
  }],
});

describe('addCompletedStep', () => {
    test('initialises completedSteps when missing and adds the step', () => {
        const req = { session: sessionWithSteps() } as unknown as Request;

        addCompletedStep(req, 'step1');

        expect(getCurrentPlan(req.session)?.completedSteps).toEqual(['step1']);
    });

    test('does not add a duplicate step if already present', () => {
        const req = { session: sessionWithSteps(['step1']) } as unknown as Request;

        addCompletedStep(req, 'step1');

        expect(getCurrentPlan(req.session)?.completedSteps).toEqual(['step1']);
    });

    test('adds a new step to existing completedSteps', () => {
        const req = { session: sessionWithSteps(['step1']) } as unknown as Request;

        addCompletedStep(req, 'step2');

        expect(getCurrentPlan(req.session)?.completedSteps).toEqual(['step1', 'step2']);
    });

    test('calling twice with the same new step only adds it once', () => {
        const req = { session: sessionWithSteps() } as unknown as Request;

        addCompletedStep(req, 'stepA');
        addCompletedStep(req, 'stepA');

        expect(getCurrentPlan(req.session)?.completedSteps).toEqual(['stepA']);
    });
});
