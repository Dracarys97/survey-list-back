export class User {
  id: string;
  username: string;
  password: string;
    [key: string]: unknown;
  constructor(partial: Partial<User>) {
    Object.assign(this, partial);
  }
}
