import { Survey } from "src/core/domain/entities/survey.entity";
import { IMemorySurveyRepository } from "src/core/domain/repositories/memory-survey.repository";
import { CreateSurveyDto } from "../dto/create-survey.dto";
import { Question } from "src/core/domain/entities/question.entity";


export class SurveysDataUseCase {
  constructor(private readonly surveysRepository: IMemorySurveyRepository) {}

  async getAllSurveys(): Promise<Survey[]> {
    return this.surveysRepository.getAllItems('surveys');
  }

async createSurvey(createSurveyDto: CreateSurveyDto): Promise<Survey> {
  const { title, description, questions } = createSurveyDto;

  const questionObjects: Question[] = questions.map((q) => ({
    id: crypto.randomUUID(),
    text: q.text,
    options: q.options, // se asigna lo que viene del DTO
  }));

  const survey: Survey = {
    id: crypto.randomUUID(),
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

  async deleteSurvey(id: string): Promise<void> {
    await this.surveysRepository.deleteItemById(id, 'surveys');
  }
}

