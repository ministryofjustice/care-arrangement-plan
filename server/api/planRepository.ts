import { GetCommand, PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';

import { Plan } from '../@types/plan';
import config from '../config';
import { AppError, UpstreamServiceError } from '../errors/appError';

import dynamoClient from './dynamoClient';

export default class PlanRepository {
  private readonly client = dynamoClient;

  async getPlan(arrangementId: string, planId: string) {
    try {
      return await this.client.send(
        new GetCommand({
          TableName: config.dynamo.plansTableName,
          Key: {
            arrangementId,
            planId,
          },
        }),
      );
    } catch (err) {
      if (err instanceof AppError) {
        throw err;
      }

      throw new UpstreamServiceError('Failed to get plan from DynamoDB', { cause: err });
    }
  }

  async getPlansByArrangement(arrangementId: string): Promise<Plan[]> {
    try {
      const result = await this.client.send(
        new QueryCommand({
          TableName: config.dynamo.plansTableName,
          KeyConditionExpression: 'arrangementId = :arrangementId',
          ExpressionAttributeValues: {
            ':arrangementId': arrangementId,
          },
        }),
      );

      return (result.Items ?? []) as Plan[];
    } catch (err) {
      if (err instanceof AppError) {
        throw err;
      }

      throw new UpstreamServiceError('Failed to query plans from DynamoDB', { cause: err });
    }
  }

  async createPlan(plan: Plan) {
    try {
      return await this.client.send(
        new PutCommand({
          TableName: config.dynamo.plansTableName,
          Item: plan,
        }),
      );
    } catch (err) {
      if (err instanceof AppError) {
        throw err;
      }

      throw new UpstreamServiceError('Failed to create plan in DynamoDB', { cause: err });
    }
  }

  async updatePlan(plan: Plan) {
    try {
      return await this.client.send(
        new PutCommand({
          TableName: config.dynamo.plansTableName,
          Item: plan,
        }),
      );
    } catch (err) {
      if (err instanceof AppError) {
        throw err;
      }

      throw new UpstreamServiceError('Failed to update plan in DynamoDB', { cause: err });
    }
  }
}