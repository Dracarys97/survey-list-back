import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import {
  DynamoDBClient,
  PutItemCommand,
  ScanCommand,
  GetItemCommand,
  AttributeValue,
  DeleteItemCommand,

} from '@aws-sdk/client-dynamodb';
import { unmarshall } from "@aws-sdk/util-dynamodb";
import { IGenericRepository } from 'src/core/domain/repositories/generic.repository';

@Injectable()
export class DynamoDBService<T extends Record<string, unknown>>
  implements IGenericRepository<T>
{
  private readonly dynamoDBClient: DynamoDBClient;

  constructor() {
    this.dynamoDBClient = new DynamoDBClient({region: process.env.AWS_REGION,
  endpoint: process.env.DYNAMO_ENDPOINT || "http://localhost:8000", // apunta al contenedor local
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "dummy",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "dummy",
  },});
  }
  async deleteItemById(id: string, tableName: string): Promise<void> {
    try {
      const result = await this.dynamoDBClient.send(
        new DeleteItemCommand({
          TableName: tableName,
          Key: { id: { S: id } },
          ReturnValues: 'ALL_OLD',
        }),
      );
      if (!result.Attributes) {
        throw new NotFoundException(`Item with id ${id} not found in ${tableName}`);
      }
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      console.error('Error al eliminar item de DynamoDB:', error);
      throw new InternalServerErrorException('No se pudo eliminar el elemento');
    }


  }
  async setItem(item: T, tableName: string): Promise<void> {
    const params = {
      TableName: tableName,
      Item: this.marshall(item),
    };
    try {
      await this.dynamoDBClient.send(new PutItemCommand(params));
    } catch (error) {
      console.error('Error al guardar en DynamoDB:', error);
      throw new InternalServerErrorException('No se pudo guardar el elemento');
    }
  }

  async getAllItems(tableName: string): Promise<T[]> {
    const params = { TableName: tableName };
    try {

      const data = await this.dynamoDBClient.send(
        new ScanCommand({ TableName: tableName }),
      );
      const items: T[] = [];
      if (data.Items) {
        data.Items.forEach((item) => items.push(unmarshall(item) as unknown as T));
      }
      return items;
    } catch (error) {
      console.error('Error al obtener items de DynamoDB:', error);
      throw new InternalServerErrorException('No se pudieron obtener los elementos');
    }
  }

  async getItemById(id: string, tableName: string): Promise<T | null> {
    try {
      const data = await this.dynamoDBClient.send(
        new GetItemCommand({
          TableName: tableName,
          Key: { id: { S: id } },
        }),
      );
      if (!data.Item) return null;
      console.log('DynamoDB data:', data);
      return unmarshall(data.Item) as T;
    } catch (error) {
      console.error('Error al obtener item de DynamoDB:', error);
      throw new InternalServerErrorException('No se pudo obtener el elemento');
    }
  }

  private marshall(item: Record<string, any>): Record<string, AttributeValue> {
  const marshalledItem: Record<string, AttributeValue> = {};
  for (const [key, value] of Object.entries(item)) {
    if (typeof value === 'string') {
      marshalledItem[key] = { S: value };
    } else if (typeof value === 'boolean') {
      marshalledItem[key] = { BOOL: value };
    } else if (typeof value === 'number') {
      marshalledItem[key] = { N: value.toString() };
    } else if (Array.isArray(value)) {
      marshalledItem[key] = { L: value.map(v => this.marshall({ value: v }).value) };
    } else if (typeof value === 'object' && value !== null) {
      marshalledItem[key] = { M: this.marshall(value) };
    } else {
      throw new Error(`Unsupported type for key ${key}`);
    }
  }
  return marshalledItem;
}

}
