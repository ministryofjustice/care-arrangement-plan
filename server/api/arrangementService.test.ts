import { NotFoundError, UpstreamServiceError, ValidationError } from '../errors/appError';

import ArrangementRepository from './arrangementRepository';
import arrangementService from './arrangementService';

jest.mock('./arrangementRepository', () => {
  const instance = {
    getArrangement: jest.fn(),
    createArrangement: jest.fn(),
    updateArrangement: jest.fn(),
    getArrangementsByUserId: jest.fn(),
  };

  return {
    __esModule: true,
    default: jest.fn(() => instance),
  };
});

describe('arrangementService', () => {
  const mockRepositoryInstance = jest.mocked(ArrangementRepository).mock.results[0]?.value as {
    getArrangement: jest.Mock;
    createArrangement: jest.Mock;
    updateArrangement: jest.Mock;
    getArrangementsByUserId: jest.Mock;
  };

  const validArrangement = {
    userId: 'user-1',
    arrangementId: 'arr-1',
    ttl: 1800000000,
  };

  beforeEach(() => {
    mockRepositoryInstance.getArrangement.mockReset();
    mockRepositoryInstance.createArrangement.mockReset();
    mockRepositoryInstance.updateArrangement.mockReset();
    mockRepositoryInstance.getArrangementsByUserId.mockReset();
  });

  describe('getArrangement', () => {
    it('should be defined', () => {
      expect(arrangementService.getArrangement).toBeDefined();
    });

    it('throws ValidationError when userId or arrangementId is missing', async () => {
      await expect(arrangementService.getArrangement('', 'arr-1')).rejects.toThrow(ValidationError);
      await expect(arrangementService.getArrangement('user-1', '')).rejects.toThrow(ValidationError);
    });

    it('throws NotFoundError when arrangement is not found', async () => {
      mockRepositoryInstance.getArrangement.mockResolvedValueOnce({});

      await expect(arrangementService.getArrangement('user-1', 'arr-1')).rejects.toThrow(NotFoundError);
      expect(mockRepositoryInstance.getArrangement).toHaveBeenCalledWith('user-1', 'arr-1');
    });

    it('rethrows UpstreamServiceError from repository unchanged', async () => {
      const upstreamError = new UpstreamServiceError('DynamoDB unavailable');
      mockRepositoryInstance.getArrangement.mockRejectedValueOnce(upstreamError);

      await expect(arrangementService.getArrangement('user-1', 'arr-1')).rejects.toBe(upstreamError);
    });

    it('returns the arrangement item when found', async () => {
      const record = { id: 'arr-1' };
      mockRepositoryInstance.getArrangement.mockResolvedValueOnce({ Item: record });

      await expect(arrangementService.getArrangement('user-1', 'arr-1')).resolves.toEqual(record);
      expect(mockRepositoryInstance.getArrangement).toHaveBeenCalledWith('user-1', 'arr-1');
    });
  });

  describe('getArrangementsByUserId', () => {
    it('should be defined', () => {
      expect(arrangementService.getArrangementsByUserId).toBeDefined();
    });

    it('throws ValidationError when userId is missing', async () => {
      await expect(arrangementService.getArrangementsByUserId('')).rejects.toThrow(ValidationError);
    });

    it('delegates to arrangementRepository.getArrangementsByUserId', async () => {
      const records = [{ id: 'arr-1' }];
      mockRepositoryInstance.getArrangementsByUserId.mockResolvedValueOnce(records);

      await expect(arrangementService.getArrangementsByUserId('user-1')).resolves.toEqual(records);
      expect(mockRepositoryInstance.getArrangementsByUserId).toHaveBeenCalledWith('user-1');
    });
  });

  describe('createArrangement', () => {
    it('should be defined', () => {
      expect(arrangementService.createArrangement).toBeDefined();
    });

    it('throws ValidationError when arrangement is missing', async () => {
      await expect(arrangementService.createArrangement(undefined as never)).rejects.toThrow(ValidationError);
    });

    it('delegates to arrangementRepository.createArrangement', async () => {
      const arrangement = { ...validArrangement } as never;
      mockRepositoryInstance.createArrangement.mockResolvedValueOnce(arrangement);

      await expect(arrangementService.createArrangement(arrangement)).resolves.toEqual(arrangement);
      expect(mockRepositoryInstance.createArrangement).toHaveBeenCalledWith(arrangement);
    });
  });

  describe('updateArrangement', () => {
    it('should be defined', () => {
      expect(arrangementService.updateArrangement).toBeDefined();
    });

    it('throws ValidationError when arrangement is missing', async () => {
      await expect(arrangementService.updateArrangement(undefined as never)).rejects.toThrow(ValidationError);
    });

    it('delegates to arrangementRepository.updateArrangement', async () => {
      const arrangement = { ...validArrangement } as never;
      mockRepositoryInstance.updateArrangement.mockResolvedValueOnce(arrangement);

      await expect(arrangementService.updateArrangement(arrangement)).resolves.toEqual(arrangement);
      expect(mockRepositoryInstance.updateArrangement).toHaveBeenCalledWith(arrangement);
    });
  });
});