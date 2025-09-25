import { Survey } from "../entities/survey.entity";
import { IGenericRepository } from "./generic.repository";

export interface IMemorySurveyRepository
  extends IGenericRepository<Survey> {}