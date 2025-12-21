import { Question } from './question.entity';

describe('Question entity', () => {
  let randomMock: jest.SpyInstance;

  beforeEach(() => {
    randomMock = jest.spyOn(require('crypto'), 'randomUUID').mockReturnValue('fixed-uuid');
  });

  afterEach(() => {
    randomMock.mockRestore();
    jest.resetAllMocks();
  });

  it('generates an id when none is provided and assigns props', () => {
    const q = new Question({ text: 'What?', options: ['a', 'b'] });
    expect(q.id).toBe('fixed-uuid');
    expect(q.text).toBe('What?');
    expect(q.options).toEqual(['a', 'b']);
  });

  it('preserves a provided id and additional properties', () => {
    const q = new Question({ id: 'custom-id', text: 'T', options: [], extra: 'meta' } as any);
    expect(q.id).toBe('custom-id');
    expect((q as any).extra).toBe('meta');
  });
});