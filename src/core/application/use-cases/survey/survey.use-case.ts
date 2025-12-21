import { randomUUID } from 'crypto';
import { Survey } from "src/core/domain/entities/survey/survey.entity";
import { IMemorySurveyRepository } from "src/core/domain/repositories/memory-survey.repository";
import { CreateSurveyDto } from "../../dto/create-survey.dto";
import { Question } from "src/core/domain/entities/question/question.entity";
import { UpdateSurveyDto } from "../../dto/update-survey.dto";


export class SurveysDataUseCase {
  constructor(private readonly surveysRepository: IMemorySurveyRepository) {}

  async getAllSurveys(): Promise<Survey[]> {
    return this.surveysRepository.getAllItems('surveys');
  }

async createSurvey(createSurveyDto: CreateSurveyDto): Promise<Survey> {
  const { title, description, questions } = createSurveyDto;

  const questionObjects: Question[] = questions.map((q) => ({
    id: randomUUID(),
    text: q.text,
    options: q.options,
  }));

  const survey: Survey = {
    id: randomUUID(),
    title,
    description,
    questions: questionObjects,
  };

  await this.surveysRepository.setItem(survey, 'surveys');
  return survey;
}

  async getSurveyById(id: string): Promise<Survey | null> {
    return this.surveysRepository.getItemById(id, 'surveys');
  }
  async updateSurvey(id: string, dto: UpdateSurveyDto): Promise<Survey> {
    const existing = await this.surveysRepository.getItemById(id, 'surveys');
    if (!existing) {
      throw new Error(`Survey with id ${id} not found`);
    }
    const updatedSurvey: Survey = {
      ...existing,
      ...(dto.title !== undefined ? { title: dto.title } : {}),
      ...(dto.description !== undefined ? { description: dto.description } : {}),
      ...(dto.questions !== undefined
        ? {
            questions: dto.questions.map((q) => ({
              id: (q as Question).id ?? randomUUID(),
              text: q.text,
              options: q.options,
            })),
          }
        : {}),
    };
    console.log('Updated Survey:', updatedSurvey);
    await this.surveysRepository.setItem(updatedSurvey, 'surveys');
    return updatedSurvey;
  }
  async deleteSurvey(id: string): Promise<void> {
    await this.surveysRepository.deleteItemById(id, 'surveys');
  }
}

