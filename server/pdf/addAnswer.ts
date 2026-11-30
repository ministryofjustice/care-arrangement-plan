import {
  MAIN_TEXT_SIZE,
  NO_SPACE,
  PARAGRAPH_SPACE,
  QUESTION_TITLE_SIZE
} from '../constants/pdfConstants';

import DoYouAgreeComponent from './components/doYouAgree';
import SplittableTextComponent from './components/splittableText';
import TextboxComponent from './components/textbox';
import FontStyles from './fontStyles';
import Pdf from './pdf';

const addAnswer = (
  pdf: Pdf,
  question: string,
  subtext: string | undefined,
  answer: string | undefined,
  disagreeText: string | undefined,
) => {
  if (!answer) return;

  new SplittableTextComponent(
    pdf,
    [
      {
        text: question,
        size: QUESTION_TITLE_SIZE,
        style: FontStyles.BOLD,
        bottomPadding: NO_SPACE,
      },
      subtext
        ? {
            text: subtext,
            size: MAIN_TEXT_SIZE,
            style: FontStyles.NORMAL,
            bottomPadding: PARAGRAPH_SPACE,
          }
        : undefined,
      {
        text: answer,
        size: MAIN_TEXT_SIZE,
        style: FontStyles.NORMAL,
        bottomPadding: PARAGRAPH_SPACE,
        splittable: true,
      },
    ].filter((paragraph) => !!paragraph),
  ).addComponentToDocument();

  if (disagreeText) {
    new DoYouAgreeComponent(pdf, pdf.request.__('sharePlan.yourProposedPlan.doYouAgree')).addComponentToDocument();

    new TextboxComponent(pdf, [
      {
        text: disagreeText,
        size: MAIN_TEXT_SIZE,
        style: FontStyles.NORMAL,
        // Baseline-to-box gap. Leaves a small clearance under descenders, matching the returned form.
        bottomPadding: 3,
      },
    ]).addComponentToDocument();
  }
};

export default addAnswer;
