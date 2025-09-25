import { IGenericRepository } from "./generic.repository";
import { Response } from '../../domain/entities/response.entity'

export interface IMemoryResponseRepository
  extends IGenericRepository<Response> {}