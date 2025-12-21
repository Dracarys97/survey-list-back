/* istanbul ignore file */

import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SurveyController } from './infrastructure/controllers/survey/survey.controller';
import { DynamoDBService } from './infrastructure/services/dynamo/dynamoDB.service';
import { Survey } from './domain/entities/survey/survey.entity';
import { Response } from './domain/entities/response/response.entity';
import { SurveysDataUseCase } from './application/use-cases/survey/survey.use-case';
import { ResponseController } from './infrastructure/controllers/responses/response.controller';
import { ResponseDataUseCase } from './application/use-cases/response/response.use-case';
import { AuthUseCase } from './application/use-cases/authentication/authentication.use-case';
import { User } from './domain/entities/user/user.entity';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { AuthController } from './infrastructure/controllers/user/user.controller';
@Module({
  controllers: [SurveyController, ResponseController, AuthController],
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: '1h' },
      }),
    })
  ],
  providers: [
    DynamoDBService,
    {
      inject: [DynamoDBService],
      provide: SurveysDataUseCase,
      useFactory: async (dynamoDBService: DynamoDBService<Survey>) => {
        return new SurveysDataUseCase(dynamoDBService);
      },
    },
    {
      inject: [DynamoDBService],
      provide: ResponseDataUseCase,
      useFactory: async (dynamoDBService: DynamoDBService<Response>) => {
        return new ResponseDataUseCase(dynamoDBService);
      },
    },
    {
      inject: [DynamoDBService, JwtService],
      provide: AuthUseCase,
      useFactory: async (dynamoDBService: DynamoDBService<User>,jwtService: JwtService,) => {
        return new AuthUseCase(dynamoDBService,jwtService);
      },
    },
  ],
  exports: [DynamoDBService, JwtModule],
})
export class CoreModule {}
