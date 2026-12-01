import { ValidationError } from '../errors/appError';

import ArrangementRepository, { Arrangement } from './arrangementRepository';

const arrangementRepository = new ArrangementRepository();

const getArrangement = async (userId: string, arrangementId: string) => {
  if (!userId?.trim() || !arrangementId?.trim()) {
    throw new ValidationError('userId and arrangementId are required');
  }

  return arrangementRepository.getArrangement(userId, arrangementId);
};

const createArrangement = async (arrangement: Arrangement) => {
  if (!arrangement) {
    throw new ValidationError('arrangement is required');
  }

  return arrangementRepository.createArrangement(arrangement);
};

const updateArrangement = async (arrangement: Arrangement) => {
  if (!arrangement) {
    throw new ValidationError('arrangement is required');
  }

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