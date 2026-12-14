import { JSDOM } from 'jsdom';
import request from 'supertest';

import FORM_STEPS from '../constants/formSteps';
import paths from '../constants/paths';
import devSeedData from '../dev/seedData';
import testAppSetup from '../test-utils/testAppSetup';
import { sessionMock } from '../test-utils/testMocks';

const app = testAppSetup();

describe(paths.CHILDREN_SAFETY_CHECK, () => {
  describe.each(['get', 'post'] as const)('%s', (method) => {
    it('should seed the debug session and redirect to the html download', async () => {
      const response = await request(app)[method](paths.CHILDREN_SAFETY_CHECK).expect(302);

      expect(response.headers.location).toBe(paths.DOWNLOAD_HTML);
      expect(sessionMock.numberOfChildren).toBe(devSeedData.numberOfChildren);
      expect(sessionMock.namesOfChildren).toEqual(devSeedData.namesOfChildren);
      expect(sessionMock.initialAdultName).toBe(devSeedData.initialAdultName);
      expect(sessionMock.decisionMaking?.rulesAndBehaviour).toEqual(devSeedData.decisionMaking?.rulesAndBehaviour);
      expect(sessionMock.completedSteps).toEqual(Object.values(FORM_STEPS));
      expect(sessionMock.pageHistory).toEqual([paths.START]);
    });
  });
});

describe(`GET ${paths.CHILDREN_NOT_SAFE}`, () => {
  it('should render not safe page', () => {
    return request(app)
      .get(paths.CHILDREN_NOT_SAFE)
      .expect('Content-Type', /html/)
      .expect((response) => {
        expect(response.text).toContain('Getting help');
      });
  });

  it('should render the may not be appropriate paragraph', async () => {
    const response = await request(app).get(paths.CHILDREN_NOT_SAFE).expect('Content-Type', /html/);
    const dom = new JSDOM(response.text);

    expect(dom.window.document.body).toHaveTextContent(
      "It may not be appropriate to make child arrangements if there's any risk of harm to the children.",
    );
  });
});
