import {
  GetCommand,
  PutCommand,
  QueryCommand,
} from '@aws-sdk/lib-dynamodb';

import config from '../config';
import { AppError, UpstreamServiceError } from '../errors/appError';

import dynamoClient from './dynamoClient';

export interface Pdf {
  planId: string;
  pdfId: string;
  s3Key: string;
  version: number;
  generatedDate: string;
  ttl: number;
}

export default class PdfRepository {
  private readonly client = dynamoClient;

  async getPdf(planId: string, pdfId: string) {
    try {
      return await this.client.send(
        new GetCommand({
          TableName: config.dynamo.pdfsTableName,
          Key: {
            planId,
            pdfId,
          },
        }),
      );
    } catch (err) {
      if (err instanceof AppError) {
        throw err;
      }

      throw new UpstreamServiceError('Failed to get PDF from DynamoDB', { cause: err });
    }
  }

  async getPdfsByPlanId(planId: string) {
    try {
      return await this.client.send(
        new QueryCommand({
          TableName: config.dynamo.pdfsTableName,
          KeyConditionExpression: 'planId = :planId',
          ExpressionAttributeValues: {
            ':planId': planId,
          },
        }),
      );
    } catch (err) {
      if (err instanceof AppError) {
        throw err;
      }

      throw new UpstreamServiceError('Failed to query PDFs from DynamoDB', { cause: err });
    }
  }

  async createPdf(pdf: Pdf) {
    try {
      return await this.client.send(
        new PutCommand({
          TableName: config.dynamo.pdfsTableName,
          Item: pdf,
        }),
      );
    } catch (err) {
      if (err instanceof AppError) {
        throw err;
      }

      throw new UpstreamServiceError('Failed to create PDF in DynamoDB', { cause: err });
    }
  }

  async updatePdf(pdf: Pdf) {
    try {
      return await this.client.send(
        new PutCommand({
          TableName: config.dynamo.pdfsTableName,
          Item: pdf,
        }),
      );
    } catch (err) {
      if (err instanceof AppError) {
        throw err;
      }

      throw new UpstreamServiceError('Failed to update PDF in DynamoDB', { cause: err });
    }
  }
}