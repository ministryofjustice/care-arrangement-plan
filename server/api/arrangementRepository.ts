import {
  GetCommand,
  PutCommand,
  QueryCommand,
} from '@aws-sdk/lib-dynamodb';

import config from '../config';
import { AppError, UpstreamServiceError } from '../errors/appError';

import dynamoClient from './dynamoClient';

export const ARRANGEMENT_SORT_VALUE = 'ARRANGEMENT';

export interface Arrangement {
  arrangementId: string;
  arrangement: string;
  email: string;
  emailVerified: boolean;
  ttl: number;
}

export default class ArrangementRepository {
  private readonly client = dynamoClient;

  async getArrangement(arrangementId: string) {
    try {
      return await this.client.send(
        new GetCommand({
          TableName: config.dynamo.arrangementsTableName,
          Key: {
            arrangementId,
            arrangement: ARRANGEMENT_SORT_VALUE,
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
          TableName: config.dynamo.arrangementsTableName,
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
          TableName: config.dynamo.arrangementsTableName,
          Item: arrangement,
          ConditionExpression: 'attribute_not_exists(arrangementId)',
        }),
      );
    } catch (err) {
      if (err instanceof Error && err.name === 'ConditionalCheckFailedException') {
        return undefined;
      }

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
          TableName: config.dynamo.arrangementsTableName,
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