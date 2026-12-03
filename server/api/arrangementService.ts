import { NotFoundError, ValidationError } from '../errors/appError';

import ArrangementRepository, { Arrangement } from './arrangementRepository';

const arrangementRepository = new ArrangementRepository();

const validateArrangementPayload = (arrangement: Arrangement) => {
  if (!arrangement || typeof arrangement !== 'object') {
    throw new ValidationError('arrangement is required');
  }
  if (!arrangement.userId?.trim() || !arrangement.arrangementId?.trim()) {
    throw new ValidationError('userId and arrangementId are required');
  }
  if (typeof arrangement.ttl !== 'number' || Number.isNaN(arrangement.ttl)) {
    throw new ValidationError('ttl is required');
  }
};

const getArrangement = async (userId: string, arrangementId: string) => {
  if (!userId?.trim() || !arrangementId?.trim()) {
    throw new ValidationError('userId and arrangementId are required');
  }

  const result = await arrangementRepository.getArrangement(userId, arrangementId);

  if (!result?.Item) {
    throw new NotFoundError(`Arrangement ${arrangementId} not found`);
  }

  return result.Item;
};

const createArrangement = async (arrangement: Arrangement) => {
  validateArrangementPayload(arrangement);

  return arrangementRepository.createArrangement(arrangement);
};

const updateArrangement = async (arrangement: Arrangement) => {
  validateArrangementPayload(arrangement);

  return arrangementRepository.updateArrangement(arrangement);
};

const getArrangementsByUserId = async (userId: string) => {
  if (!userId?.trim()) {
    throw new ValidationError('userId is required');
  }

  return arrangementRepository.getArrangementsByUserId(userId);
};

export default {
  getArrangement,
  createArrangement,
  updateArrangement,
  getArrangementsByUserId,
};