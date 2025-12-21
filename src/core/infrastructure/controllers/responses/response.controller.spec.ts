import { UnauthorizedException } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { take } from 'rxjs/operators';
import { ResponseController } from './response.controller';
import { ResponseDataUseCase } from 'src/core/application/use-cases/response/response.use-case';
import { JwtService } from '@nestjs/jwt';

describe('ResponseController', () => {
  let controller: ResponseController;
  let mockUseCase: jest.Mocked<ResponseDataUseCase>;
  let mockJwt: jest.Mocked<JwtService>;

  beforeEach(() => {
    mockUseCase = {
      saveResponse: jest.fn(),
      getAllResponsesRaw: jest.fn(),
      getAllResponsesGrouped: jest.fn(),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as unknown as jest.Mocked<ResponseDataUseCase>;

    mockJwt = {
      sign: jest.fn() as any,
      verify: jest.fn() as any,
    } as unknown as jest.Mocked<JwtService>;

    controller = new ResponseController(mockUseCase, mockJwt);
  });

  afterEach(() => {
    jest.resetAllMocks();
    // in case any test enabled fake timers
    try {
      jest.useRealTimers();
    } catch {}
  });

  it('saveResponse -> should call useCase.saveResponse with surveyId merged', async () => {
    const surveyId = 's1';
    const dto = { answers: { q1: 'a' } } as any;
    const saved = { id: 'r1', surveyId, ...dto };
    mockUseCase.saveResponse.mockResolvedValue(saved as any);

    await expect(controller.saveResponse(surveyId, dto)).resolves.toEqual(saved);
    expect(mockUseCase.saveResponse).toHaveBeenCalledWith({ ...dto, surveyId });
  });

  it('getAllResponses -> should return raw responses', async () => {
    const arr = [{ id: 'r1' }];
    mockUseCase.getAllResponsesRaw.mockResolvedValue(arr as any);
    await expect(controller.getAllResponses()).resolves.toBe(arr);
    expect(mockUseCase.getAllResponsesRaw).toHaveBeenCalledTimes(1);
  });

  it('getAllGroupedResponses -> should return grouped responses', async () => {
    const grouped = [{ surveyId: 's1', responses: [] }];
    mockUseCase.getAllResponsesGrouped.mockResolvedValue(grouped as any);
    await expect(controller.getAllGroupedResponses()).resolves.toBe(grouped);
    expect(mockUseCase.getAllResponsesGrouped).toHaveBeenCalledTimes(1);
  });

  it('getResponsesSSE -> should throw when token missing', () => {
    expect(() => controller.getResponsesSSE({} as any, undefined as any)).toThrow(
      'Token no provisto',
    );
  });

  it('getResponsesSSE -> should throw when token invalid', () => {
    mockJwt.verify.mockImplementation(() => {
      throw new Error('invalid');
    });
    expect(() => controller.getResponsesSSE({} as any, 'bad-token')).toThrow('Token inválido');
    expect(mockJwt.verify).toHaveBeenCalledWith('bad-token');
  });

  it('getResponsesSSE -> should emit data when token valid', async () => {
    const responses = [{ id: 'r1' }, { id: 'r2' }];
    mockJwt.verify.mockImplementation(() => ({}));
    mockUseCase.getAllResponsesRaw.mockResolvedValue(responses as any);

    // enable fake timers so interval emits deterministically
    jest.useFakeTimers();

    const observable = controller.getResponsesSSE({} as any, 'good-token');
    // await first emission
    const promise = firstValueFrom(observable.pipe(take(1)));
    // advance timers to trigger interval first tick
    jest.advanceTimersByTime(3000);
    await expect(promise).resolves.toEqual({ data: responses });

    expect(mockJwt.verify).toHaveBeenCalledWith('good-token');
    expect(mockUseCase.getAllResponsesRaw).toHaveBeenCalled();
    jest.useRealTimers();
  });
});