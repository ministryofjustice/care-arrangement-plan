import { GetCommand, PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';

import { UpstreamServiceError, ValidationError } from '../errors/appError';

import dynamoClient from './dynamoClient';
import PdfRepository, { Pdf } from './pdfRepository';

jest.mock('./dynamoClient', () => ({
  send: jest.fn(),
}));

const mockedSend = dynamoClient.send as jest.MockedFunction<
  typeof dynamoClient.send
>;

describe('PdfRepository', () => {
  const repository = new PdfRepository();
  const samplePdf: Pdf = {
    planId: 'plan-123',
    pdfId: 'pdf-456',
    s3Key: 'plans/plan-123/v1.pdf',
    version: 1,
    generatedDate: '2026-11-23T10:00:00Z',
    ttl: 1700000000,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('gets a pdf', async () => {
    mockedSend.mockResolvedValueOnce({} as never);

    await repository.getPdf('123', '456');

    expect(mockedSend).toHaveBeenCalledWith(expect.any(GetCommand));
  });

  it('throws UpstreamServiceError when getPdf fails', async () => {
    mockedSend.mockRejectedValueOnce(new Error('DynamoDB unavailable') as never);

    await expect(repository.getPdf('123', '456')).rejects.toThrow(
      UpstreamServiceError,
    );
  });

  it('rethrows AppError unchanged in getPdf', async () => {
    const appError = new ValidationError('Invalid PDF');
    mockedSend.mockRejectedValueOnce(appError as never);

    await expect(repository.getPdf('123', '456')).rejects.toBe(appError);
  });

  it('gets pdfs by plan id', async () => {
    mockedSend.mockResolvedValueOnce({} as never);

    await repository.getPdfsByPlanId('plan-123');

    expect(mockedSend).toHaveBeenCalledWith(expect.any(QueryCommand));
  });

  it('throws UpstreamServiceError when getPdfsByPlanId fails', async () => {
    mockedSend.mockRejectedValueOnce(new Error('Query failed') as never);

    await expect(repository.getPdfsByPlanId('plan-123')).rejects.toThrow(
      UpstreamServiceError,
    );
  });

  it('creates a pdf', async () => {
    mockedSend.mockResolvedValueOnce({} as never);

    await repository.createPdf(samplePdf);

    expect(mockedSend).toHaveBeenCalledWith(expect.any(PutCommand));
  });

  it('throws UpstreamServiceError when createPdf fails', async () => {
    mockedSend.mockRejectedValueOnce(new Error('Put failed') as never);

    await expect(repository.createPdf(samplePdf)).rejects.toThrow(
      UpstreamServiceError,
    );
  });

  it('updates a pdf', async () => {
    mockedSend.mockResolvedValueOnce({} as never);

    await repository.updatePdf(samplePdf);

    expect(mockedSend).toHaveBeenCalledWith(expect.any(PutCommand));
  });

  it('throws UpstreamServiceError when updatePdf fails', async () => {
    mockedSend.mockRejectedValueOnce(new Error('Update failed') as never);

    await expect(repository.updatePdf(samplePdf)).rejects.toThrow(
      UpstreamServiceError,
    );
  });
});