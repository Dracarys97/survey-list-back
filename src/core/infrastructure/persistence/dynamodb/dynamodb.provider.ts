/* istanbul ignore file */
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";

const region = process.env.AWS_REGION || 'us-east-1';
// Solo usar el endpoint si se solicita explícitamente con USE_DYNAMO_LOCAL=true
const useLocal = process.env.USE_DYNAMO_LOCAL === 'true';
const endpoint = useLocal && process.env.DYNAMO_ENDPOINT ? process.env.DYNAMO_ENDPOINT : undefined;

const hasCreds = !!(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY);

if (!useLocal && process.env.DYNAMO_ENDPOINT) {
  // evita que en prod alguien deje DYNAMO_ENDPOINT apuntando a localhost
  // eslint-disable-next-line no-console
  console.warn('DYNAMO_ENDPOINT is set but USE_DYNAMO_LOCAL!=true — ignoring endpoint in non-local environment');
}

export const dynamoClient = new DynamoDBClient({
  region,
  ...(endpoint ? { endpoint } : {}),
  ...(hasCreds
    ? {
        credentials: {
          accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
        },
      }
    : {}),
});