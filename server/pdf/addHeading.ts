import { Paragraph } from '../@types/pdf';
import { NO_SPACE, PARAGRAPH_SPACE, SUB_HEADING_SIZE } from '../constants/pdfConstants';

import FontStyles from './fontStyles';
import Pdf from './pdf';

const addHeading = (pdf: Pdf, sectionTitle?: string, sectionHeading?: string) => {
  const paragraphs: Paragraph[] = [];

  if (sectionTitle) {
    paragraphs.push({
      text: sectionTitle,
      size: SUB_HEADING_SIZE,
      style: FontStyles.NORMAL,
      bottomPadding: NO_SPACE,
    });
  }

  if (sectionHeading) {
    paragraphs.push({
      text: sectionHeading,
      size: SUB_HEADING_SIZE,
      style: FontStyles.BOLD,
      bottomPadding: PARAGRAPH_SPACE,
    });
  }

  if (paragraphs.length === 0) return;

  pdf.setPendingHeading(paragraphs);
};

export default addHeading;
