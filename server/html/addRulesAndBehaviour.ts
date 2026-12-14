import { Request } from 'express';

import { rulesAndBehaviour } from '../utils/formattedAnswersForPdf';
import { childrenReference } from '../utils/sessionHelpers';

import { escapeHtmlText, getNextQuestionNumber } from './addAnswer';

const addRulesAndBehaviour = (request: Request): string => {
  const answer = rulesAndBehaviour(request);

  if (!answer) {
    return '';
  }

  const questionNumber = getNextQuestionNumber();
  const radioName = `question-${questionNumber}`;
  const textareaId = `notes-${questionNumber}`;
  const childName = childrenReference(request);

  let html = '<section id="rules-and-behaviour" aria-labelledby="rules-and-behaviour-heading">\n';
  html += '<div class="answer-section">\n';
  html += `  <h1 class="section-heading-title">${escapeHtmlText(request.__('sharePlan.rulesAndBehaviour.sectionTitle'))}</h1>\n`;
  html += `  <h2 class="section-heading" id="rules-and-behaviour-heading">${escapeHtmlText(request.__('sharePlan.rulesAndBehaviour.title'))}</h2>\n`;
  html += `  <h3>${escapeHtmlText(request.__('decisionMaking.rulesAndBehaviour.title', { childName }))}</h3>\n`;
  html += `  <p class="answer">${escapeHtmlText(answer)}</p>\n`;
  html += `  <div class="do-you-agree">\n`;
  html += `    <p>${escapeHtmlText(request.__('sharePlan.yourProposedPlan.doYouAgree'))}</p>\n`;
  html += `    <div class="do-you-agree-options">\n`;
  html += `      <label>\n`;
  html += `        <input type="radio" name="${radioName}" value="yes">\n`;
  html += `        <span>${escapeHtmlText(request.__('yes'))}</span>\n`;
  html += `      </label>\n`;
  html += `      <label>\n`;
  html += `        <input type="radio" name="${radioName}" value="no">\n`;
  html += `        <span>${escapeHtmlText(request.__('no'))}</span>\n`;
  html += `      </label>\n`;
  html += `    </div>\n`;
  html += `  </div>\n`;
  html += `  <div class="text-box">\n`;
  html += `    <p>${escapeHtmlText(request.__('sharePlan.yourProposedPlan.doNotAgree.rulesAndBehaviour'))}</p>\n`;
  html += `    <textarea class="user-input-area" id="${textareaId}" aria-label="${escapeHtmlText(request.__('sharePlan.yourProposedPlan.doNotAgree.rulesAndBehaviour'))}"></textarea>\n`;
  html += `  </div>\n`;
  html += '</div>\n';
  html += '</section>\n\n';

  return html;
};

export default addRulesAndBehaviour;