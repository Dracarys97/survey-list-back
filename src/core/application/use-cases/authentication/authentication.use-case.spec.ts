import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthUseCase } from './authentication.use-case';

describe('AuthUseCase', () => {
  let useCase: AuthUseCase;
  let mockRepo: {
    getItemById: jest.Mock;
    setItem: jest.Mock;
  };
  let mockJwt: { sign: jest.Mock };

  beforeEach(() => {
    mockRepo = {
      getItemById: jest.fn(),
      setItem: jest.fn(),
    };
    mockJwt = { sign: jest.fn() };
    useCase = new AuthUseCase(mockRepo as any, mockJwt as any);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.resetAllMocks();
  });

  it('register -> should create user, hash password, save and return token', async () => {
    const dto = { username: 'alice', password: 'pass' };
    mockRepo.getItemById.mockResolvedValue(null);
    (jest.spyOn(bcrypt, 'hash') as unknown as jest.Mock).mockResolvedValue('hashed-pass');
    mockJwt.sign.mockReturnValue('the-token');

    await expect(useCase.register(dto as any)).resolves.toEqual({ token: 'the-token' });

    expect(mockRepo.getItemById).toHaveBeenCalledWith('alice', 'users');
    expect(mockRepo.setItem).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'alice', password: 'hashed-pass' }),
      'users',
    );
    expect(mockJwt.sign).toHaveBeenCalled();
  });

  it('register -> should throw when user already exists', async () => {
    const dto = { username: 'bob', password: 'p' };
    mockRepo.getItemById.mockResolvedValue({ id: 'bob' });

    await expect(useCase.register(dto as any)).rejects.toBeInstanceOf(UnauthorizedException);
    expect(mockRepo.getItemById).toHaveBeenCalledWith('bob', 'users');
    expect(mockRepo.setItem).not.toHaveBeenCalled();
  });

  it('login -> should return token when credentials valid', async () => {
    const dto = { username: 'carol', password: 'pwd' };
    mockRepo.getItemById.mockResolvedValue({ id: 'carol', password: 'hashed' });
    (jest.spyOn(bcrypt, 'compare') as unknown as jest.Mock).mockResolvedValue(true);
    mockJwt.sign.mockReturnValue('jwt-token');

    await expect(useCase.login(dto as any)).resolves.toEqual({ token: 'jwt-token' });

    expect(mockRepo.getItemById).toHaveBeenCalledWith('carol', 'users');
    expect(bcrypt.compare).toHaveBeenCalledWith('pwd', 'hashed');
    expect(mockJwt.sign).toHaveBeenCalled();
  });

  it('login -> should throw when user not found', async () => {
    const dto = { username: 'noone', password: 'x' };
    mockRepo.getItemById.mockResolvedValue(null);

    await expect(useCase.login(dto as any)).rejects.toBeInstanceOf(UnauthorizedException);
    expect(mockRepo.getItemById).toHaveBeenCalledWith('noone', 'users');
  });

  it('login -> should throw when password does not match', async () => {
    const dto = { username: 'd', password: 'x' };
    mockRepo.getItemById.mockResolvedValue({ id: 'd', password: 'h' });
    (jest.spyOn(bcrypt, 'compare') as unknown as jest.Mock).mockResolvedValue(false);

    await expect(useCase.login(dto as any)).rejects.toBeInstanceOf(UnauthorizedException);
    expect(bcrypt.compare).toHaveBeenCalledWith('x', 'h');
  });
});