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
    ARRANGEMENT_SORT_VALUE: 'ARRANGEMENT',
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

    it('throws ValidationError when arrangementId is missing', async () => {
      await expect(arrangementService.getArrangement('')).rejects.toThrow(ValidationError);
    });

    it('throws NotFoundError when arrangement is not found', async () => {
      mockRepositoryInstance.getArrangement.mockResolvedValueOnce({});

      await expect(arrangementService.getArrangement('arr-1')).rejects.toThrow(NotFoundError);
      expect(mockRepositoryInstance.getArrangement).toHaveBeenCalledWith('arr-1');
    });

    it('rethrows UpstreamServiceError from repository unchanged', async () => {
      const upstreamError = new UpstreamServiceError('DynamoDB unavailable');
      mockRepositoryInstance.getArrangement.mockRejectedValueOnce(upstreamError);

      await expect(arrangementService.getArrangement('arr-1')).rejects.toBe(upstreamError);
    });

    it('returns the arrangement item when found', async () => {
      const record = { id: 'arr-1' };
      mockRepositoryInstance.getArrangement.mockResolvedValueOnce({ Item: record });

      await expect(arrangementService.getArrangement('arr-1')).resolves.toEqual(record);
      expect(mockRepositoryInstance.getArrangement).toHaveBeenCalledWith('arr-1');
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

    it('creates an arrangement when the arrangement id does not exist', async () => {
      const arrangement = {
        arrangementId: 'arr-1',
        arrangement: 'ARRANGEMENT',
        email: 'person@example.com',
        emailVerified: true,
        ttl: 1,
      };
      mockRepositoryInstance.getArrangement.mockResolvedValueOnce({});
      mockRepositoryInstance.createArrangement.mockResolvedValueOnce({});

      await expect(arrangementService.createArrangement(arrangement)).resolves.toEqual(arrangement);
      expect(mockRepositoryInstance.createArrangement).toHaveBeenCalledWith(arrangement);
    });

    it('does not create an arrangement when the arrangement id already exists', async () => {
      const existing = {
        arrangementId: 'arr-1',
        arrangement: 'ARRANGEMENT',
        email: 'person@example.com',
        emailVerified: true,
        ttl: 1,
      };
      mockRepositoryInstance.getArrangement.mockResolvedValueOnce({ Item: existing });

      await expect(arrangementService.createArrangement({
        ...existing,
        email: 'new@example.com',
      })).resolves.toEqual(existing);
      expect(mockRepositoryInstance.createArrangement).not.toHaveBeenCalled();
    });
  });

  describe('createSignedInArrangement', () => {
    it('stores the One Login sub as the arrangement id when it does not exist', async () => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2026-01-01T00:00:00Z'));
      mockRepositoryInstance.getArrangement.mockResolvedValueOnce({});
      mockRepositoryInstance.createArrangement.mockResolvedValueOnce({});

      try {
        await arrangementService.createSignedInArrangement({
          sub: 'user-1',
          email: 'person@example.com',
          emailVerified: true,
        });

        expect(mockRepositoryInstance.createArrangement).toHaveBeenCalledWith({
          arrangementId: 'user-1',
          arrangement: 'ARRANGEMENT',
          email: 'person@example.com',
          emailVerified: true,
          ttl: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 365,
        });
      } finally {
        jest.useRealTimers();
      }
    });

    it('does not create an arrangement when the sub already exists', async () => {
      const existing = {
        arrangementId: 'user-1',
        arrangement: 'ARRANGEMENT',
        email: 'person@example.com',
        emailVerified: true,
        ttl: 1,
      };
      mockRepositoryInstance.getArrangement.mockResolvedValueOnce({ Item: existing });

      await expect(arrangementService.createSignedInArrangement({
        sub: 'user-1',
        email: 'new@example.com',
        emailVerified: false,
      })).resolves.toEqual(existing);

      expect(mockRepositoryInstance.createArrangement).not.toHaveBeenCalled();
    });

    it('throws ValidationError when the sub is missing', async () => {
      await expect(arrangementService.createSignedInArrangement({ sub: ' ' })).rejects.toThrow(ValidationError);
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