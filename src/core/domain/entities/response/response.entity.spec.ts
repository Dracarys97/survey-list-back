import { Response } from './response.entity';
const crypto = require('crypto');

describe('Response entity', () => {
  let randomMock: jest.SpyInstance;

  beforeEach(() => {
    randomMock = jest.spyOn(crypto, 'randomUUID').mockReturnValue('fixed-uuid');
  });

  afterEach(() => {
    randomMock.mockRestore();
    jest.resetAllMocks();
  });

  it('should use provided props and generate id/createdAt when missing', () => {
    const r = new Response({ surveyId: 's1', answers: { q1: 'a' } });
    expect(r.id).toBe('fixed-uuid');
    expect(r.surveyId).toBe('s1');
    expect(r.answers).toEqual({ q1: 'a' });
    expect(typeof r.createdAt).toBe('string');
  });

  it('should preserve provided id and createdAt', () => {
    const r = new Response({ id: 'custom-id', createdAt: '2020-01-01T00:00:00.000Z', surveyId: 's2', answers: {} });
    expect(r.id).toBe('custom-id');
    expect(r.createdAt).toBe('2020-01-01T00:00:00.000Z');
  });
});