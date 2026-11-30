import { whatWillHappen } from '../utils/formattedAnswersForPdf';

import addAnswer from './addAnswer';
import addHeading from './addHeading';
import Pdf from './pdf';

const addSpecialDays = (pdf: Pdf) => {
  const request = pdf.request;
  const answer = whatWillHappen(request);

  if (!answer) return;

  addHeading(pdf, request.__('sharePlan.specialDays.sectionTitle'), request.__('sharePlan.specialDays.title'));
  addAnswer(
    pdf,
    request.__('sharePlan.specialDays.whatWillHappen.title'),
    request.__('sharePlan.specialDays.whatWillHappen.content'),
    answer,
    request.__('sharePlan.yourProposedPlan.doNotAgree.specialDays.whatWillHappen'),
  );
};

export default addSpecialDays;
