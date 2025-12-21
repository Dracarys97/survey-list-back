import { Survey } from './survey.entity';
import { Question } from '../question/question.entity';

describe('Survey entity', () => {
  let randomMock: jest.SpyInstance;

  beforeEach(() => {
    randomMock = jest.spyOn(require('crypto'), 'randomUUID').mockReturnValue('fixed-uuid');
  });

  afterEach(() => {
    randomMock.mockRestore();
    jest.resetAllMocks();
  });

  it('generates an id and assigns title/description when created without questions', () => {
    const s = new Survey('My Survey', 'Desc');
    expect(s.id).toBe('fixed-uuid');
    expect(s.title).toBe('My Survey');
    expect(s.description).toBe('Desc');
    expect(Array.isArray(s.questions)).toBe(true);
    expect(s.questions).toHaveLength(0);
  });

  it('preserves provided questions array and their properties', () => {
    const q1 = new Question({ id: 'q-1', text: 'Q1', options: ['a'] });
    const q2 = new Question({ text: 'Q2', options: ['b'] });
    const s = new Survey('S', undefined, [q1, q2]);
    expect(s.questions).toHaveLength(2);
    expect(s.questions[0].id).toBe('q-1');
    expect(s.questions[0].text).toBe('Q1');
    expect(s.questions[1].id).toBe('fixed-uuid');
  });
}); 