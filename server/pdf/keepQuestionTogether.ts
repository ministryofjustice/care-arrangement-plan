import { Paragraph } from '../@types/pdf';
import {
  LINE_HEIGHT_RATIO,
  MAIN_TEXT_SIZE,
  MM_PER_POINT,
  NO_SPACE,
  PARAGRAPH_SPACE
} from '../constants/pdfConstants';

import SplittableTextComponent from './components/splittableText';
import FontStyles from './fontStyles';
import Pdf from './pdf';

type Drawable = {
  measuredHeight: () => number;
  addComponentToDocument: () => void;
};

const answerParagraph = (
  text: string,
  bottomPadding: number,
  splittable: boolean,
): Paragraph & { splittable?: boolean } => ({
  text,
  size: MAIN_TEXT_SIZE,
  style: FontStyles.NORMAL,
  bottomPadding,
  splittable,
});

// How many closing lines of a long answer can sit on one page with the yes/no and comment box.
const suffixLineCount = (pdf: Pdf, lineCount: number, tailHeight: number) => {
  const lineHeight = MAIN_TEXT_SIZE * LINE_HEIGHT_RATIO * MM_PER_POINT;
  let count = lineCount;

  while (count > 0 && lineHeight * count + PARAGRAPH_SPACE + tailHeight > pdf.usableContentHeight()) {
    count -= 1;
  }

  const minimumPrefix = Math.min(3, lineCount);
  return Math.min(count, Math.max(lineCount - minimumPrefix, 0));
};

const keepQuestionTogether = (
  pdf: Pdf,
  paragraphs: Paragraph[],
  answer: string,
  tail: Drawable[],
  components: Drawable[] = [],
) => {
  const answerBlock = new SplittableTextComponent(pdf, [...paragraphs, answerParagraph(answer, PARAGRAPH_SPACE, true)]);
  const tailHeight = tail.reduce((total, part) => total + part.measuredHeight(), 0);
  const leadingHeight = components.reduce((total, part) => total + part.measuredHeight(), 0);
  const blockHeight = leadingHeight + answerBlock.height() + tailHeight;

  pdf.startOnNextPageIfNeeded(blockHeight);
  const fitsOnOnePage = !pdf.heightWillOverflowDocument(pdf.pendingHeadingHeight() + blockHeight);
  pdf.drawPendingHeading();

  if (fitsOnOnePage || tailHeight === 0) {
    components.forEach((part) => part.addComponentToDocument());
    answerBlock.addComponentToDocument();
    tail.forEach((part) => part.addComponentToDocument());
    return;
  }

  const lines = pdf.splitParagraph({ text: answer, size: MAIN_TEXT_SIZE, style: FontStyles.NORMAL });
  const suffixCount = suffixLineCount(pdf, lines.length, tailHeight);

  if (suffixCount === 0) {
    components.forEach((part) => part.addComponentToDocument());
    answerBlock.addComponentToDocument();
    tail.forEach((part) => part.addComponentToDocument());
    return;
  }

  // The answer is taller than a page. Keep its closing lines with the yes/no and comment box
  // so that box is not left on a page by itself.
  components.forEach((part) => part.addComponentToDocument());
  new SplittableTextComponent(pdf, [
    ...paragraphs,
    answerParagraph(lines.slice(0, lines.length - suffixCount).join('\n'), NO_SPACE, true),
  ]).addComponentToDocument();

  const suffix = answerParagraph(lines.slice(lines.length - suffixCount).join('\n'), PARAGRAPH_SPACE, false);
  pdf.startOnNextPageIfNeeded(pdf.getParagraphHeight(suffix) + tailHeight);
  pdf.addParagraph(suffix);
  tail.forEach((part) => part.addComponentToDocument());
};

export default keepQuestionTogether;
