import { User } from "../entities/user/user.entity";
import { IGenericRepository } from "./generic.repository";

export interface IUserRepository extends IGenericRepository<User> {} {
}