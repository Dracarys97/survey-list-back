import { v4 as uuidv4 } from 'uuid';
import { Question } from './question.entity';

export class Survey {
  id: string;
  title: string;
  description?: string;
  questions: Question[];
  [key: string]: unknown;

  constructor(title: string, description?: string, questions: Question[] = []) {
    this.id = uuidv4();
    this.title = title;
    this.description = description;
    this.questions = questions;
  }
}