import { NotFoundError, UpstreamServiceError, ValidationError } from '../errors/appError';

import PdfRepository from './pdfRepository';
import pdfService from './pdfService';

jest.mock('./pdfRepository', () => {
  const instance = {
    getPdf: jest.fn(),
    getPdfsByPlanId: jest.fn(),
    createPdf: jest.fn(),
    updatePdf: jest.fn(),
  };

  return {
    __esModule: true,
    default: jest.fn(() => instance),
  };
});

describe('pdfService', () => {
  const mockRepositoryInstance = jest.mocked(PdfRepository).mock.results[0]?.value as {
    getPdf: jest.Mock;
    getPdfsByPlanId: jest.Mock;
    createPdf: jest.Mock;
    updatePdf: jest.Mock;
  };

  const validPdf = {
    planId: 'plan-1',
    pdfId: 'pdf-1',
    s3Key: 'pdfs/plan-1/pdf-1.pdf',
    generatedDate: '2026-01-01T00:00:00.000Z',
    version: 1,
  };

  beforeEach(() => {
    mockRepositoryInstance.getPdf.mockReset();
    mockRepositoryInstance.getPdfsByPlanId.mockReset();
    mockRepositoryInstance.createPdf.mockReset();
    mockRepositoryInstance.updatePdf.mockReset();
  });

  describe('getPdf', () => {
    it('should be defined', () => {
      expect(pdfService.getPdf).toBeDefined();
    });

    it('throws ValidationError when userId or pdfId is missing', async () => {
      await expect(pdfService.getPdf('', 'pdf-1')).rejects.toThrow(ValidationError);
      await expect(pdfService.getPdf('user-1', '')).rejects.toThrow(ValidationError);
    });

    it('throws NotFoundError when pdf is not found', async () => {
      mockRepositoryInstance.getPdf.mockResolvedValueOnce({});

      await expect(pdfService.getPdf('user-1', 'pdf-1')).rejects.toThrow(NotFoundError);
      expect(mockRepositoryInstance.getPdf).toHaveBeenCalledWith('user-1', 'pdf-1');
    });

    it('rethrows UpstreamServiceError from repository unchanged', async () => {
      const upstreamError = new UpstreamServiceError('DynamoDB unavailable');
      mockRepositoryInstance.getPdf.mockRejectedValueOnce(upstreamError);

      await expect(pdfService.getPdf('user-1', 'pdf-1')).rejects.toBe(upstreamError);
    });

    it('returns the pdf item when found', async () => {
      const record = { id: 'pdf-1' };
      mockRepositoryInstance.getPdf.mockResolvedValueOnce({ Item: record });

      await expect(pdfService.getPdf('user-1', 'pdf-1')).resolves.toEqual(record);
      expect(mockRepositoryInstance.getPdf).toHaveBeenCalledWith('user-1', 'pdf-1');
    });
  });

  describe('getPdfsByPlanId', () => {
    it('should be defined', () => {
      expect(pdfService.getPdfsByPlanId).toBeDefined();
    });

    it('throws ValidationError when planId is missing', async () => {
      await expect(pdfService.getPdfsByPlanId('')).rejects.toThrow(ValidationError);
    });

    it('delegates to pdfRepository.getPdfsByPlanId', async () => {
      const records = [{ id: 'pdf-1' }];
      mockRepositoryInstance.getPdfsByPlanId.mockResolvedValueOnce(records);

      await expect(pdfService.getPdfsByPlanId('plan-1')).resolves.toEqual(records);
      expect(mockRepositoryInstance.getPdfsByPlanId).toHaveBeenCalledWith('plan-1');
    });
  });

  describe('createPdf', () => {
    it('should be defined', () => {
      expect(pdfService.createPdf).toBeDefined();
    });

    it('throws ValidationError when pdf is missing', async () => {
      await expect(pdfService.createPdf(undefined as never)).rejects.toThrow(ValidationError);
    });

    it('delegates to pdfRepository.createPdf', async () => {
      const pdf = { ...validPdf } as never;
      mockRepositoryInstance.createPdf.mockResolvedValueOnce(pdf);

      await expect(pdfService.createPdf(pdf)).resolves.toEqual(pdf);
      expect(mockRepositoryInstance.createPdf).toHaveBeenCalledWith(pdf);
    });
  });

  describe('updatePdf', () => {
    it('should be defined', () => {
      expect(pdfService.updatePdf).toBeDefined();
    });

    it('throws ValidationError when pdf is missing', async () => {
      await expect(pdfService.updatePdf(undefined as never)).rejects.toThrow(ValidationError);
    });

    it('delegates to pdfRepository.updatePdf', async () => {
      const pdf = { ...validPdf } as never;
      mockRepositoryInstance.updatePdf.mockResolvedValueOnce(pdf);

      await expect(pdfService.updatePdf(pdf)).resolves.toEqual(pdf);
      expect(mockRepositoryInstance.updatePdf).toHaveBeenCalledWith(pdf);
    });
  });
});