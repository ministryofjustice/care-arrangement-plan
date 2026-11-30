import { NO_SPACE, PARAGRAPH_SPACE, SUB_HEADING_SIZE } from '../constants/pdfConstants';

import SplittableTextComponent from './components/splittableText';
import FontStyles from './fontStyles';
import Pdf from './pdf';

const addHeading = (pdf: Pdf, sectionTitle?: string, sectionHeading?: string) => {
  const paragraphs = [
    sectionTitle
      ? {
          text: sectionTitle,
          size: SUB_HEADING_SIZE,
          style: FontStyles.NORMAL,
          bottomPadding: NO_SPACE,
        }
      : undefined,
    sectionHeading
      ? {
          text: sectionHeading,
          size: SUB_HEADING_SIZE,
          style: FontStyles.BOLD,
          bottomPadding: PARAGRAPH_SPACE,
        }
      : undefined,
  ].filter((paragraph) => !!paragraph);

  if (paragraphs.length === 0) return;

  new SplittableTextComponent(pdf, paragraphs).addComponentToDocument();
};

export default addHeading;
