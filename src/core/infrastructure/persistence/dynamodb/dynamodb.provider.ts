/* istanbul ignore file */
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";


const region = process.env.AWS_REGION || 'us-east-1';
const endpoint = process.env.DYNAMO_ENDPOINT ? process.env.DYNAMO_ENDPOINT : undefined;
const hasCreds = !!(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY);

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
