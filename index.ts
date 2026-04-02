import {Express} from "express"
import express from "express"
import { GlobalError } from "./Src/Utilis/response/ErrorResponse"
import { DBconnection } from "./Src/Utilis/DBconnection"
import "reflect-metadata"
import AuthRouter from "./Src/Modules/AuthModule/AuthRouter"
import BookRouter from "./Src/Modules/Books/Book.router"
import BorrowRouter from "./Src/Modules/Borrow/Borrow.router"
import dotenv from "dotenv"
dotenv.config({path:".env"})




async function bootstrap(){
    const app:Express = express()
    app.use(express.json())

    await DBconnection()


    app.use("/api/v1/auth",    AuthRouter)
    app.use("/api/v1/books",   BookRouter)
    app.use("/api/v1/borrows", BorrowRouter)

    app.use(GlobalError)


    app.listen(3000,()=>{
        console.log("Server is running on port 3000")
    })
}

bootstrap()
