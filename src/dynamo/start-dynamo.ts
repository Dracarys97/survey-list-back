import { spawn } from 'child_process';
const path = require('path');

export async function startDynamo() {
  return new Promise<void>((resolve, reject) => {
    const dynamoDir = path.resolve('node_modules', 'dynamodb-local', 'dist');
    const javaArgs = [
      '-Djava.library.path=./DynamoDBLocal_lib',
      '-jar',
      'DynamoDBLocal.jar',
      '-inMemory',
      '-sharedDb',
      '-port',
      '8000',
    ];

    const dynamoProcess = spawn('java', javaArgs, { cwd: dynamoDir });

    dynamoProcess.stdout.on('data', (data) => {
      const msg = data.toString();
      console.log('[DynamoDB Local]', msg);
      if (msg.includes('Initializing DynamoDB Local')) {
        resolve(); // DynamoDB ya está listo
      }
    });

    dynamoProcess.stderr.on('data', (data) => {
      console.error('[DynamoDB Local ERR]', data.toString());
    });

    dynamoProcess.on('exit', (code) => {
      console.log('[DynamoDB Local] Exited with code', code);
    });
  });
}
