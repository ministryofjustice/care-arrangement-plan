import { createHash } from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';

import request from 'supertest';

import { version as packageVersion } from '../../package.json';
import generatePdf from '../../scripts/generatePdf';
import config from '../config';
import paths from '../constants/paths';
import createPdf from '../pdf/createPdf';
import testAppSetup from '../test-utils/testAppSetup';
import { mockNow, sessionMock } from '../test-utils/testMocks';
import paperFormFileName from '../utils/paperFormFileName';

const app = testAppSetup();

// Keep paper forms away from assets/other, which the PDF generator tests also write.
const mockPaperFormDirectory = path.join(os.tmpdir(), 'care-arrangement-plan-paper-forms');

jest.mock('../pdf/createPdf');
jest.mock('../html/createHtmlContent', () => jest.fn().mockReturnValue(''));
jest.mock('../utils/sessionHelpers', () => ({
  ...jest.requireActual('../utils/sessionHelpers'),
  formattedChildrenNames: jest.fn().mockReturnValue(''),
}));
jest.mock('../utils/getAssetPath', () => (fileName: string) => {
  const baseName = path.basename(fileName);
  if (baseName === 'paperForm.pdf' || baseName === 'paperForm-cy.pdf') {
    return path.join(os.tmpdir(), 'care-arrangement-plan-paper-forms', baseName);
  }

  return path.resolve(__dirname, `../../assets/${fileName}`);
});

describe(`GET ${paths.DOWNLOAD_PDF}`, () => {
  test('returns the expected header', () => {
    return request(app)
      .get(paths.DOWNLOAD_PDF)
      .expect('Content-Type', /application\/pdf/)
      .expect('Content-Disposition', 'attachment; filename=Proposed child arrangements plan.pdf');
  });

  test('calls create pdf with autoPrint false', async () => {
    await request(app).get(paths.DOWNLOAD_PDF);

    expect(createPdf).toHaveBeenCalledWith(false, expect.any(Object));
  });
});

describe(`GET ${paths.PRINT_PDF}`, () => {
  test('returns the expected header', () => {
    return request(app)
      .get(paths.PRINT_PDF)
      .expect('Content-Type', /application\/pdf/)
      .expect('Content-Disposition', 'inline; filename=Proposed child arrangements plan.pdf');
  });

  test('calls create pdf with autoPrint false', async () => {
    await request(app).get(paths.PRINT_PDF);

    expect(createPdf).toHaveBeenCalledWith(true, expect.any(Object));
  });
});

describe(`GET ${paths.DOWNLOAD_PAPER_FORM}`, () => {
  beforeAll(() => {
    // Paper form PDFs are gitignored; generate both locales so these tests do not depend on other suites.
    fs.mkdirSync(mockPaperFormDirectory, { recursive: true });
    generatePdf('en');
    generatePdf('cy');
    ['en', 'cy'].forEach((locale) => {
      const fileName = paperFormFileName(locale);
      fs.copyFileSync(
        path.resolve(__dirname, `../../assets/other/${fileName}`),
        path.join(mockPaperFormDirectory, fileName),
      );
    });
  });

  const assertPdfMatchesFile = (responseBody: Buffer, fileName: string) => {
    const responseHash = createHash('sha256').update(responseBody).digest('hex');
    const referenceFile = fs.readFileSync(path.join(mockPaperFormDirectory, fileName));
    const referenceHash = createHash('sha256').update(referenceFile).digest('hex');

    expect(responseHash).toEqual(referenceHash);
  };

  test('returns the English paper form by default', async () => {
    config.includeWelshLanguage = true;
    const paperFormApp = testAppSetup();

    const response = await request(paperFormApp)
      .get(paths.DOWNLOAD_PAPER_FORM)
      .expect('Content-Type', /application\/pdf/)
      .expect('Content-Disposition', 'attachment; filename="Proposed child arrangements plan.pdf"');

    assertPdfMatchesFile(response.body, paperFormFileName('en'));
  });

  test('returns the Welsh paper form when locale is cy', async () => {
    config.includeWelshLanguage = true;
    const paperFormApp = testAppSetup();

    const response = await request(paperFormApp)
      .get(`${paths.DOWNLOAD_PAPER_FORM}?lang=cy`)
      .expect('Content-Type', /application\/pdf/)
      .expect('Content-Disposition', 'attachment; filename="Cynnig cynllun trefniadau plant.pdf"');

    assertPdfMatchesFile(response.body, paperFormFileName('cy'));
  });

  test('returns the Welsh paper form when session language is cy', async () => {
    config.includeWelshLanguage = true;
    sessionMock.lang = 'cy';
    const paperFormApp = testAppSetup();

    const response = await request(paperFormApp)
      .get(paths.DOWNLOAD_PAPER_FORM)
      .expect('Content-Type', /application\/pdf/)
      .expect('Content-Disposition', 'attachment; filename="Cynnig cynllun trefniadau plant.pdf"');

    assertPdfMatchesFile(response.body, paperFormFileName('cy'));
  });

  test('returns the English paper form for an unsupported locale', async () => {
    config.includeWelshLanguage = true;
    sessionMock.lang = '../other';
    const paperFormApp = testAppSetup();

    const response = await request(paperFormApp)
      .get(paths.DOWNLOAD_PAPER_FORM)
      .expect('Content-Type', /application\/pdf/)
      .expect('Content-Disposition', 'attachment; filename="Proposed child arrangements plan.pdf"');

    assertPdfMatchesFile(response.body, paperFormFileName('en'));
  });
});

describe(`GET ${paths.DOWNLOAD_HTML}`, () => {
  test('returns the expected headers', async () => {
    await request(app)
      .get(paths.DOWNLOAD_HTML)
      .expect('Content-Type', /text\/html/)
      .expect('Content-Disposition', /attachment.*\.html/);
  });

  test('includes the version number in the rendered HTML', async () => {
    const response = await request(app).get(paths.DOWNLOAD_HTML);

    expect(response.text).toContain(`v${packageVersion}`);
  });

  test('includes a generated timestamp in the rendered HTML', async () => {
    const expectedTimestamp = mockNow.toLocaleString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const response = await request(app).get(paths.DOWNLOAD_HTML);

    expect(response.text).toContain(expectedTimestamp);
  });
});
