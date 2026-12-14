import { Router } from 'express';

import planLastMinuteChanges from './planLastMinuteChanges';
import planLongTermNotice from './planLongTermNotice';
import planReview from './planReview';
import rulesAndBehaviour from './rulesAndBehaviour';

const decisionMakingRoutes = (router: Router) => {
  planLastMinuteChanges(router);
  planLongTermNotice(router);
  planReview(router);
  rulesAndBehaviour(router);
};

export default decisionMakingRoutes;
