/* istanbul ignore file */
import {
  DynamoDBClient,
  CreateTableCommand,
  ListTablesCommand,
  CreateTableCommandInput,
} from '@aws-sdk/client-dynamodb';

const client = new DynamoDBClient({
  region: process.env.AWS_REGION,
  endpoint: process.env.DYNAMO_ENDPOINT,
  credentials: {
    accessKeyId: 'dummy',
    secretAccessKey: 'dummy',
  },
});

export async function initTables() {
  const existing = await client.send(new ListTablesCommand({}));
  const tables = existing.TableNames ?? [];

  const requiredTables = [
    {
      TableName: 'Surveys',
      KeySchema: [{ AttributeName: 'id', KeyType: 'HASH' }],
      AttributeDefinitions: [{ AttributeName: 'id', AttributeType: 'S' }],
    },
    {
      TableName: 'Responses',
      KeySchema: [{ AttributeName: 'id', KeyType: 'HASH' }],
      AttributeDefinitions: [{ AttributeName: 'id', AttributeType: 'S' }],
    },
  ];

const tableInput: CreateTableCommandInput = {
  TableName: 'Surveys',
  KeySchema: [{ AttributeName: 'id', KeyType: 'HASH' }],
  AttributeDefinitions: [{ AttributeName: 'id', AttributeType: 'S' }],
  BillingMode: 'PAY_PER_REQUEST',
};
  for (const table of requiredTables) {
    if (!tables.includes(table.TableName)) {
      try {
  await client.send(new CreateTableCommand(tableInput));
  console.log(`✅ Created table ${table.TableName}`);
} catch (err: any) {
  if (err.name === 'ResourceInUseException') {
    console.log(`⚠ Table ${table.TableName} already exists`);
  } else {
    throw err;
  }
}
    }
  }
}
