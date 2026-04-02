import { DatabaseRepositry } from "./DatabaseRepositry";
import { Borrowing } from "../../Schema/Borrowing.Entity";


type TDocument = Borrowing;


export class BorrowRepositry extends DatabaseRepositry<TDocument> {
    constructor() {
        super(Borrowing);
    }
}