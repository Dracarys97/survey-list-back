export interface IGenericRepository<T> {
  setItem(item: T, tableName: string): Promise<void>;

  getAllItems(tableName: string): Promise<T[]>;

  getItemById(id: string, tableName: string): Promise<T | null>;

  deleteItemById(id: string, tableName: string): Promise<void>;
}
