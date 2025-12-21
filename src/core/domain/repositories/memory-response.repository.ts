import { IGenericRepository } from "./generic.repository";
import { Response } from '../entities/response/response.entity'

export interface IMemoryResponseRepository
  extends IGenericRepository<Response> {}