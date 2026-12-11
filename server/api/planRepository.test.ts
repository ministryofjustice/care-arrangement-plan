import { GetCommand, PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';

import { UpstreamServiceError, ValidationError } from '../errors/appError';

import { Plan } from '../@types/plan';
import dynamoClient from './dynamoClient';
import PlanRepository from './planRepository';

jest.mock('./dynamoClient', () => ({
  send: jest.fn(),
}));

const mockedSend = dynamoClient.send as jest.MockedFunction<
  typeof dynamoClient.send
>;

describe('PlanRepository', () => {
  const repository = new PlanRepository();
  const samplePlan: Plan = {
    arrangementId: 'arrangement-123',
    planId: 'plan-456',
    status: 'draft',
    createdDate: '2026-11-23',
    updatedDate: '2026-11-23',
    ttl: 123456789,
    numberOfChildren: 2,
    namesOfChildren: ['Child One', 'Child Two'],
    initialAdultName: 'Adult One',
    secondaryAdultName: 'Adult Two',
    livingAndVisiting: {},
    handoverAndHolidays: {},
    education: {},
    childHealth: {},
    specialDays: {},
    otherThings: {},
    decisionMaking: {},
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('gets a plan', async () => {
    mockedSend.mockResolvedValueOnce({} as never);

    await repository.getPlan('arrangement-123', 'plan-456');

    expect(mockedSend).toHaveBeenCalledWith(expect.any(GetCommand));
  });

  it('throws UpstreamServiceError when getPlan fails', async () => {
    mockedSend.mockRejectedValueOnce(new Error('DynamoDB unavailable') as never);

    await expect(
      repository.getPlan('arrangement-123', 'plan-456'),
    ).rejects.toThrow(UpstreamServiceError);
  });

  it('rethrows AppError unchanged in getPlan', async () => {
    const appError = new ValidationError('Invalid plan');
    mockedSend.mockRejectedValueOnce(appError as never);

    await expect(
      repository.getPlan('arrangement-123', 'plan-456'),
    ).rejects.toBe(appError);
  });

  it('gets plans by arrangement', async () => {
    mockedSend.mockResolvedValueOnce({ Items: [samplePlan] } as never);

    await expect(repository.getPlansByArrangement('arrangement-123')).resolves.toEqual([samplePlan]);

    expect(mockedSend).toHaveBeenCalledWith(expect.any(QueryCommand));
  });

  it('returns an empty list when an arrangement has no plans', async () => {
    mockedSend.mockResolvedValueOnce({} as never);

    await expect(repository.getPlansByArrangement('arrangement-123')).resolves.toEqual([]);
  });

  it('throws UpstreamServiceError when getPlansByArrangement fails', async () => {
    mockedSend.mockRejectedValueOnce(new Error('Query failed') as never);

    await expect(
      repository.getPlansByArrangement('arrangement-123'),
    ).rejects.toThrow(UpstreamServiceError);
  });

  it('creates a plan', async () => {
    mockedSend.mockResolvedValueOnce({} as never);

    await repository.createPlan(samplePlan);

    expect(mockedSend).toHaveBeenCalledWith(expect.any(PutCommand));
  });

  it('throws UpstreamServiceError when createPlan fails', async () => {
    mockedSend.mockRejectedValueOnce(new Error('Put failed') as never);

    await expect(repository.createPlan(samplePlan)).rejects.toThrow(
      UpstreamServiceError,
    );
  });

  it('updates a plan', async () => {
    mockedSend.mockResolvedValueOnce({} as never);

    await repository.updatePlan(samplePlan);

    expect(mockedSend).toHaveBeenCalledWith(expect.any(PutCommand));
  });

  it('throws UpstreamServiceError when updatePlan fails', async () => {
    mockedSend.mockRejectedValueOnce(new Error('Update failed') as never);

    await expect(repository.updatePlan(samplePlan)).rejects.toThrow(
      UpstreamServiceError,
    );
  });
});