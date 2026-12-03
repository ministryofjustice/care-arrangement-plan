import { NotFoundError, ValidationError } from '../errors/appError';

import PdfRepository, { Pdf } from './pdfRepository';

const pdfRepository = new PdfRepository();

const validatePdfPayload = (pdf: Pdf) => {
  if (!pdf || typeof pdf !== 'object') {
    throw new ValidationError('pdf is required');
  }
  if (!pdf.planId?.trim() || !pdf.pdfId?.trim()) {
    throw new ValidationError('planId and pdfId are required');
  }
  if (!pdf.s3Key?.trim() || !pdf.generatedDate?.trim()) {
    throw new ValidationError('s3Key and generatedDate are required');
  }
  if (typeof pdf.version !== 'number' || Number.isNaN(pdf.version)) {
    throw new ValidationError('version is required');
  }
};

const getPdf = async (userId: string, pdfId: string) => {
  if (!userId?.trim() || !pdfId?.trim()) {
    throw new ValidationError('userId and pdfId are required');
  }

  const result = await pdfRepository.getPdf(userId, pdfId);

  if (!result?.Item) {
    throw new NotFoundError(`PDF ${pdfId} not found`);
  }

  return result.Item;
};

const getPdfsByPlanId = async (planId: string) => {
  if (!planId?.trim()) {
    throw new ValidationError('planId is required');
  }

  return pdfRepository.getPdfsByPlanId(planId);
};

const createPdf = async (pdf: Pdf) => {
  validatePdfPayload(pdf);

  return pdfRepository.createPdf(pdf);
};

const updatePdf = async (pdf: Pdf) => {
  validatePdfPayload(pdf);

  return pdfRepository.updatePdf(pdf);
};

export default {
  getPdf,
  getPdfsByPlanId,
  createPdf,
  updatePdf,
};