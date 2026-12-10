const { DynamoDBClient, CreateTableCommand, DeleteTableCommand, DescribeTableCommand } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, DeleteCommand, GetCommand, PutCommand } = require('@aws-sdk/lib-dynamodb');

const endpoint = process.env.DYNAMODB_ENDPOINT;

if (!endpoint) {
  console.error('Set DYNAMODB_ENDPOINT, for example http://localhost:8000');
  process.exit(1);
}

const credentials = {
  accessKeyId: 'local',
  secretAccessKey: 'local',
};

const region = process.env.AWS_REGION || 'eu-west-2';

const lowLevelClient = new DynamoDBClient({
  region,
  endpoint,
  credentials,
});

const documentClient = DynamoDBDocumentClient.from(lowLevelClient);

const tables = [
  {
    TableName: process.env.DYNAMODB_ARRANGEMENTS_TABLE_NAME,
    AttributeDefinitions: [
      { AttributeName: 'arrangementId', AttributeType: 'S' },
      { AttributeName: 'arrangement', AttributeType: 'S' },
    ],
    KeySchema: [
      { AttributeName: 'arrangementId', KeyType: 'HASH' },
      { AttributeName: 'arrangement', KeyType: 'RANGE' },
    ],
  },
  {
    TableName: process.env.DYNAMODB_PLANS_TABLE_NAME,
    AttributeDefinitions: [
      { AttributeName: 'arrangementId', AttributeType: 'S' },
      { AttributeName: 'planId', AttributeType: 'S' },
    ],
    KeySchema: [
      { AttributeName: 'arrangementId', KeyType: 'HASH' },
      { AttributeName: 'planId', KeyType: 'RANGE' },
    ],
  },
  {
    TableName: process.env.DYNAMODB_PDFS_TABLE_NAME,
    AttributeDefinitions: [
      { AttributeName: 'planId', AttributeType: 'S' },
      { AttributeName: 'pdfId', AttributeType: 'S' },
    ],
    KeySchema: [
      { AttributeName: 'planId', KeyType: 'HASH' },
      { AttributeName: 'pdfId', KeyType: 'RANGE' },
    ],
  },
];

const sameKeySchema = (current, expected) => JSON.stringify(current) === JSON.stringify(expected);

const createTable = async (table) => {
  if (!table.TableName) {
    throw new Error('A DynamoDB table name is missing from the environment');
  }

  try {
    const described = await lowLevelClient.send(new DescribeTableCommand({ TableName: table.TableName }));
    if (sameKeySchema(described.Table.KeySchema, table.KeySchema)) {
      console.log(`exists ${table.TableName}`);
      return;
    }

    await lowLevelClient.send(new DeleteTableCommand({ TableName: table.TableName }));
    console.log(`replaced ${table.TableName}`);
    await waitUntilDeleted(table.TableName);
  } catch (error) {
    if (error.name !== 'ResourceNotFoundException') {
      throw error;
    }
  }

  await lowLevelClient.send(
    new CreateTableCommand({
      ...table,
      BillingMode: 'PAY_PER_REQUEST',
    }),
  );
  console.log(`created ${table.TableName}`);
};

const verifyPlansTable = async () => {
  const tableName = process.env.DYNAMODB_PLANS_TABLE_NAME;
  const item = {
    arrangementId: 'local-connection-test',
    planId: 'local-connection-test-1',
    ttl: Math.floor(Date.now() / 1000) + 3600,
  };

  await documentClient.send(
    new PutCommand({
      TableName: tableName,
      Item: item,
    }),
  );

  const result = await documentClient.send(
    new GetCommand({
      TableName: tableName,
      Key: {
        arrangementId: item.arrangementId,
        planId: item.planId,
      },
    }),
  );

  await documentClient.send(
    new DeleteCommand({
      TableName: tableName,
      Key: {
        arrangementId: item.arrangementId,
        planId: item.planId,
      },
    }),
  );

  if (result.Item?.planId !== item.planId) {
    throw new Error(`Read back from ${tableName} did not return the written plan`);
  }

  console.log(`plans write/read ok`);
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const waitUntilDeleted = async (tableName) => {
  for (let attempt = 1; attempt <= 15; attempt += 1) {
    try {
      await lowLevelClient.send(new DescribeTableCommand({ TableName: tableName }));
    } catch (error) {
      if (error.name === 'ResourceNotFoundException') {
        return;
      }

      throw error;
    }

    if (attempt === 15) {
      throw new Error(`${tableName} was not deleted`);
    }

    await sleep(200);
  }
};

const waitForDynamo = async () => {
  for (let attempt = 1; attempt <= 15; attempt += 1) {
    try {
      await lowLevelClient.send(new DescribeTableCommand({ TableName: 'connection-check' }));
      return;
    } catch (error) {
      if (error.name === 'ResourceNotFoundException') {
        return;
      }

      if (attempt === 15) {
        throw error;
      }

      await sleep(1000);
    }
  }
};

const main = async () => {
  await waitForDynamo();

  for (const table of tables) {
    await createTable(table);
  }

  await verifyPlansTable();
};

main().catch((error) => {
  console.error(error.name || 'Error', error.message);
  process.exit(1);
});
