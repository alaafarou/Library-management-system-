import { JwtPayload } from "jsonwebtoken";
import { User } from "../Schema/User.Entity";

declare module "express-serve-static-core"
{    interface Request {
        user?: User,
        decoded?: JwtPayload,
        file?: Express.Multer.File,
    }
}