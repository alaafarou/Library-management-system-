
import { DataSource } from "typeorm"
import { User } from "../Schema/User.Entity"
import { Book } from "../Schema/Book.Entity"
import { Borrowing } from "../Schema/Borrowing.Entity"
import { Otp } from "../Schema/Otp.Entity"
import { Token } from "../Schema/Token.Entity"

export let AppDataSource: DataSource | null = null


// singlton Datasource connection
export const DBconnection = async () => {

    if (!AppDataSource) {

        AppDataSource = new DataSource({
            type: "mysql",
            host: "localhost",
            port: 3306,
            username: "test",
            password: "test",
            database: "test",
            entities: [User, Book, Borrowing, Otp, Token],
        })
        try {
            await AppDataSource.initialize()
            await AppDataSource.synchronize()
            console.log("Data Source has been initialized! and Database synchronized!")
        } catch (error) {
            console.error("Error during Data Source initialization", error)
        }
    }
    return AppDataSource
}




