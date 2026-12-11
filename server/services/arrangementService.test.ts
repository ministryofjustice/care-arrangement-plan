import ArrangementRepository, { Arrangement } from '../api/arrangementRepository';

import ArrangementService from './arrangementService';

jest.mock('../api/arrangementRepository');

describe('ArrangementService', () => {
  let service: ArrangementService;
  let repository: jest.Mocked<ArrangementRepository>;

  beforeEach(() => {
    service = new ArrangementService();
    repository = (ArrangementRepository as jest.MockedClass<typeof ArrangementRepository>)
      .mock.instances.at(-1) as jest.Mocked<ArrangementRepository>;
  });

  it('calls createArrangement on the repository when the arrangement id does not exist', async () => {
    const arrangement = { arrangementId: 'arrangement-1' } as Arrangement;
    repository.getArrangement.mockResolvedValueOnce({} as never);
    await service.createArrangement(arrangement);
    expect(repository.getArrangement).toHaveBeenCalledWith('arrangement-1');
    expect(repository.createArrangement).toHaveBeenCalledWith(arrangement);
  });

  it('does not create an arrangement when the arrangement id already exists', async () => {
    const existing = { arrangementId: 'arrangement-1' };
    repository.getArrangement.mockResolvedValueOnce({ Item: existing } as never);
    await expect(service.createArrangement({ arrangementId: 'arrangement-1' } as Arrangement)).resolves.toEqual(existing);
    expect(repository.createArrangement).not.toHaveBeenCalled();
  });

  it('calls getArrangement on the repository', async () => {
    await service.getArrangement('user-1', 'arrangement-1');
    expect(repository.getArrangement).toHaveBeenCalledWith('arrangement-1');
  });
});
