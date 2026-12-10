import { AppError, NotFoundError, ValidationError } from '../errors/appError';

import ArrangementRepository, { ARRANGEMENT_SORT_VALUE, Arrangement } from './arrangementRepository';

const ARRANGEMENT_TTL_SECONDS = 60 * 60 * 24 * 365;

const arrangementRepository = new ArrangementRepository();

const getArrangement = async (arrangementId: string) => {
  if (!arrangementId?.trim()) {
    throw new ValidationError('arrangementId is required');
  }

  try {
    const result = await arrangementRepository.getArrangement(
      arrangementId,
    );

    if (!result?.Item) {
      throw new NotFoundError(`Arrangement ${arrangementId} not found`);
    }

    return result.Item;
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }

    throw err;
  }
};

const createArrangement = async (arrangement: Arrangement) => {
  if (!arrangement?.arrangementId?.trim()) {
    throw new ValidationError('arrangementId is required');
  }

  const existing = await arrangementRepository.getArrangement(arrangement.arrangementId);
  console.log('Existing arrangement:', existing.Item);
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

  console.log('Creating arrangement for user:', user);

  return createArrangement({
    arrangementId,
    arrangement: ARRANGEMENT_SORT_VALUE,
    email: user.email ?? '',
    emailVerified: user.emailVerified ?? false,
    ttl: Math.floor(Date.now() / 1000) + ARRANGEMENT_TTL_SECONDS,
  });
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
  createSignedInArrangement,
  updateArrangement,
  getArrangementsByUserId,
};