import { IMemoryResponseRepository } from 'src/core/domain/repositories/memory-response.repository';
import { CreateResponseDto } from '../../dto/create-response.dto';
import { randomUUID } from 'crypto';
import { Response } from '../../../domain/entities/response/response.entity';
import { InternalServerErrorException } from '@nestjs/common';
export class ResponseDataUseCase {
  constructor(private readonly responseRepository: IMemoryResponseRepository) {}
  private readonly tableName = 'responses';
  async saveResponse(dto: CreateResponseDto): Promise<void> {
    try {
      const response = new Response({
        id: randomUUID(),
        surveyId: dto.surveyId,
        answers: dto.answers,
      });

      await this.responseRepository.setItem(response, this.tableName);
    } catch (error) {
      console.error('Error al guardar la respuesta:', error);
      throw new InternalServerErrorException('No se pudo guardar la respuesta');
    }
  }
  async getAllResponsesRaw(): Promise<Response[]> {
    try {
      const responses = await this.responseRepository.getAllItems(
        this.tableName,
      );
      return responses;
    } catch (error) {
      console.error('Error al obtener respuestas crudas:', error);
      throw new InternalServerErrorException(
        'No se pudieron obtener las respuestas',
      );
    }
  }

  async getAllResponsesGrouped(): Promise<Record<string, Response[]>> {
    try {
      const responses = await this.getAllResponsesRaw();

      const grouped: Record<string, Response[]> = {};
      responses.forEach((r) => {
        if (!grouped[r.surveyId]) grouped[r.surveyId] = [];
        grouped[r.surveyId].push(r);
      });

      return grouped;
    } catch (error) {
      console.error('Error al obtener respuestas agrupadas:', error);
      throw new InternalServerErrorException(
        'No se pudieron obtener las respuestas agrupadas',
      );
    }
  }
}
