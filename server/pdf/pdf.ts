import fs from 'fs';

import { Request } from 'express';
import { jsPDF } from 'jspdf';

import { Paragraph, Text, TextRun } from '../@types/pdf';
import {
  ADDITIONAL_SUB_HEADING_SIZE,
  FONT,
  FOOTER_HEIGHT,
  HEADER_HEIGHT,
  HEADING_SIZE,
  INSET_BAR_WIDTH,
  INSET_TEXT_GAP,
  LINE_HEIGHT_RATIO,
  MARGIN_WIDTH,
  MM_PER_POINT,
} from '../constants/pdfConstants';
import logger from '../logging/logger';
import getAssetPath from '../utils/getAssetPath';

import FontStyles from './fontStyles';

const SUPPORT_BOX_WIDTH = 50;
const SUPPORT_BOX_GAP = 25;

type SupportToken = {
  text: string;
  style: FontStyles;
  underline?: boolean;
  email?: string;
};

type LinkCopy = {
  text: string;
  href: string;
};

export const getLinkCopies = (value: string): LinkCopy[] => {
  const pattern = /(?:https?:\/\/|www\.)\S+|[^\s@]+@[^\s@]+\.[^\s@]+/g;

  return [...value.matchAll(pattern)].map((match) => {
    const text = match[0].replace(/^[(|<|&lt;]+|[.|,|)|\n|&gt;]+$/g, '');
    if (text.startsWith('www.')) {
      return { text, href: `https://${text}` };
    }
    if (!text.startsWith('http') && text.includes('@')) {
      return { text, href: `mailto:${text}` };
    }
    return { text, href: text };
  });
};

class Pdf {
  public readonly document: jsPDF;
  public readonly request: Request;
  private contentWidth: number;

  public currentY = HEADER_HEIGHT;

  public get maxPageWidth() {
    return this.contentWidth;
  }

  constructor(autoPrint: boolean, request: Request) {
    this.request = request;
    // @ts-expect-error There is an error into the jsPDF type declaration.
    this.document = new jsPDF({ lineHeight: LINE_HEIGHT_RATIO });
    this.document.allowFsRead = [getAssetPath('fonts/') + '*'];
    this.contentWidth = this.document.internal.pageSize.getWidth() - 2 * MARGIN_WIDTH;
    this.setupFonts();
    // Set document title for proper filename when printing/downloading
    this.document.setProperties({
      title: request.__('pdf.name'),
    });
    if (autoPrint) this.document.autoPrint();
  }

  public toArrayBuffer() {
    return this.document.output('arraybuffer');
  }

  public addFooterToEveryPage() {
    for (let pageNumber = 1; pageNumber <= this.document.getNumberOfPages(); pageNumber++) {
      this.document.setPage(pageNumber);
      this.addFooterToPage(pageNumber);
    }
  }

  private setupFonts() {
    this.document.addFileToVFS(
      'bold-b542beb274-v2.ttf',
      fs.readFileSync(getAssetPath('fonts/bold-b542beb274-v2.ttf')).toString('base64'),
    );
    this.document.addFont('bold-b542beb274-v2.ttf', FONT, FontStyles.BOLD);
    this.document.addFileToVFS(
      'light-94a07e06a1-v2.ttf',
      fs.readFileSync(getAssetPath('fonts/light-94a07e06a1-v2.ttf')).toString('base64'),
    );
    this.document.addFont('light-94a07e06a1-v2.ttf', FONT, FontStyles.NORMAL);
    this.document.addFont('light-94a07e06a1-v2.ttf', FONT, FontStyles.ITALIC);
  }

  public addRecipientDocumentLabel() {
    const pageWidth = this.document.internal.pageSize.getWidth();
    const size = ADDITIONAL_SUB_HEADING_SIZE;
    const lineHeight = size * 1.5 * MM_PER_POINT;
    const lines = this.request.__('sharePlan.recipientDocument').split('\n');
    const firstBaseline = 19;

    this.document.setFont(FONT, FontStyles.BOLD).setFontSize(size);
    lines.forEach((line, index) => {
      this.document.text(line, pageWidth - MARGIN_WIDTH, firstBaseline + lineHeight * index, { align: 'right' });
    });

    // The title paragraph adds one line of leading before its baseline.
    // Leave a gap under both lines, matching the returned-form first page.
    const lastBaseline = firstBaseline + lineHeight * (lines.length - 1);
    const titleLineHeight = HEADING_SIZE * LINE_HEIGHT_RATIO * MM_PER_POINT;
    const titleCapHeight = HEADING_SIZE * 0.72 * MM_PER_POINT;
    const gapBelowLabel = 10.5;
    this.currentY = lastBaseline + gapBelowLabel + titleCapHeight - titleLineHeight;
  }

  private addFooterToPage(pageNumber: number) {
    const pageCountText = this.request.__('pdf.pageCount', {
      currentPage: pageNumber.toString(),
      totalPages: this.document.getNumberOfPages().toString(),
    });

    const extraFooterText = this.request.__('pdf.everyPageReminder') || '';

    const pageWidth = this.document.internal.pageSize.getWidth();
    const pageHeight = this.document.internal.pageSize.getHeight();
    const footerY = pageHeight - MARGIN_WIDTH;
    const footerRuleOffset = 6;

    // Draw a horizontal line above the footer
    this.document.setDrawColor(0, 0, 0);
    this.document.setLineWidth(0.5);
    this.document.line(MARGIN_WIDTH, footerY - footerRuleOffset, pageWidth - MARGIN_WIDTH, footerY - footerRuleOffset);

    // Draw centered, bold extra text if present
    if (extraFooterText) {
      this.document
        .setFont(FONT, FontStyles.BOLD)
        .setFontSize(10)
        .text(extraFooterText, pageWidth / 2, footerY, { align: 'center' });
    }

    // Draw right-aligned page count on the same baseline (normal weight)
    this.document
      .setFont(FONT, FontStyles.NORMAL)
      .setFontSize(10)
      .text(pageCountText, pageWidth - MARGIN_WIDTH, footerY, { align: 'right' });
  }

  public restoreContentWidth() {
    this.contentWidth = this.document.internal.pageSize.getWidth() - 2 * MARGIN_WIDTH;
  }

  public reserveSupportColumn() {
    this.contentWidth = this.supportColumnWidth();
  }

  public addSupportBox(contact: string, unableToAssist: string, top = this.currentY) {
    const boxWidth = SUPPORT_BOX_WIDTH;
    const padding = 3.5;
    const paragraphGap = 3;
    const size = 10;
    const lineHeight = size * LINE_HEIGHT_RATIO * MM_PER_POINT;
    const innerWidth = boxWidth - padding * 2;
    const fullWidth = this.document.internal.pageSize.getWidth() - 2 * MARGIN_WIDTH;
    const boxX = MARGIN_WIDTH + fullWidth - boxWidth;
    const boxTop = top;

    const contactLines = this.layoutSupportLines(this.supportTokens(contact), innerWidth, size);
    const unableLines = this.layoutSupportLines(
      this.wordsAsTokens(unableToAssist, FontStyles.NORMAL),
      innerWidth,
      size,
    );
    const boxHeight =
      padding + contactLines.length * lineHeight + paragraphGap + unableLines.length * lineHeight + padding;

    this.document.setFillColor(227, 227, 227);
    this.document.rect(boxX, boxTop, boxWidth, boxHeight, 'F');
    this.document.setFillColor(0, 0, 0);

    let textY = boxTop + padding;
    textY = this.drawCenteredSupportLines(contactLines, boxX, boxWidth, textY, size);
    this.drawCenteredSupportLines(unableLines, boxX, boxWidth, textY + paragraphGap, size);

    this.reserveSupportColumn();
    return boxTop + boxHeight;
  }

  private supportColumnWidth() {
    const fullWidth = this.document.internal.pageSize.getWidth() - 2 * MARGIN_WIDTH;
    return fullWidth - SUPPORT_BOX_WIDTH - SUPPORT_BOX_GAP;
  }

  private pendingHeading: Paragraph[] | undefined;

  setPendingHeading(paragraphs: Paragraph[]) {
    this.drawPendingHeading();
    this.pendingHeading = paragraphs;
  }

  pendingHeadingHeight() {
    return (this.pendingHeading ?? []).reduce((total, paragraph) => total + this.getParagraphHeight(paragraph), 0);
  }

  // A section heading is held until the question under it is placed, so the heading
  // moves with that question instead of being left at the bottom of the previous page.
  drawPendingHeading() {
    const paragraphs = this.pendingHeading;
    if (!paragraphs?.length) return;

    this.pendingHeading = undefined;
    const height = paragraphs.reduce((total, paragraph) => total + this.getParagraphHeight(paragraph), 0);
    if (this.currentY > HEADER_HEIGHT && this.heightWillOverflowDocument(height)) {
      this.addPage();
    }
    paragraphs.forEach((paragraph) => this.addParagraph(paragraph));
  }

  // Keep a block that still fits on one page from splitting across the footer.
  // A block already at the top of a page stays there, so a question taller than one
  // page can still break instead of leaving a blank page.
  startOnNextPageIfNeeded(followingHeight: number) {
    const height = this.pendingHeadingHeight() + followingHeight;
    if (this.currentY > HEADER_HEIGHT && this.heightWillOverflowDocument(height)) {
      this.addPage();
    }
  }

  private addPage() {
    this.document.addPage();
    this.currentY = HEADER_HEIGHT;
  }

  heightWillOverflowDocument(height: number) {
    return height + this.currentY > this.document.internal.pageSize.getHeight() - FOOTER_HEIGHT;
  }

  usableContentHeight() {
    return this.document.internal.pageSize.getHeight() - FOOTER_HEIGHT - HEADER_HEIGHT;
  }

  createNewPage() {
    this.drawPendingHeading();
    this.addPage();
  }

  drawBorder(x: number, y: number, xSize: number, ySize: number) {
    this.document.setDrawColor('black');
    this.document.setLineWidth(0.5);
    this.document.rect(x - 0.3, y - 0.3, xSize + 0.6, ySize + 0.6);
  }

  splitParagraph({ text, size, style }: Text, width = this.maxPageWidth): string[] {
    this.document.setFontSize(size).setFont(FONT, style);
    return this.document.splitTextToSize(text, width);
  }

  getParagraphHeight({ text, size, style, bottomPadding, topPadding = 0, inset, segments }: Paragraph) {
    const lineCount = segments
      ? this.layoutMixedLines(segments, size, this.paragraphWidth(inset)).length
      : this.splitParagraph({ text, size, style }, this.paragraphWidth(inset)).length;
    return size * LINE_HEIGHT_RATIO * lineCount * MM_PER_POINT + topPadding + bottomPadding;
  }

  getTextWidth({ text, size, style }: Text) {
    this.document.setFontSize(size).setFont(FONT, style);
    return this.document.getTextWidth(text);
  }

  addText({
    text,
    x,
    y,
    size,
    style,
  }: {
    text: string | string[];
    x: number;
    y: number;
    size: number;
    style: FontStyles;
  }) {
    this.document.setFontSize(size).setFont(FONT, style);
    if (style !== FontStyles.ITALIC) {
      this.document.text(text, x, y);
      return;
    }

    // Transport has no italic face, so shear the upright glyphs. jsPDF only applies a
    // matrix passed as options.angle; a Matrix in the transform argument is ignored
    // unless advanced API mode is on, and one passed as the options argument throws.
    // It then combines that matrix with the line position, which would also slide the
    // line sideways, so each line cancels that shift and stays on the same left edge.
    const skew = Math.tan((12 * Math.PI) / 180);
    const scaleFactor = this.document.internal.scaleFactor;
    const pageHeight = this.document.internal.pageSize.getHeight() * scaleFactor;
    const lines = Array.isArray(text) ? text : [text];
    const lineHeight = size * LINE_HEIGHT_RATIO * MM_PER_POINT;
    lines.forEach((line, index) => {
      const lineY = y + index * lineHeight;
      const pdfY = pageHeight - lineY * scaleFactor;
      const matrix = this.document.Matrix(1, 0, skew, 1, -pdfY * skew, 0);
      this.document.text(line, x, lineY, { angle: matrix });
    });
  }

  private wordsAsTokens(text: string, style: FontStyles): SupportToken[] {
    return text
      .split(/(\s+)/)
      .filter((part) => part.length > 0)
      .map((part) => ({ text: part, style }));
  }

  private supportTokens(text: string): SupportToken[] {
    const match = text.match(/[^\s@]+@[^\s@]+\.[^\s@]+/);
    if (!match || match.index === undefined) return this.wordsAsTokens(text, FontStyles.NORMAL);

    const email = match[0];
    const at = email.indexOf('@');
    return [
      ...this.wordsAsTokens(text.slice(0, match.index), FontStyles.NORMAL),
      { text: email.slice(0, at + 1), style: FontStyles.BOLD, underline: true, email },
      { text: email.slice(at + 1), style: FontStyles.BOLD, underline: true, email },
      ...this.wordsAsTokens(text.slice(match.index + email.length), FontStyles.NORMAL),
    ];
  }

  private layoutSupportLines(tokens: SupportToken[], maxWidth: number, size: number) {
    const lines: SupportToken[][] = [];
    let line: SupportToken[] = [];
    let lineWidth = 0;

    tokens.forEach((token) => {
      const width = this.getTextWidth({ text: token.text, size, style: token.style });
      const isSpace = /^\s+$/.test(token.text);
      if (line.length > 0 && lineWidth + width > maxWidth) {
        lines.push(line);
        line = [];
        lineWidth = 0;
        if (isSpace) return;
      }
      line.push(token);
      lineWidth += width;
    });

    if (line.length > 0) lines.push(line);
    return lines;
  }

  private drawCenteredSupportLines(lines: SupportToken[][], boxX: number, boxWidth: number, top: number, size: number) {
    const lineHeight = size * LINE_HEIGHT_RATIO * MM_PER_POINT;
    let y = top;

    lines.forEach((line) => {
      y += lineHeight;
      const widths = line.map((token) => this.getTextWidth({ text: token.text, size, style: token.style }));
      const lineWidth = widths.reduce((sum, width) => sum + width, 0);
      let x = boxX + (boxWidth - lineWidth) / 2;

      line.forEach((token, index) => {
        this.document.setFont(FONT, token.style).setFontSize(size);
        if (token.underline && token.email) {
          this.document.textWithLink(token.text, x, y, { url: `mailto:${token.email}` });
          this.document.setDrawColor(0, 0, 0);
          this.document.setLineWidth(0.2);
          this.document.line(x, y + 0.5, x + widths[index], y + 0.5);
        } else {
          this.document.text(token.text, x, y);
        }
        x += widths[index];
      });
    });

    return y;
  }

  private layoutMixedLines(segments: TextRun[], size: number, maxWidth: number) {
    const tokens = segments.flatMap((segment) =>
      this.wordsAsTokens(segment.text, segment.style).map((token) =>
        segment.underline ? { ...token, underline: true } : token,
      ),
    );
    return this.layoutSupportLines(tokens, maxWidth, size);
  }

  private drawMixedParagraph(segments: TextRun[], size: number, bottomPadding: number, inset?: boolean) {
    const lines = this.layoutMixedLines(segments, size, this.paragraphWidth(inset));
    const lineHeight = size * LINE_HEIGHT_RATIO * MM_PER_POINT;
    const left = inset ? MARGIN_WIDTH + INSET_BAR_WIDTH + INSET_TEXT_GAP : MARGIN_WIDTH;

    if (inset) this.drawInsetBar(this.currentY, size, lines.length);

    lines.forEach((line) => {
      this.currentY += lineHeight;
      let x = left;
      line.forEach((token) => {
        const width = this.getTextWidth({ text: token.text, size, style: token.style });
        this.addText({ text: token.text, x, y: this.currentY, size, style: token.style });
        if (token.underline) {
          this.underlineLink(x, this.currentY, width);
        }
        x += width;
      });
    });

    this.currentY += bottomPadding;
  }

  private paragraphWidth(inset?: boolean) {
    return inset ? this.maxPageWidth - INSET_BAR_WIDTH - INSET_TEXT_GAP : this.maxPageWidth;
  }

  private drawInsetBar(top: number, size: number, lineCount: number) {
    const lineHeight = size * LINE_HEIGHT_RATIO * MM_PER_POINT;
    const fontHeight = size * MM_PER_POINT;
    const firstBaseline = top + lineHeight;
    const lastBaseline = top + lineCount * lineHeight;
    const barTop = firstBaseline - fontHeight * 0.9;
    const barBottom = lastBaseline + fontHeight * 0.25;

    this.document.setFillColor(178, 180, 182);
    this.document.rect(MARGIN_WIDTH, barTop, INSET_BAR_WIDTH, barBottom - barTop, 'F');
    this.document.setFillColor(0, 0, 0);
  }

  private underlineLink(x: number, baseline: number, width: number) {
    this.document.setDrawColor(0, 0, 0);
    this.document.setLineWidth(0.3);
    this.document.line(x, baseline + 0.7, x + width, baseline + 0.7);
  }

  drawLinkedLine(
    line: string,
    x: number,
    y: number,
    size: number,
    style: FontStyles,
    links: LinkCopy[],
    startedLink?: LinkCopy,
  ) {
    let currentX = x;
    let started = startedLink;
    this.document.setFontSize(size).setFont(FONT, style);

    line
      .trim()
      .split(/(\s+)/)
      .forEach((word) => {
        const nextLink = links[0];
        const matches = RegExp(/^(\(|<|&lt;)?(.*?)(\.|,|\)|\n|&gt;)?$/).exec(word);
        const leadingPunctuation = matches?.[1] || '';
        const wordWithoutPunctuation = matches?.[2] ?? '';
        const trailingPunctuation = matches?.[3] || '';

        if (leadingPunctuation) {
          this.document.text(leadingPunctuation, currentX, y);
          currentX += this.getTextWidth({ text: leadingPunctuation, size, style });
        }

        const looksLikeLinkStart =
          /^(https?:\/\/|www\.)/.test(wordWithoutPunctuation) || wordWithoutPunctuation.includes('@');
        const beginsLink = Boolean(
          wordWithoutPunctuation && looksLikeLinkStart && !started && nextLink?.text.startsWith(wordWithoutPunctuation),
        );
        const continuesLink = Boolean(wordWithoutPunctuation && started?.text.startsWith(wordWithoutPunctuation));
        const activeLink = beginsLink ? nextLink : continuesLink ? started : undefined;
        const width = this.getTextWidth({ text: wordWithoutPunctuation, size, style });

        if (activeLink) {
          this.document.textWithLink(wordWithoutPunctuation, currentX, y, { url: activeLink.href });
          this.underlineLink(currentX, y, width);
          const rest = activeLink.text.slice(wordWithoutPunctuation.length);
          started = rest.length === 0 ? undefined : { text: rest, href: activeLink.href };
          if (rest.length === 0) links.shift();
        } else if (wordWithoutPunctuation) {
          this.document.text(wordWithoutPunctuation, currentX, y);
        }
        currentX += width;

        if (trailingPunctuation) {
          this.document.text(trailingPunctuation, currentX, y);
          currentX += this.getTextWidth({ text: trailingPunctuation, size, style });
        }
      });

    return started;
  }

  private addUrlizedParagraph(
    {
      text,
      size,
      style,
    }: {
      text: string[];
      size: number;
      style: FontStyles;
    },
    links: LinkCopy[],
    left = MARGIN_WIDTH,
  ) {
    let startedLink: LinkCopy | undefined;

    text.forEach((line) => {
      this.currentY += size * LINE_HEIGHT_RATIO * MM_PER_POINT;
      startedLink = this.drawLinkedLine(line, left, this.currentY, size, style, links, startedLink);
    });
  }

  addParagraph({ text, size, style, bottomPadding, topPadding, urlize, inset, segments }: Paragraph) {
    if (topPadding) this.currentY += topPadding;

    if (segments) {
      this.drawMixedParagraph(segments, size, bottomPadding, inset);
      return;
    }

    // The first line of text goes above the current y value, so add a single line of spacing to make the paragraph
    // behave the same as all other components we add
    const textLines = this.splitParagraph({ text, size, style }, this.paragraphWidth(inset));
    const blockTop = this.currentY;
    const left = inset ? MARGIN_WIDTH + INSET_BAR_WIDTH + INSET_TEXT_GAP : MARGIN_WIDTH;

    if (inset) this.drawInsetBar(blockTop, size, textLines.length);

    const links = getLinkCopies(text);
    if (urlize || links.length > 0) {
      this.addUrlizedParagraph({ text: textLines, size, style }, links, left);

      if (links.length !== 0) {
        logger.error('URL was not linked in PDF. URL missed: ' + links.map((link) => link.text));
      }
    } else {
      this.currentY += size * LINE_HEIGHT_RATIO * MM_PER_POINT;
      this.addText({ text: textLines, x: left, y: this.currentY, size, style });
      this.currentY += size * LINE_HEIGHT_RATIO * (textLines.length - 1) * MM_PER_POINT;
    }

    this.currentY += bottomPadding;
  }
}

export default Pdf;
