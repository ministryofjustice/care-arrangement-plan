import { Plan } from '../@types/plan';
import { NotFoundError, ValidationError } from '../errors/appError';

import PlanRepository from './planRepository';

const planRepository = new PlanRepository();

const DEFAULT_TTL_SECONDS = 60 * 60 * 24 * 30;

const validatePlanPayload = (plan: Plan) => {
  if (!plan || typeof plan !== 'object') {
    throw new ValidationError('plan is required');
  }
  if (!plan.arrangementId?.trim() || !plan.planId?.trim()) {
    throw new ValidationError('arrangementId and planId are required');
  }
};

const normalizePlanForSave = (plan: Plan, isCreate: boolean): Plan => {
  const nowIso = new Date().toISOString();
  const nowEpochSeconds = Math.floor(Date.now() / 1000);

  return {
    ...plan,
    status: plan.status?.trim() ? plan.status : 'draft',
    createdDate: isCreate
      ? plan.createdDate?.trim() || nowIso
      : plan.createdDate?.trim() || nowIso,
    updatedDate: plan.updatedDate?.trim() || nowIso,
    ttl:
      typeof plan.ttl === 'number' && !Number.isNaN(plan.ttl)
        ? plan.ttl
        : nowEpochSeconds + DEFAULT_TTL_SECONDS,
  };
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
  const normalizedPlan = normalizePlanForSave(plan, true);

  return planRepository.createPlan(normalizedPlan);
};

const updatePlan = async (plan: Plan) => {
  validatePlanPayload(plan);
  const normalizedPlan = normalizePlanForSave(plan, false);

  return planRepository.updatePlan(normalizedPlan);
};

export default {
  getPlan,
  getPlansByArrangement,
  createPlan,
  updatePlan,
};