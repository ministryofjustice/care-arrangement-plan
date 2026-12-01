import {
  GetCommand,
  PutCommand,
  QueryCommand,
} from '@aws-sdk/lib-dynamodb';

import { UpstreamServiceError, ValidationError } from '../errors/appError';

import ArrangementRepository, { Arrangement } from './arrangementRepository';
import dynamoClient from './dynamoClient';

jest.mock('./dynamoClient', () => ({
  send: jest.fn(),
}));

const mockedSend = dynamoClient.send as jest.MockedFunction<
  typeof dynamoClient.send
>;

describe('ArrangementRepository', () => {
  const repository = new ArrangementRepository();
  const sampleArrangement: Arrangement = {
    arrangementId: 'arrangement-456',
    userId: 'user-123',
    ttl: 1234567890,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('gets an arrangement', async () => {
    mockedSend.mockResolvedValueOnce({} as never);

    await repository.getArrangement('user-123', 'arrangement-456');

    expect(mockedSend).toHaveBeenCalledWith(expect.any(GetCommand));
  });

  it('throws UpstreamServiceError when getArrangement fails', async () => {
    const dynamoError = new Error('DynamoDB unavailable');
    mockedSend.mockRejectedValueOnce(dynamoError as never);

    await expect(
      repository.getArrangement('user-123', 'arrangement-456'),
    ).rejects.toThrow(UpstreamServiceError);
  });

  it('rethrows AppError unchanged in getArrangement', async () => {
    const appError = new ValidationError('Invalid arrangement');
    mockedSend.mockRejectedValueOnce(appError as never);

    await expect(
      repository.getArrangement('user-123', 'arrangement-456'),
    ).rejects.toBe(appError);
  });

  it('gets arrangements by user id', async () => {
    mockedSend.mockResolvedValueOnce({} as never);

    await repository.getArrangementsByUserId('user-123');

    expect(mockedSend).toHaveBeenCalledWith(expect.any(QueryCommand));
  });

  it('throws UpstreamServiceError when getArrangementsByUserId fails', async () => {
    mockedSend.mockRejectedValueOnce(new Error('Query failed') as never);

    await expect(
      repository.getArrangementsByUserId('user-123'),
    ).rejects.toThrow(UpstreamServiceError);
  });

  it('creates an arrangement', async () => {
    mockedSend.mockResolvedValueOnce({} as never);

    await repository.createArrangement(sampleArrangement);

    expect(mockedSend).toHaveBeenCalledWith(expect.any(PutCommand));
  });

  it('throws UpstreamServiceError when createArrangement fails', async () => {
    mockedSend.mockRejectedValueOnce(new Error('Put failed') as never);

    await expect(
      repository.createArrangement(sampleArrangement),
    ).rejects.toThrow(UpstreamServiceError);
  });

  it('updates an arrangement', async () => {
    mockedSend.mockResolvedValueOnce({} as never);

    await repository.updateArrangement(sampleArrangement);

    expect(mockedSend).toHaveBeenCalledWith(expect.any(PutCommand));
  });

  it('throws UpstreamServiceError when updateArrangement fails', async () => {
    mockedSend.mockRejectedValueOnce(new Error('Update failed') as never);

    await expect(
      repository.updateArrangement(sampleArrangement),
    ).rejects.toThrow(UpstreamServiceError);
  });
});