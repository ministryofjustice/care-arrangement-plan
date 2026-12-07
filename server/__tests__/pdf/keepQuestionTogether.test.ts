import path from 'path';

import { Request } from 'express';

import { Paragraph } from '../../@types/pdf';
import { FOOTER_HEIGHT, MAIN_TEXT_SIZE } from '../../constants/pdfConstants';
import addAnswer from '../../pdf/addAnswer';
import addHeading from '../../pdf/addHeading';
import FontStyles from '../../pdf/fontStyles';
import Pdf from '../../pdf/pdf';

jest.mock(
  '../../utils/getAssetPath',
  () => (fileName: string) => path.resolve(__dirname, `../../../assets/${fileName}`),
);

const request = {
  __: (key: string) =>
    (
      ({
        'pdf.name': 'Plan',
        'sharePlan.yourProposedPlan.doYouAgree': 'Do you agree?',
        'sharePlan.yourProposedPlan.yes': 'Yes',
        'sharePlan.yourProposedPlan.no': 'No',
      }) as Record<string, string>
    )[key] ?? key,
  session: {},
} as Request;

type DrawnParagraph = { page: number; text: string };

const newPdf = () => {
  const pdf = new Pdf(false, request);
  const drawn: DrawnParagraph[] = [];
  const addParagraph = pdf.addParagraph.bind(pdf);
  pdf.addParagraph = (paragraph) => {
    drawn.push({ page: pdf.document.getNumberOfPages(), text: paragraph.text });
    addParagraph(paragraph);
  };
  return { pdf, drawn };
};

const onPage = (drawn: DrawnParagraph[], page: number, text: string) =>
  drawn.some((paragraph) => paragraph.page === page && paragraph.text.includes(text));

const pageWith = (drawn: DrawnParagraph[], text: string) =>
  drawn.find((paragraph) => paragraph.text.includes(text))?.page;

const fillPageLeaving = (pdf: Pdf, roomMm: number) => {
  const paragraph: Paragraph = {
    text: 'Filler sentence for the page.',
    size: MAIN_TEXT_SIZE,
    style: FontStyles.NORMAL,
    bottomPadding: 1,
  };
  const height = pdf.getParagraphHeight(paragraph);
  const limit = pdf.document.internal.pageSize.getHeight() - FOOTER_HEIGHT - roomMm;

  while (pdf.currentY + height < limit) {
    pdf.addParagraph(paragraph);
  }
};

const question = 'Who will attend school meetings and activities?';
const disagree = 'If you do not agree, suggest who will attend school meetings and activities';

describe('keepQuestionTogether', () => {
  test('keeps a question on the current page when the whole question fits', () => {
    const { pdf, drawn } = newPdf();

    addAnswer(
      pdf,
      question,
      'For example, parents evenings.',
      'Bob suggested this does not need to be decided.',
      disagree,
    );

    expect(pdf.document.getNumberOfPages()).toBe(1);
    expect(onPage(drawn, 1, question)).toBe(true);
    expect(onPage(drawn, 1, 'Do you agree?')).toBe(true);
    expect(onPage(drawn, 1, disagree)).toBe(true);
  });

  test('moves a question that would cross the footer onto the next page', () => {
    const { pdf, drawn } = newPdf();
    fillPageLeaving(pdf, 30);

    addAnswer(
      pdf,
      question,
      'For example, parents evenings.',
      'Bob suggested this does not need to be decided.',
      disagree,
    );

    expect(pdf.document.getNumberOfPages()).toBe(2);
    expect(onPage(drawn, 1, question)).toBe(false);
    expect(onPage(drawn, 2, question)).toBe(true);
    expect(onPage(drawn, 2, 'Do you agree?')).toBe(true);
    expect(onPage(drawn, 2, disagree)).toBe(true);
    expect(onPage(drawn, 2, 'Bob suggested this does not need to be decided.')).toBe(true);
  });

  test('moves the section heading with the first question', () => {
    const { pdf, drawn } = newPdf();
    fillPageLeaving(pdf, 30);

    addHeading(pdf, 'Section 4', 'Education');
    addAnswer(pdf, question, undefined, 'Bob suggested this does not need to be decided.', disagree);

    expect(pdf.document.getNumberOfPages()).toBe(2);
    expect(onPage(drawn, 1, 'Section 4')).toBe(false);
    expect(onPage(drawn, 2, 'Section 4')).toBe(true);
    expect(onPage(drawn, 2, 'Education')).toBe(true);
    expect(onPage(drawn, 2, question)).toBe(true);
    expect(onPage(drawn, 2, disagree)).toBe(true);
  });

  test('keeps a permission reminder that still fits on one page together', () => {
    const { pdf, drawn } = newPdf();
    fillPageLeaving(pdf, 12);
    const reminder =
      'You usually need permission from everyone with parental responsibility before taking a child abroad. ' +
      'Get permission in writing. Having permission in writing provides a record that consent has been given and can help avoid problems or delays when travelling. ' +
      'A reminder about getting permission before taking the children abroad will be included in your child arrangements plan.';

    addAnswer(pdf, 'Permission for taking the children abroad', undefined, reminder, undefined);

    expect(pdf.document.getNumberOfPages()).toBe(2);
    expect(onPage(drawn, 1, 'when travelling.')).toBe(false);
    expect(onPage(drawn, 2, 'Permission for taking the children abroad')).toBe(true);
    expect(onPage(drawn, 2, 'when travelling.')).toBe(true);
  });

  test('keeps the end of an answer that is taller than a page with the disagreement box', () => {
    const { pdf, drawn } = newPdf();
    const title = 'Where will the children spend most of their time?';
    const box = 'If you do not agree, suggest where the children will spend most of their time';

    addAnswer(pdf, title, undefined, `test ${'word '.repeat(1200)}`, box);

    const titlePage = pageWith(drawn, title);
    const boxPage = pageWith(drawn, box);

    expect(titlePage).toBe(1);
    expect(boxPage).toBeGreaterThan(1);
    expect(onPage(drawn, boxPage ?? 0, 'Do you agree?')).toBe(true);
    expect(onPage(drawn, boxPage ?? 0, 'word')).toBe(true);
    expect(onPage(drawn, 1, box)).toBe(false);
    expect(pdf.document.getNumberOfPages()).toBeGreaterThan(1);
  });
});
