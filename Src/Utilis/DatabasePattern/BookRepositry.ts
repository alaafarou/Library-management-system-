import { In, FindOptionsSelect } from "typeorm";
import { Book } from "../../Schema/Book.Entity";
import { DatabaseRepositry } from "./DatabaseRepositry";

export class BookRepositry extends DatabaseRepositry<Book> {
    constructor() {
        super(Book);
    }

    async findManyByIds(ids: number[], select?: FindOptionsSelect<Book>): Promise<Book[]> {
        if (!ids.length) return [];
        return await this.model.find({
            where: { id: In(ids) },
            ...(select ? { select } : {}),
        });
    }

}
