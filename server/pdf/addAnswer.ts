import { Paragraph } from '../@types/pdf';
import {
  MAIN_TEXT_SIZE,
  NO_SPACE,
  PARAGRAPH_SPACE,
  QUESTION_TITLE_SIZE
} from '../constants/pdfConstants';

import DoYouAgreeComponent from './components/doYouAgree';
import TextboxComponent from './components/textbox';
import FontStyles from './fontStyles';
import keepQuestionTogether from './keepQuestionTogether';
import Pdf from './pdf';

const addAnswer = (
  pdf: Pdf,
  question: string,
  subtext: string | undefined,
  answer: string | undefined,
  disagreeText: string | undefined,
) => {
  if (!answer) return;

  const paragraphs: Paragraph[] = [
    {
      text: question,
      size: QUESTION_TITLE_SIZE,
      style: FontStyles.BOLD,
      bottomPadding: NO_SPACE,
    },
  ];

  if (subtext) {
    paragraphs.push({
      text: subtext,
      size: MAIN_TEXT_SIZE,
      style: FontStyles.NORMAL,
      bottomPadding: PARAGRAPH_SPACE,
    });
  }

  const agree = disagreeText
    ? new DoYouAgreeComponent(pdf, pdf.request.__('sharePlan.yourProposedPlan.doYouAgree'))
    : undefined;
  const textbox = disagreeText
    ? new TextboxComponent(pdf, [
        {
          text: disagreeText,
          size: MAIN_TEXT_SIZE,
          style: FontStyles.NORMAL,
          // Baseline-to-box gap. Leaves a small clearance under descenders, matching the returned form.
          bottomPadding: 3,
        },
      ])
    : undefined;

  keepQuestionTogether(
    pdf,
    paragraphs,
    answer,
    [agree, textbox].filter((part) => !!part),
  );
};

export default addAnswer;
