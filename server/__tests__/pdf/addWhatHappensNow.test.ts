import path from 'path';
import zlib from 'zlib';

import request from 'supertest';

import addWhatHappensNow from '../../pdf/addWhatHappensNow';
import { sessionMock } from '../../test-utils/testMocks';
import testAppSetup, { TEST_PATH } from '../../test-utils/testPdfAppSetup';
import { ensureCurrentPlan } from '../../utils/sessionHelpers';

jest.mock(
  '../../utils/getAssetPath',
  () => (fileName: string) => path.resolve(__dirname, `../../../assets/${fileName}`),
);

const app = testAppSetup(addWhatHappensNow);

const contentStreams = (pdf: Buffer): string => {
  const raw = pdf.toString('latin1');
  const streams: string[] = [];
  const streamPattern = /stream\r?\n([\s\S]*?)\r?\nendstream/g;

  for (let match = streamPattern.exec(raw); match; match = streamPattern.exec(raw)) {
    const data = Buffer.from(match[1], 'latin1');
    try {
      streams.push(zlib.inflateSync(data).toString('latin1'));
    } catch {
      streams.push(data.toString('latin1'));
    }
  }

  return streams.join('\n');
};

describe('addWhatHappensNow', () => {
  test('draws the joint agreement declaration in italic on the same left edge', async () => {
    ensureCurrentPlan(sessionMock).namesOfChildren = ['Amelia', 'Noah'];
    ensureCurrentPlan(sessionMock).initialAdultName = 'Bob';
    const response = await request(app).get(TEST_PATH);
    const content = contentStreams(response.body);
    const shear = Math.tan((12 * Math.PI) / 180);
    const italicLines = content
      .split('\n')
      .map((line) => line.match(/^([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+) Tm$/))
      .filter((match): match is RegExpMatchArray => !!match)
      .filter((match) => Math.abs(Number(match[3]) - shear) < 0.0001);

    const uprightLeftEdge = content.match(/([\d.]+) [\d.]+ Td/)?.[1];

    expect(response.status).toBe(200);
    expect(italicLines.length).toBeGreaterThan(0);
    expect(uprightLeftEdge).toBeDefined();
    italicLines.forEach((match) => {
      expect(Math.abs(Number(match[5]) - Number(uprightLeftEdge))).toBeLessThan(0.01);
    });
  });
});
