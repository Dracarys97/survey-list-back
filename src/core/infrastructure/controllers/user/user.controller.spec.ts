import { AuthController } from './user.controller';
import { AuthUseCase } from 'src/core/application/use-cases/authentication/authentication.use-case';
import { RegisterDto } from 'src/core/application/dto/register.dto';
import { LoginDto } from 'src/core/application/dto/login.dto';

describe('AuthController', () => {
  let controller: AuthController;
  let mockAuthUseCase: jest.Mocked<AuthUseCase>;

  beforeEach(() => {
    mockAuthUseCase = {
      register: jest.fn(),
      login: jest.fn(),
    } as unknown as jest.Mocked<AuthUseCase>;

    controller = new AuthController(mockAuthUseCase);
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('register: should call authService.register and return the result', async () => {
    const dto: RegisterDto = { email: 'a@b.com', password: 'pwd' } as any;
    const expected = { id: 'u1', email: 'a@b.com' };
    mockAuthUseCase.register.mockResolvedValue(expected as any);

    await expect(controller.register(dto)).resolves.toEqual(expected);
    expect(mockAuthUseCase.register).toHaveBeenCalledTimes(1);
    expect(mockAuthUseCase.register).toHaveBeenCalledWith(dto);
  });

  it('login: should call authService.login and return the result', async () => {
    const dto: LoginDto = { email: 'a@b.com', password: 'pwd' } as any;
    const expected = { accessToken: 'tok' };
    mockAuthUseCase.login.mockResolvedValue(expected as any);

    await expect(controller.login(dto)).resolves.toEqual(expected);
    expect(mockAuthUseCase.login).toHaveBeenCalledTimes(1);
    expect(mockAuthUseCase.login).toHaveBeenCalledWith(dto);
  });

  it('should propagate errors from the use case', async () => {
    const dto: RegisterDto = { email: 'x@y.com', password: 'p' } as any;
    const err = new Error('boom');
    mockAuthUseCase.register.mockRejectedValue(err);

    await expect(controller.register(dto)).rejects.toThrow('boom');
  });
});
