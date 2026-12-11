import { Plan } from '../@types/plan';
import { AppError, NotFoundError, ValidationError } from '../errors/appError';

import PlanRepository from './planRepository';

const planRepository = new PlanRepository();

const getPlan = async (arrangementId: string, planId: string) => {
  if (!arrangementId?.trim() || !planId?.trim()) {
    throw new ValidationError('arrangementId and planId are required');
  }

  try {
    const result = await planRepository.getPlan(arrangementId, planId);

    if (!result?.Item) {
      throw new NotFoundError(`Plan ${planId} not found`);
    }

    return result.Item;
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }

    throw err;
  }
};

const getPlansByArrangement = async (arrangementId: string) => {
  if (!arrangementId?.trim()) {
    throw new ValidationError('arrangementId is required');
  }

  return planRepository.getPlansByArrangement(arrangementId);
};

const createPlan = async (plan: Plan) => {
  if (!plan) {
    throw new ValidationError('plan is required');
  }

  return planRepository.createPlan(plan);
};

const updatePlan = async (plan: Plan) => {
  if (!plan) {
    throw new ValidationError('plan is required');
  }

  return planRepository.updatePlan(plan);
};

export default {
  getPlan,
  getPlansByArrangement,
  createPlan,
  updatePlan,
};