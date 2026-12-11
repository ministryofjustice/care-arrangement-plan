import { NotFoundError, UpstreamServiceError, ValidationError } from '../errors/appError';

import PlanRepository from './planRepository';
import planService from './planService';

jest.mock('./planRepository', () => {
  const instance = {
    getPlan: jest.fn(),
    getPlansByArrangement: jest.fn(),
    createPlan: jest.fn(),
    updatePlan: jest.fn(),
  };

  return {
    __esModule: true,
    default: jest.fn(() => instance),
  };
});

describe('planService', () => {
  const mockRepositoryInstance = jest.mocked(PlanRepository).mock.results[0]?.value as {
    getPlan: jest.Mock;
    getPlansByArrangement: jest.Mock;
    createPlan: jest.Mock;
    updatePlan: jest.Mock;
  };

  const validPlan = {
    arrangementId: 'arr-1',
    planId: 'plan-1',
    status: 'draft',
    createdDate: '2026-01-01T00:00:00.000Z',
    updatedDate: '2026-01-01T00:00:00.000Z',
    ttl: 1800000000,
  };

  beforeEach(() => {
    mockRepositoryInstance.getPlan.mockReset();
    mockRepositoryInstance.getPlansByArrangement.mockReset();
    mockRepositoryInstance.createPlan.mockReset();
    mockRepositoryInstance.updatePlan.mockReset();
  });

  describe('getPlan', () => {
    it('should be defined', () => {
      expect(planService.getPlan).toBeDefined();
    });

    it('throws ValidationError when arrangementId or planId is missing', async () => {
      await expect(planService.getPlan('', 'plan-1')).rejects.toThrow(ValidationError);
      await expect(planService.getPlan('arr-1', '')).rejects.toThrow(ValidationError);
    });

    it('throws NotFoundError when plan is not found', async () => {
      mockRepositoryInstance.getPlan.mockResolvedValueOnce({});

      await expect(planService.getPlan('arr-1', 'plan-1')).rejects.toThrow(NotFoundError);
      expect(mockRepositoryInstance.getPlan).toHaveBeenCalledWith('arr-1', 'plan-1');
    });

    it('rethrows UpstreamServiceError from repository unchanged', async () => {
      const upstreamError = new UpstreamServiceError('DynamoDB unavailable');
      mockRepositoryInstance.getPlan.mockRejectedValueOnce(upstreamError);

      await expect(planService.getPlan('arr-1', 'plan-1')).rejects.toBe(upstreamError);
    });

    it('returns the plan item when found', async () => {
      const record = { id: 'plan-1' };
      mockRepositoryInstance.getPlan.mockResolvedValueOnce({ Item: record });

      await expect(planService.getPlan('arr-1', 'plan-1')).resolves.toEqual(record);
      expect(mockRepositoryInstance.getPlan).toHaveBeenCalledWith('arr-1', 'plan-1');
    });
  });

  describe('getPlansByArrangement', () => {
    it('should be defined', () => {
      expect(planService.getPlansByArrangement).toBeDefined();
    });

    it('throws ValidationError when arrangementId is missing', async () => {
      await expect(planService.getPlansByArrangement('')).rejects.toThrow(ValidationError);
    });

    it('delegates to planRepository.getPlansByArrangement', async () => {
      const records = [{ id: 'plan-1' }];
      mockRepositoryInstance.getPlansByArrangement.mockResolvedValueOnce(records);

      await expect(planService.getPlansByArrangement('arr-1')).resolves.toEqual(records);
      expect(mockRepositoryInstance.getPlansByArrangement).toHaveBeenCalledWith('arr-1');
    });
  });

  describe('createPlan', () => {
    it('should be defined', () => {
      expect(planService.createPlan).toBeDefined();
    });

    it('throws ValidationError when plan is missing', async () => {
      await expect(planService.createPlan(undefined as never)).rejects.toThrow(ValidationError);
    });

    it('delegates to planRepository.createPlan', async () => {
      const plan = { ...validPlan } as never;
      mockRepositoryInstance.createPlan.mockResolvedValueOnce(plan);

      await expect(planService.createPlan(plan)).resolves.toEqual(plan);
      expect(mockRepositoryInstance.createPlan).toHaveBeenCalledWith(plan);
    });
  });

  describe('updatePlan', () => {
    it('should be defined', () => {
      expect(planService.updatePlan).toBeDefined();
    });

    it('throws ValidationError when plan is missing', async () => {
      await expect(planService.updatePlan(undefined as never)).rejects.toThrow(ValidationError);
    });

    it('delegates to planRepository.updatePlan', async () => {
      const plan = { ...validPlan } as never;
      mockRepositoryInstance.updatePlan.mockResolvedValueOnce(plan);

      await expect(planService.updatePlan(plan)).resolves.toEqual(plan);
      expect(mockRepositoryInstance.updatePlan).toHaveBeenCalledWith(plan);
    });
  });
});