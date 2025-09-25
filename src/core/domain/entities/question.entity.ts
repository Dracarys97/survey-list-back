import { v4 as uuidv4 } from 'uuid';
export class Question {
  id: string;
  text: string;
  options: string[];
[key: string]: unknown;
  constructor(props: Partial<Question>) {
    Object.assign(this, props);
    this.id = props.id || uuidv4();
  }
}