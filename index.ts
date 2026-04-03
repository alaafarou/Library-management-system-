import "dotenv/config"
import "reflect-metadata"
import express, { type Express } from "express"
import { GlobalError } from "./Src/Utilis/response/ErrorResponse"
import { DBconnection } from "./Src/Utilis/DBconnection"
import AuthRouter from "./Src/Modules/AuthModule/AuthRouter"
import BookRouter from "./Src/Modules/Books/Book.router"
import BorrowRouter from "./Src/Modules/Borrow/Borrow.router"
import { RateLimiter } from "./Src/middlwares/rateLimiter.middleware"
import { config } from "dotenv"
import { resolve } from "path"

config({ path: resolve("./config/.env.dev") })


async function bootstrap(){
    const app: Express = express()
    app.use(express.json())
    app.use(RateLimiter)

    try {
        await DBconnection()
    } catch (err) {
        console.error("Database connection failed:", err)
        process.exit(1)
    }


    app.use("/api/v1/auth",    AuthRouter)
    app.use("/api/v1/books",   BookRouter)
    app.use("/api/v1/borrows", BorrowRouter)

    app.use(GlobalError)


    const port = Number(process.env.PORT) || 3000
    app.listen(port,()=>{
        console.log(`Server is running on port ${port}`)
    })
}

bootstrap()


