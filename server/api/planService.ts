import { Plan } from '../@types/plan';
import { AppError, NotFoundError, ValidationError } from '../errors/appError';

import PlanRepository from './planRepository';

const planRepository = new PlanRepository();

const validatePlanPayload = (plan: Plan) => {
  if (!plan || typeof plan !== 'object') {
    throw new ValidationError('plan is required');
  }
  if (!plan.arrangementId?.trim() || !plan.planId?.trim()) {
    throw new ValidationError('arrangementId and planId are required');
  }
  if (!plan.status?.trim() || !plan.createdDate?.trim() || !plan.updatedDate?.trim()) {
    throw new ValidationError('status, createdDate, and updatedDate are required');
  }
  if (typeof plan.ttl !== 'number' || Number.isNaN(plan.ttl)) {
    throw new ValidationError('ttl is required');
  }
};

const getPlan = async (arrangementId: string, planId: string) => {
  if (!arrangementId?.trim() || !planId?.trim()) {
    throw new ValidationError('arrangementId and planId are required');
  }

  const result = await planRepository.getPlan(arrangementId, planId);

  if (!result?.Item) {
    throw new NotFoundError(`Plan ${planId} not found`);
  }

  return result.Item;
};

const getPlansByArrangement = async (arrangementId: string) => {
  if (!arrangementId?.trim()) {
    throw new ValidationError('arrangementId is required');
  }

  return planRepository.getPlansByArrangement(arrangementId);
};

const createPlan = async (plan: Plan) => {
  validatePlanPayload(plan);

  return planRepository.createPlan(plan);
};

const updatePlan = async (plan: Plan) => {
  validatePlanPayload(plan);

  return planRepository.updatePlan(plan);
};

export default {
  getPlan,
  getPlansByArrangement,
  createPlan,
  updatePlan,
};