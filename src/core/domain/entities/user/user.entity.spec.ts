import { User } from './user.entity';

describe('User entity', () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  it('assigns provided properties and preserves extras', () => {
    const u = new User({ id: 'u1', username: 'alice', password: 'secret', role: 'admin' } as any);
    expect(u.id).toBe('u1');
    expect(u.username).toBe('alice');
    expect(u.password).toBe('secret');
    expect((u as any).role).toBe('admin');
  });

  it('allows missing fields (are undefined) and still constructs', () => {
    const u = new User({ username: 'bob' } as any);
    expect(u.id).toBeUndefined();
    expect(u.username).toBe('bob');
    expect(u.password).toBeUndefined();
  });
});