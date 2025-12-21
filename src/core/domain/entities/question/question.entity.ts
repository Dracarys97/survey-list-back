import { randomUUID } from 'crypto';
export class Question {
  id: string;
  text: string;
  options: string[];
[key: string]: unknown;
  constructor(props: Partial<Question>) {
    Object.assign(this, props);
    this.id = (props && (props.id as string)) || randomUUID();
  }
}