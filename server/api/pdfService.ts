import { ValidationError } from '../errors/appError';

import PdfRepository, { Pdf } from './pdfRepository';

const pdfRepository = new PdfRepository();

const getPdf = async (userId: string, pdfId: string) => {
  if (!userId?.trim() || !pdfId?.trim()) {
    throw new ValidationError('userId and pdfId are required');
  }

  return pdfRepository.getPdf(userId, pdfId);
};

const getPdfsByPlanId = async (planId: string) => {
  if (!planId?.trim()) {
    throw new ValidationError('planId is required');
  }

  return pdfRepository.getPdfsByPlanId(planId);
};

const createPdf = async (pdf: Pdf) => {
  if (!pdf) {
    throw new ValidationError('pdf is required');
  }

  return pdfRepository.createPdf(pdf);
};

const updatePdf = async (pdf: Pdf) => {
  if (!pdf) {
    throw new ValidationError('pdf is required');
  }

  return pdfRepository.updatePdf(pdf);
};

export default {
  getPdf,
  getPdfsByPlanId,
  createPdf,
  updatePdf,
};