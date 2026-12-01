import {
  GetCommand,
  PutCommand,
  QueryCommand,
} from '@aws-sdk/lib-dynamodb';

import config from '../config';
import { AppError, UpstreamServiceError } from '../errors/appError';

import dynamoClient from './dynamoClient';

export interface Arrangement {
  arrangementId: string;
  userId: string;
  ttl: number;
}

export default class ArrangementRepository {
  private readonly client = dynamoClient;

  async getArrangement(userId: string, arrangementId: string) {
    try {
      return await this.client.send(
        new GetCommand({
          TableName: config.dynamo.tableName,
          Key: {
            userId,
            arrangementId,
          },
        }),
      );
    } catch (err) {
      if (err instanceof AppError) {
        throw err;
      }

      throw new UpstreamServiceError('Failed to get arrangement from DynamoDB', { cause: err });
    }
  }

  async getArrangementsByUserId(userId: string) {
    try {
      return await this.client.send(
        new QueryCommand({
          TableName: config.dynamo.tableName,
          KeyConditionExpression: 'userId = :userId',
          ExpressionAttributeValues: {
            ':userId': userId,
          },
        }),
      );
    } catch (err) {
      if (err instanceof AppError) {
        throw err;
      }

      throw new UpstreamServiceError('Failed to query arrangements from DynamoDB', { cause: err });
    }
  }

  async createArrangement(arrangement: Arrangement) {
    try {
      return await this.client.send(
        new PutCommand({
          TableName: config.dynamo.tableName,
          Item: arrangement,
        }),
      );
    } catch (err) {
      if (err instanceof AppError) {
        throw err;
      }

      throw new UpstreamServiceError('Failed to create arrangement in DynamoDB', { cause: err });
    }
  }

  async updateArrangement(arrangement: Arrangement) {
    try {
      return await this.client.send(
        new PutCommand({
          TableName: config.dynamo.tableName,
          Item: arrangement,
        }),
      );
    } catch (err) {
      if (err instanceof AppError) {
        throw err;
      }

      throw new UpstreamServiceError('Failed to update arrangement in DynamoDB', { cause: err });
    }
  }
}