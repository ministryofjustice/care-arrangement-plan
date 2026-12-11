import { NotFoundError, ValidationError } from '../errors/appError';

import ArrangementRepository, { ARRANGEMENT_SORT_VALUE, Arrangement } from './arrangementRepository';

const ARRANGEMENT_TTL_SECONDS = 60 * 60 * 24 * 365;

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
  if (!arrangement?.arrangementId?.trim()) {
    throw new ValidationError('arrangementId is required');
  }

  const existing = await arrangementRepository.getArrangement(arrangement.arrangementId);
  if (existing.Item) {
    return existing.Item;
  }

  const created = await arrangementRepository.createArrangement(arrangement);
  if (created) {
    console.log('Created arrangement:', arrangement);
  }
  return arrangement;
};

const createSignedInArrangement = async (user: {
  sub: string;
  email?: string;
  emailVerified?: boolean;
}) => {
  const arrangementId = user?.sub?.trim();
  if (!arrangementId) {
    throw new ValidationError('arrangementId is required');
  }

  return createArrangement({
    arrangementId,
    arrangement: ARRANGEMENT_SORT_VALUE,
    email: user.email ?? '',
    emailVerified: user.emailVerified ?? false,
    ttl: Math.floor(Date.now() / 1000) + ARRANGEMENT_TTL_SECONDS,
  });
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
  createSignedInArrangement,
  updateArrangement,
  getArrangementsByUserId,
};