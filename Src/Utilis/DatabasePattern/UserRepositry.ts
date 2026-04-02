import { DatabaseRepositry } from "./DatabaseRepositry";
import { User } from "../../Schema/User.Entity";


type TDocument = User;


export class UserRepositry extends DatabaseRepositry<TDocument> {
    constructor() {
        super(User);
    }
}