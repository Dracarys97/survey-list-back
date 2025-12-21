import { InternalServerErrorException } from '@nestjs/common';
import { ResponseDataUseCase } from './response.use-case';
import { CreateResponseDto } from '../../dto/create-response.dto';

describe('ResponseDataUseCase', () => {
  let useCase: ResponseDataUseCase;
  let mockRepo: {
    setItem: jest.Mock;
    getAllItems: jest.Mock;
  };

  beforeEach(() => {
    mockRepo = {
      setItem: jest.fn(),
      getAllItems: jest.fn(),
    };
    useCase = new ResponseDataUseCase(mockRepo as any);
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('saveResponse: should create a Response and call repository.setItem', async () => {
    const dto: CreateResponseDto = { surveyId: 's1', answers: { q1: 'a' } } as any;
    mockRepo.setItem.mockResolvedValue(undefined);

    await expect(useCase.saveResponse(dto)).resolves.toBeUndefined();

    expect(mockRepo.setItem).toHaveBeenCalledTimes(1);
    const [saved, table] = mockRepo.setItem.mock.calls[0];
    expect(table).toBe('responses');
    expect(saved).toEqual(expect.objectContaining({
      surveyId: 's1',
      answers: { q1: 'a' },
      id: expect.any(String),
      createdAt: expect.any(String),
    }));
  });

  it('saveResponse: should throw InternalServerErrorException when repository fails', async () => {
    const dto: CreateResponseDto = { surveyId: 's1', answers: { q1: 'a' } } as any;
    mockRepo.setItem.mockRejectedValue(new Error('boom'));

    await expect(useCase.saveResponse(dto)).rejects.toBeInstanceOf(InternalServerErrorException);
    expect(mockRepo.setItem).toHaveBeenCalled();
  });

  it('getAllResponsesRaw: should return repository items', async () => {
    const items = [
      { id: 'r1', surveyId: 's1', answers: { q1: 'a' }, createdAt: new Date().toISOString() },
      { id: 'r2', surveyId: 's2', answers: { q1: 'b' }, createdAt: new Date().toISOString() },
    ];
    mockRepo.getAllItems.mockResolvedValue(items);

    await expect(useCase.getAllResponsesRaw()).resolves.toBe(items);
    expect(mockRepo.getAllItems).toHaveBeenCalledWith('responses');
  });

  it('getAllResponsesRaw: should throw InternalServerErrorException when repository fails', async () => {
    mockRepo.getAllItems.mockRejectedValue(new Error('boom'));
    await expect(useCase.getAllResponsesRaw()).rejects.toBeInstanceOf(InternalServerErrorException);
  });

  it('getAllResponsesGrouped: should group responses by surveyId', async () => {
    const items = [
      { id: 'r1', surveyId: 's1', answers: { q1: 'a' }, createdAt: new Date().toISOString() },
      { id: 'r2', surveyId: 's1', answers: { q2: 'b' }, createdAt: new Date().toISOString() },
      { id: 'r3', surveyId: 's2', answers: { q1: 'c' }, createdAt: new Date().toISOString() },
    ];
    mockRepo.getAllItems.mockResolvedValue(items);

    const grouped = await useCase.getAllResponsesGrouped();

    expect(grouped).toHaveProperty('s1');
    expect(grouped).toHaveProperty('s2');
    expect(grouped['s1']).toHaveLength(2);
    expect(grouped['s2']).toHaveLength(1);
    // ensure items preserved
    expect(grouped['s1'][0]).toEqual(expect.objectContaining({ id: 'r1' }));
  });

  it('getAllResponsesGrouped: should throw InternalServerErrorException when underlying fetch fails', async () => {
    mockRepo.getAllItems.mockRejectedValue(new Error('boom'));
    await expect(useCase.getAllResponsesGrouped()).rejects.toBeInstanceOf(InternalServerErrorException);
  });
});