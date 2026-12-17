import { Router } from 'express';

import rulesAndBehaviourRoutes from './rulesAndBehaviour';

const rulesAndBehaviourIndexRoutes = (router: Router) => {
  rulesAndBehaviourRoutes(router);
};

export default rulesAndBehaviourIndexRoutes;