import { SurveysDataUseCase } from './survey.use-case';
import { Survey } from 'src/core/domain/entities/survey/survey.entity';

describe('SurveysDataUseCase', () => {
  let useCase: SurveysDataUseCase;
  let mockRepo: {
    getAllItems: jest.Mock;
    setItem: jest.Mock;
    getItemById: jest.Mock;
    deleteItemById: jest.Mock;
  };
  const crypto = require('crypto');
  let randomSpy: jest.SpyInstance;

  beforeEach(() => {
    mockRepo = {
      getAllItems: jest.fn(),
      setItem: jest.fn(),
      getItemById: jest.fn(),
      deleteItemById: jest.fn(),
    };
    useCase = new SurveysDataUseCase(mockRepo as any);
    // deterministic ids for tests
    randomSpy = jest.spyOn(crypto, 'randomUUID').mockReturnValue('fixed-uuid');
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.resetAllMocks();
  });

  it('getAllSurveys -> should return all surveys from repo', async () => {
    const surveys: Survey[] = [{ id: 's1', title: 't', description: 'd', questions: [] }];
    mockRepo.getAllItems.mockResolvedValue(surveys);
    await expect(useCase.getAllSurveys()).resolves.toBe(surveys);
    expect(mockRepo.getAllItems).toHaveBeenCalledWith('surveys');
  });

  it('createSurvey -> should build survey with generated ids and call setItem', async () => {
    const dto = {
      title: 'New',
      description: 'Desc',
      questions: [{ text: 'q1', options: ['a'] }, { text: 'q2', options: ['b'] }],
    } as any;
    mockRepo.setItem.mockResolvedValue(undefined);
    const created = await useCase.createSurvey(dto);
    expect(created.id).toBe('fixed-uuid');
    expect(Array.isArray(created.questions)).toBe(true);
    expect(created.questions[0].id).toBe('fixed-uuid'); // deterministic due to mock
    expect(mockRepo.setItem).toHaveBeenCalledWith(expect.objectContaining({
      id: 'fixed-uuid',
      title: 'New',
    }), 'surveys');
  });

  it('getSurveyById -> should return survey when repo returns it', async () => {
    const s: Survey = { id: 's1', title: 't', description: 'd', questions: [] };
    mockRepo.getItemById.mockResolvedValue(s);
    await expect(useCase.getSurveyById('s1')).resolves.toBe(s);
    expect(mockRepo.getItemById).toHaveBeenCalledWith('s1', 'surveys');
  });

  it('updateSurvey -> should throw when survey not found', async () => {
    mockRepo.getItemById.mockResolvedValue(null);
    await expect(useCase.updateSurvey('nope', { title: 'x' } as any)).rejects.toThrow(
      'Survey with id nope not found'
    );
    expect(mockRepo.getItemById).toHaveBeenCalledWith('nope', 'surveys');
  });

  it('updateSurvey -> should merge fields and persist updated survey', async () => {
    const existing: Survey = {
      id: 's1',
      title: 'old',
      description: 'olddesc',
      questions: [{ id: 'q1', text: 'oldq', options: ['o'] }],
    } as any;
    mockRepo.getItemById.mockResolvedValue(existing);
    mockRepo.setItem.mockResolvedValue(undefined);

    const dto = {
      title: 'newTitle',
      questions: [{ text: 'newQ', options: ['x'] }, { id: 'q1', text: 'updated', options: ['o2'] }],
    } as any;

    const updated = await useCase.updateSurvey('s1', dto);
    expect(updated.title).toBe('newTitle');
    // questions length should match provided mapping
    expect(updated.questions).toHaveLength(2);
    // new question should get generated id (fixed by mock)
    expect(updated.questions[0].id).toBe('fixed-uuid');
    expect(mockRepo.setItem).toHaveBeenCalledWith(expect.objectContaining({
      id: 's1',
      title: 'newTitle',
    }), 'surveys');
  });

  it('deleteSurvey -> should call repo.deleteItemById', async () => {
    mockRepo.deleteItemById.mockResolvedValue(undefined);
    await expect(useCase.deleteSurvey('s1')).resolves.toBeUndefined();
    expect(mockRepo.deleteItemById).toHaveBeenCalledWith('s1', 'surveys');
  });
   it('updates only the title when dto.title provided (questions unchanged)', async () => {
    const existing: Survey = {
      id: 's1',
      title: 'oldTitle',
      description: 'oldDesc',
      questions: [{ id: 'q1', text: 'Q1', options: ['a'] }],
    } as any;
    mockRepo.getItemById.mockResolvedValue(existing);
    mockRepo.setItem.mockResolvedValue(undefined);

    const dto: any = { title: 'newTitle' };
    const updated = await useCase.updateSurvey('s1', dto);

    expect(updated.title).toBe('newTitle');
    expect(updated.description).toBe('oldDesc');
    expect(updated.questions).toBe(existing.questions);
    expect(mockRepo.setItem).toHaveBeenCalledWith(expect.objectContaining({ id: 's1', title: 'newTitle' }), 'surveys');
  });

  it('updates only the description when dto.description provided', async () => {
    const existing: Survey = {
      id: 's2',
      title: 't',
      description: 'old',
      questions: [],
    } as any;
    mockRepo.getItemById.mockResolvedValue(existing);
    mockRepo.setItem.mockResolvedValue(undefined);

    const dto: any = { description: 'newDesc' };
    const updated = await useCase.updateSurvey('s2', dto);

    expect(updated.description).toBe('newDesc');
    expect(updated.title).toBe('t');
    expect(mockRepo.setItem).toHaveBeenCalled();
  });

  it('replaces questions when dto.questions provided: preserves ids when present and generates when missing', async () => {
    const existing: Survey = {
      id: 's3',
      title: 't',
      description: 'd',
      questions: [{ id: 'q1', text: 'old', options: ['o'] }],
    } as any;
    mockRepo.getItemById.mockResolvedValue(existing);
    mockRepo.setItem.mockResolvedValue(undefined);

    // arrange randomUUID to return a deterministic new id for the new question
    randomSpy.mockReturnValueOnce('new-q-uuid');

    const dto: any = {
      questions: [
        { id: 'q1', text: 'updated', options: ['o2'] }, // should keep id 'q1'
        { text: 'newQ', options: ['n'] }, // should get 'new-q-uuid'
      ],
    };

    const updated = await useCase.updateSurvey('s3', dto);

    expect(updated.questions).toHaveLength(2);
    expect(updated.questions[0].id).toBe('q1');
    expect(updated.questions[0].text).toBe('updated');
    expect(updated.questions[1].id).toBe('new-q-uuid');
    expect(updated.questions[1].text).toBe('newQ');

    expect(mockRepo.setItem).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 's3',
        questions: expect.any(Array),
      }),
      'surveys',
    );
  });

  it('sets questions to empty array when dto.questions is []', async () => {
    const existing: Survey = {
      id: 's4',
      title: 't',
      description: 'd',
      questions: [{ id: 'q1', text: 'Q1', options: ['a'] }],
    } as any;
    mockRepo.getItemById.mockResolvedValue(existing);
    mockRepo.setItem.mockResolvedValue(undefined);

    const dto: any = { questions: [] };

    const updated = await useCase.updateSurvey('s4', dto);

    expect(Array.isArray(updated.questions)).toBe(true);
    expect(updated.questions).toHaveLength(0);
    expect(mockRepo.setItem).toHaveBeenCalled();
  });

  it('throws when survey does not exist', async () => {
    mockRepo.getItemById.mockResolvedValue(null);
    await expect(useCase.updateSurvey('missing', {} as any)).rejects.toThrow('Survey with id missing not found');
  });
});