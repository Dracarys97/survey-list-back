import { randomUUID } from 'crypto';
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
    this.id = (props && (props.id as string)) || randomUUID();
  }
}