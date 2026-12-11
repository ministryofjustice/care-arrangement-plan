import {
  MAIN_TEXT_SIZE,
  NO_SPACE,
  PARAGRAPH_SPACE,
  QUESTION_TITLE_SIZE,
  SECTION_HEADING_SIZE,
} from '../constants/pdfConstants';
import { rulesAndBehaviour } from '../utils/formattedAnswersForPdf';
import { childrenReference } from '../utils/sessionHelpers';

import DoYouAgreeComponent from './components/doYouAgree';
import TextboxComponent from './components/textbox';
import FontStyles from './fontStyles';
import keepQuestionTogether from './keepQuestionTogether';
import Pdf from './pdf';

const addRulesAndBehaviour = (pdf: Pdf) => {
  const request = pdf.request;
  const childName = childrenReference(request);

  const initialText = [
    {
      text: request.__('sharePlan.rulesAndBehaviour.sectionTitle'),
      size: SECTION_HEADING_SIZE,
      style: FontStyles.NORMAL,
      bottomPadding: NO_SPACE,
    },
    {
      text: request.__('sharePlan.rulesAndBehaviour.title'),
      size: SECTION_HEADING_SIZE,
      style: FontStyles.BOLD,
      bottomPadding: PARAGRAPH_SPACE,
    },
    {
      text: request.__('rulesAndBehaviour.title', { childName }),
      size: QUESTION_TITLE_SIZE,
      style: FontStyles.BOLD,
      bottomPadding: PARAGRAPH_SPACE,
    },
  ];

  const agree = new DoYouAgreeComponent(pdf, request.__('sharePlan.yourProposedPlan.doYouAgree'));

  const textbox = new TextboxComponent(pdf, [
    {
      text: request.__('sharePlan.yourProposedPlan.doNotAgree.rulesAndBehaviour'),
      size: MAIN_TEXT_SIZE,
      style: FontStyles.NORMAL,
      bottomPadding: PARAGRAPH_SPACE,
    },
  ]);

  keepQuestionTogether(pdf, initialText, rulesAndBehaviour(request), [agree, textbox]);
};

export default addRulesAndBehaviour;