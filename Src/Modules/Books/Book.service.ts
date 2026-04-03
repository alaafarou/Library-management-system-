import type { Request, Response, NextFunction } from "express";
import { BookRepositry } from "../../Utilis/DatabasePattern/BookRepositry";
import { SuccesResponse } from "../../Utilis/response/SucessResponse";
import { BadRequestException, ConflictException, NotFoundException } from "../../Utilis/response/ErrorResponse";
import {  FindOptionsWhere, Like } from "typeorm";
import { Book } from "../../Schema/Book.Entity";

class BookService {
    private bookRepo = new BookRepositry();

    create = async (req: Request, res: Response, next: NextFunction): Promise<Response> => {
        const { title, author, ISBN, availableQuantity, shelfLocation } = req.body;

        const existingBook = await this.bookRepo.findOne({
            filter: { ISBN , title },
        });
        if (existingBook) {
            throw new ConflictException("book already exists");
        }

        const [book] = await this.bookRepo.create({
            data: [
                {
                    title,
                    author: author ,
                    ISBN,
                    availableQuantity,
                    shelfLocation,
                },
            ],
        });
        if (!book) {
            throw new BadRequestException("failed to create book");
        }
        return SuccesResponse({ res, statuscode: 201, data: { book } });
    };

    update = async (req: Request, res: Response, next: NextFunction): Promise<Response> => {
        const id = Number(req.params["id"]);
        const updated = await this.bookRepo.findOneAndupdate({
            filter: { id },
            update: req.body,
            options: { new: true },
        });
        if (!updated) {
            throw new NotFoundException("book not found");
        }
        return SuccesResponse({ res, data: { book: updated } });
    };


    GetAllBooks = async (req: Request, res: Response, next: NextFunction): Promise<Response> => {
        const { page, size, title, author, ISBN } = req.query;

        let filter: FindOptionsWhere<Book> = {}

        if (title) filter.title = Like(`%${req.query.title}%`);

        if (author) filter.author = Like(`%${req.query.author}%`);

        if (ISBN) filter.ISBN = Like(`%${req.query.ISBN}%`);

        const books = await this.bookRepo.paginate({
            filter,
            page: Number(page) ?? 1,
            size: Number(size) ?? 10,
            order: { createdAt: "DESC" },
        });

        return SuccesResponse({ res, data: books });
    }





    // search = async (req: Request, res: Response, next: NextFunction): Promise<Response> => {
    //     const q = String(req.query["q"] ?? "");
    //     const page = Number(req.query["page"] ?? 1);
    //     const limit = Number(req.query["limit"] ?? 10);
    //     const skip = (page - 1) * limit;
    //     const books = await this.bookRepo.searchByTerm({ term: q, skip, take: limit });
    //     return SuccesResponse({ res, data: { books, page, limit, q } });
    // };
}

export default new BookService();
