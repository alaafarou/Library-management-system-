import { User } from "../../Schema/User.Entity";



export interface UserResponse {
    user: User
}

export interface loginResponse {
    AcessToken: String,
    RefreshToken: String
}