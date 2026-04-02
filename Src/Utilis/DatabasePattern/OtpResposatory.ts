import { DatabaseRepositry } from "./DatabaseRepositry";
import { Otp } from "../../Schema/Otp.Entity";


type TDocument = Otp;


export class OtpRepositry extends DatabaseRepositry<TDocument> {
    constructor() {
        super(Otp);
    }
}