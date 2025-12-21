import { Survey } from "../entities/survey/survey.entity";
import { IGenericRepository } from "./generic.repository";

export interface IMemorySurveyRepository
  extends IGenericRepository<Survey> {}