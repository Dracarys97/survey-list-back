// src/core/controllers/auth.controller.ts
import { Controller, Post, Body } from '@nestjs/common';
import { LoginDto } from 'src/core/application/dto/login.dto';
import { RegisterDto } from 'src/core/application/dto/register.dto';
import { AuthUseCase } from 'src/core/application/use-cases/authentication/authentication.use-case';


@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthUseCase) {}

  @Post('register')
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }
}
