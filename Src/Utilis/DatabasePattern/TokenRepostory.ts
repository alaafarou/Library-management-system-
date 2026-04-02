import { Token } from "../../Schema/Token.Entity";
import { DatabaseRepositry } from "./DatabaseRepositry";


type TDocument = Token;


export class TokenRepositry extends DatabaseRepositry<TDocument> {
    constructor() {
        super(Token);
    }
}