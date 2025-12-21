import { SurveyController } from './survey.controller';
import { SurveysDataUseCase } from '../../../application/use-cases/survey/survey.use-case';

describe('SurveyController', () => {
  let controller: SurveyController;
  let mockUseCase: jest.Mocked<Partial<SurveysDataUseCase>>;

  beforeEach(() => {
    mockUseCase = {
      getAllSurveys: jest.fn(),
      getSurveyById: jest.fn(),
      createSurvey: jest.fn(),
      updateSurvey: jest.fn(),
      deleteSurvey: jest.fn(),
    };
    controller = new SurveyController(mockUseCase as unknown as SurveysDataUseCase);
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('findAll -> should return all surveys', async () => {
    const expected = [{ id: 's1', title: 'T1' }];
    mockUseCase.getAllSurveys!.mockResolvedValue(expected as any);
    await expect(controller.findAll()).resolves.toBe(expected);
    expect(mockUseCase.getAllSurveys).toHaveBeenCalledTimes(1);
  });

  it('findOne -> should return a survey by id', async () => {
    const expected = { id: 's1', title: 'T1' };
    mockUseCase.getSurveyById!.mockResolvedValue(expected as any);
    await expect(controller.findOne('s1')).resolves.toBe(expected);
    expect(mockUseCase.getSurveyById).toHaveBeenCalledWith('s1');
  });

  it('create -> should call createSurvey with dto and return created survey', async () => {
    const dto = { title: 'New', description: 'd' } as any;
    const created = { id: 's2', ...dto };
    mockUseCase.createSurvey!.mockResolvedValue(created as any);
    await expect(controller.create(dto)).resolves.toBe(created);
    expect(mockUseCase.createSurvey).toHaveBeenCalledWith(dto);
  });

  it('update -> should call updateSurvey with id and dto and return updated survey', async () => {
    const dto = { title: 'Updated' } as any;
    const updated = { id: 's1', ...dto };
    mockUseCase.updateSurvey!.mockResolvedValue(updated as any);
    await expect(controller.update('s1', dto)).resolves.toBe(updated);
    expect(mockUseCase.updateSurvey).toHaveBeenCalledWith('s1', dto);
  });

  it('remove -> should call deleteSurvey and return its result', async () => {
    mockUseCase.deleteSurvey!.mockResolvedValue(undefined as any);
    await expect(controller.remove('s1')).resolves.toBeUndefined();
    expect(mockUseCase.deleteSurvey).toHaveBeenCalledWith('s1');
  });

  // error propagation checks
  it('findOne -> should propagate errors from useCase', async () => {
    mockUseCase.getSurveyById!.mockRejectedValue(new Error('boom'));
    await expect(controller.findOne('s1')).rejects.toThrow('boom');
  });

  it('create -> should propagate errors from useCase', async () => {
    mockUseCase.createSurvey!.mockRejectedValue(new Error('boom'));
    await expect(controller.create({} as any)).rejects.toThrow('boom');
  });

  it('update -> should propagate errors from useCase', async () => {
    mockUseCase.updateSurvey!.mockRejectedValue(new Error('boom'));
    await expect(controller.update('s1', {} as any)).rejects.toThrow('boom');
  });

  it('remove -> should propagate errors from useCase', async () => {
    mockUseCase.deleteSurvey!.mockRejectedValue(new Error('boom'));
    await expect(controller.remove('s1')).rejects.toThrow('boom');
  }); 
});