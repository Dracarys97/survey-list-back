/* istanbul ignore file */
import { randomUUID } from 'crypto';
import { Question } from '../question/question.entity';

export class Survey {
  id: string;
  title: string;
  description?: string;
  questions: Question[];
  [key: string]: unknown;

  constructor(title: string, description?: string, questions: Question[] = []) {
    this.id = randomUUID();
    this.title = title;
    this.description = description;
    this.questions = questions;
  }
}