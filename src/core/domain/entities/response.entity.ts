import { v4 as uuidv4 } from 'uuid';
export class Response {
  id: string; // UUID generado para cada respuesta
  surveyId: string; // Id de la encuesta a la que pertenece
  answers: Record<string, string>; // { q1: "respuesta", q2: "respuesta" }
  createdAt: string; // fecha de creación en ISO string
  [key: string]: unknown; 
  constructor(props: Partial<Response>) {
    Object.assign(this, {
      ...props,
      createdAt: props.createdAt || new Date().toISOString(),
      
    });
    this.id = props.id || uuidv4();
  }
}