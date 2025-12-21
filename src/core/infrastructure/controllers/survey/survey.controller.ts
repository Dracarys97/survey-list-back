import { Controller, Get, Post, Body, Param, Patch, Delete, ValidationPipe, UsePipes } from '@nestjs/common';
import { CreateResponseDto } from 'src/core/application/dto/create-response.dto';
import { CreateSurveyDto } from 'src/core/application/dto/create-survey.dto';
import { UpdateSurveyDto } from 'src/core/application/dto/update-survey.dto';
import { SurveysDataUseCase } from 'src/core/application/use-cases/survey/survey.use-case';


@Controller('surveys')
export class SurveyController {
  constructor(private readonly surveysUseCase: SurveysDataUseCase) {}

  @Get()
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  async findAll() {
    return this.surveysUseCase.getAllSurveys();
  }

  @Get(':id')
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  async findOne(@Param('id') id: string) {
    return this.surveysUseCase.getSurveyById(id);
  }

  @Post()
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  async create(@Body() dto: CreateSurveyDto) {
    return this.surveysUseCase.createSurvey(dto);
  }
@Patch(':id')
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  async update(@Param('id') id: string, @Body() dto: UpdateSurveyDto) {
    return this.surveysUseCase.updateSurvey(id, dto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.surveysUseCase.deleteSurvey(id);
  }
}
