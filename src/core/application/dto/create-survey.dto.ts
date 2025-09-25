import { IsString, IsOptional, ArrayMinSize, IsArray } from 'class-validator';

export class CreateSurveyDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsArray()
  @ArrayMinSize(1)
  questions: {
    text: string;
    options: string[];
  }[];
}
