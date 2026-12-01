import { ValidationError } from '../errors/appError';
import PdfRepository from './pdfRepository';
import pdfService from './pdfService';

jest.mock('./pdfRepository');

const MockedPdfRepository = jest.mocked(PdfRepository);

describe('pdfService', () => {
  const mockRepositoryInstance = {
    getPdf: jest.fn(),
    getPdfsByPlanId: jest.fn(),
    createPdf: jest.fn(),
    updatePdf: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    MockedPdfRepository.mockImplementation(() => mockRepositoryInstance as unknown as PdfRepository);
  });

  describe('getPdf', () => {
    it('should be defined', () => {
      expect(pdfService.getPdf).toBeDefined();
    });

    it('throws ValidationError when userId or pdfId is missing', async () => {
      await expect(pdfService.getPdf('', 'pdf-1')).rejects.toThrow(ValidationError);
      await expect(pdfService.getPdf('user-1', '')).rejects.toThrow(ValidationError);
    });

    it('delegates to pdfRepository.getPdf', async () => {
      const record = { id: 'pdf-1' };
      mockRepositoryInstance.getPdf.mockResolvedValueOnce(record);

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
      const pdf = { id: 'pdf-1' } as never;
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
      const pdf = { id: 'pdf-1' } as never;
      mockRepositoryInstance.updatePdf.mockResolvedValueOnce(pdf);

      await expect(pdfService.updatePdf(pdf)).resolves.toEqual(pdf);
      expect(mockRepositoryInstance.updatePdf).toHaveBeenCalledWith(pdf);
    });
  });
});