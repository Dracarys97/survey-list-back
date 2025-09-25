import { IsString, IsNotEmpty, IsObject } from 'class-validator';

export class CreateResponseDto {
  @IsString()
  @IsNotEmpty()
  surveyId: string;

  @IsObject()
  @IsNotEmpty()
  answers: Record<string, string>; // { q1: "respuesta" }
}