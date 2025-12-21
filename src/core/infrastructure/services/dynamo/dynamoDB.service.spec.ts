import { NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { PutItemCommand, DeleteItemCommand, ScanCommand, GetItemCommand } from '@aws-sdk/client-dynamodb';
import { DynamoDBService } from './dynamoDB.service';

describe('DynamoDBService', () => {
  let service: DynamoDBService<Record<string, any>>;
  let sendMock: jest.Mock;
 let consoleErrorMock: jest.SpyInstance;
  let consoleLogMock: jest.SpyInstance;
  beforeEach(() => {
    service = new DynamoDBService();
    sendMock = jest.fn();
    // override internal client to control behavior
    (service as any).dynamoDBClient = { send: sendMock };
     consoleErrorMock = jest.spyOn(console, 'error').mockImplementation(() => {});
    consoleLogMock = jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.resetAllMocks();
    consoleErrorMock?.mockRestore();
    consoleLogMock?.mockRestore();
    jest.resetAllMocks();
  });

  it('setItem: should call PutItemCommand with marshalled item', async () => {
    sendMock.mockResolvedValue({});
    const item = {
      id: 'id-1',
      name: 'Alice',
      active: true,
      count: 7,
      tags: ['a', 'b'],
      meta: { foo: 'bar' },
    };
    await expect(service.setItem(item, 'my-table')).resolves.toBeUndefined();
    expect(sendMock).toHaveBeenCalledTimes(1);
    const arg = sendMock.mock.calls[0][0];
    expect(arg).toBeInstanceOf(PutItemCommand);
    expect(arg.input.TableName).toBe('my-table');
    // basic checks on marshalled shape
    expect(arg.input.Item).toEqual(
      expect.objectContaining({
        name: { S: 'Alice' },
        active: { BOOL: true },
        count: { N: '7' },
      }),
    );
    // arrays and nested map should be present
    expect(arg.input.Item.tags).toBeDefined();
    expect(arg.input.Item.meta).toBeDefined();
  });

  it('setItem: should throw InternalServerErrorException on SDK error', async () => {
    sendMock.mockRejectedValue(new Error('boom'));
    await expect(service.setItem({ id: 'x' }, 't')).rejects.toBeInstanceOf(InternalServerErrorException);
    expect(sendMock).toHaveBeenCalled();
  });

  it('deleteItemById: should throw NotFoundException when item not exists', async () => {
    sendMock.mockResolvedValue({});
    await expect(service.deleteItemById('not-found', 't')).rejects.toBeInstanceOf(NotFoundException);
    expect(sendMock).toHaveBeenCalledTimes(1);
    const arg = sendMock.mock.calls[0][0];
    expect(arg).toBeInstanceOf(DeleteItemCommand);
    expect(arg.input.Key).toEqual({ id: { S: 'not-found' } });
  });

  it('deleteItemById: should succeed when Attributes returned', async () => {
    sendMock.mockResolvedValue({ Attributes: { id: { S: 'ok' } } });
    await expect(service.deleteItemById('ok', 't')).resolves.toBeUndefined();
    expect(sendMock).toHaveBeenCalled();
  });

  it('deleteItemById: should throw InternalServerErrorException on SDK error', async () => {
    sendMock.mockRejectedValue(new Error('boom'));
    await expect(service.deleteItemById('id', 't')).rejects.toBeInstanceOf(InternalServerErrorException);
  });

  it('getAllItems: should return unmarshalled items', async () => {
    sendMock.mockResolvedValue({
      Items: [{ id: { S: '1' }, name: { S: 'Bob' }, active: { BOOL: true } }],
    });
    const items = await service.getAllItems('t');
    expect(items).toEqual([{ id: '1', name: 'Bob', active: true }]);
    const arg = sendMock.mock.calls[0][0];
    expect(arg).toBeInstanceOf(ScanCommand);
    expect(arg.input.TableName).toBe('t');
  });

  it('getAllItems: should throw InternalServerErrorException on SDK error', async () => {
    sendMock.mockRejectedValue(new Error('boom'));
    await expect(service.getAllItems('t')).rejects.toBeInstanceOf(InternalServerErrorException);
  });

  it('getItemById: should return item when found', async () => {
    sendMock.mockResolvedValue({
      Item: { id: { S: '1' }, name: { S: 'Bob' } },
    });
    const item = await service.getItemById('1', 't');
    expect(item).toEqual({ id: '1', name: 'Bob' });
    const arg = sendMock.mock.calls[0][0];
    expect(arg).toBeInstanceOf(GetItemCommand);
    expect(arg.input.Key).toEqual({ id: { S: '1' } });
  });

  it('getItemById: should return null when not found', async () => {
    sendMock.mockResolvedValue({});
    const item = await service.getItemById('nope', 't');
    expect(item).toBeNull();
  });

  it('getItemById: should throw InternalServerErrorException on SDK error', async () => {
    sendMock.mockRejectedValue(new Error('boom'));
    await expect(service.getItemById('1', 't')).rejects.toBeInstanceOf(InternalServerErrorException);
  });
  it('marshall: should throw for unsupported types', () => {
    expect(() => (service as any).marshall({ bad: undefined })).toThrowError(/Unsupported type for key bad/);
    expect(() => (service as any).marshall({ fn: () => {} })).toThrowError(/Unsupported type for key fn/);
    const sym = Symbol('s');
    expect(() => (service as any).marshall({ sym })).toThrowError(/Unsupported type for key sym/);
  });
});