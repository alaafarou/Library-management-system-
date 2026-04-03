
import { DataSource } from "typeorm"
import { User } from "../Schema/User.Entity"
import { Book } from "../Schema/Book.Entity"
import { Borrowing } from "../Schema/Borrowing.Entity"
import { Otp } from "../Schema/Otp.Entity"
import { Token } from "../Schema/Token.Entity"

export let AppDataSource: DataSource | null = null


// singleton DataSource connection
export const DBconnection = async (): Promise<DataSource> => {

    if (!AppDataSource?.isInitialized) {

        const ds = new DataSource({
            type: "mysql",
            host: process.env.DB_HOST ?? "localhost",
            port: Number(process.env.DB_PORT) || 3306,
            username: process.env.DB_USER ?? "root",
            password: process.env.DB_PASSWORD ?? "",
            database: process.env.DB_NAME ?? "library_managment_system",
            entities: [User, Book, Borrowing, Otp, Token],
            // synchronize: process.env.DB_SYNC !== "false",
        })

        try {
            await ds.initialize()
            AppDataSource = ds
            console.log("Data Source has been initialized!")
        } catch (error) {
            AppDataSource = null
            console.error("Error during Data Source initialization", error)
            throw error
        }
    }
    return AppDataSource!
}



