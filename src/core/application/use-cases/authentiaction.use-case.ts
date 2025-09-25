// src/core/use-cases/authentiaction.use-case.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { User } from 'src/core/domain/entities/user.entity';
import { IUserRepository } from 'src/core/domain/repositories/user.repository';
import { RegisterDto } from '../dto/register.dto';
import { LoginDto } from '../dto/login.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly jwtService: JwtService
  ) {}

  private readonly tableName = 'users';

  async register(dto: RegisterDto): Promise<{ token: string }> {
    const existing = await this.userRepository.getItemById(dto.username, this.tableName);
    if (existing) throw new UnauthorizedException('Usuario ya existe');

    const hashedPassword = await bcrypt.hash(dto.password, 10); // <-- hash

    const user = new User({
      id: dto.username,
      password: hashedPassword, // guardamos hash
    });

    await this.userRepository.setItem(user, this.tableName);

    const token = this.jwtService.sign({ sub: user.id, username: user.username });
    return { token };
  }

  async login(dto: LoginDto): Promise<{ token: string }> {
    const user = await this.userRepository.getItemById(dto.username, this.tableName);
    if (!user) throw new UnauthorizedException('Usuario o contraseña incorrectos');
    
    const match = await bcrypt.compare(dto.password, user.password); 
    if (!match) throw new UnauthorizedException('Usuario o contraseña incorrectos');

    const token = this.jwtService.sign({ sub: user.id, username: user.username });
    return { token };
  }
}
