import { Controller, Post, Param, Body, Get, Sse, Req, Query, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { from, interval, map, Observable, switchMap } from 'rxjs';
import { CreateResponseDto } from 'src/core/application/dto/create-response.dto';
import { ResponseDataUseCase } from 'src/core/application/use-cases/response/response.use-case';
import { Response } from 'src/core/domain/entities/response/response.entity'
@Controller('responses')
export class ResponseController {
  constructor(private readonly responseUseCase: ResponseDataUseCase,private jwtService: JwtService) {}

  @Post(':surveyId')
  async saveResponse(
    @Param('surveyId') surveyId: string,
    @Body() dto: CreateResponseDto,
  ) {
    const responseToSave = { ...dto, surveyId };
    return this.responseUseCase.saveResponse(responseToSave);
  }
  @Get()
  async getAllResponses() {
    return this.responseUseCase.getAllResponsesRaw();
  }
  @Get('/grouped')
  async getAllGroupedResponses() {
    return this.responseUseCase.getAllResponsesGrouped();
  }
  @Sse('/sse')
  getResponsesSSE(@Req() req, @Query('token') token: string): Observable<{ data: Response[] }> {
   if (!token) {
    throw new UnauthorizedException('Token no provisto');
  }

  try {
    this.jwtService.verify(token); // lanzará si es inválido
  } catch (err) {
    throw new UnauthorizedException('Token inválido');
  }

  return interval(3000).pipe(
    switchMap(() => from(this.responseUseCase.getAllResponsesRaw())),
    map((responses) => ({ data: responses }))
  );
  }
}