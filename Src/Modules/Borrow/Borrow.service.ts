import type { Request, Response, NextFunction } from "express";
import { IsNull, LessThan, Not } from "typeorm";
const { stringify } = require("csv-stringify/sync");
import { BookRepositry } from "../../Utilis/DatabasePattern/BookRepositry";
import {
    BadRequestException,
    ConflictException,
    NotFoundException,
} from "../../Utilis/response/ErrorResponse";
import { SuccesResponse } from "../../Utilis/response/SucessResponse";
import { BorrowRepositry } from "../../Utilis/DatabasePattern/BorrowRepositry";


class BorrowService {

    private borrowRepo = new BorrowRepositry();
    private bookRepo = new BookRepositry();


    private async ExportCSV(res: Response, Data: any[], filename: string):Promise<Response> {

        try {
            if (!Data.length) {
                res.setHeader("Content-Type", "text/csv; charset=utf-8");
                res.setHeader("Content-Disposition", `attachment; filename="${filename}.csv"`);
                return res.send("");
            }

            const Keys = Object.keys(Data[0]);
            let columns = [];

            for (let i = 0; i < Keys.length; i++) {
                columns.push({
                    key: Keys[i],
                    header: Keys[i],
                })
            }

            const csv = stringify(Data, {
                header: true,
                columns
            });

            res.setHeader("Content-Type", "text/csv; charset=utf-8");
            res.setHeader("Content-Disposition", `attachment; filename="${filename}.csv"`);
            return res.send(csv) 

        } catch (err) {
            throw new BadRequestException("failed to export csv");
        }
    }








    /** Checkout: borrower only (enforced by router). Admin cannot borrow. */
    checkout = async (req: Request, res: Response, next: NextFunction): Promise<Response> => {
        const { bookId, loanDays } = req.body;

        // not index only scan 
        const book = await this.bookRepo.findOne({
            filter: { id: bookId },
            select: { id: true, availableQuantity: true }
        });

        if (!book) {
            throw new NotFoundException("book not found");
        }

        if (book.availableQuantity < 1) {
            throw new BadRequestException("no copies available");
        }

        const alreadyOut = await this.borrowRepo.findOne({
            filter: {
                user: { id: req.user!.id },
                book: { id: bookId },
                returnedAt: Not(IsNull()),
            },
        });

        if (alreadyOut) {
            throw new ConflictException("this book is already checked out to you");
        }

        const due = new Date();
        due.setDate(due.getDate() + loanDays);

        const [borrowing] = await this.borrowRepo.create({
            data: [
                {
                    user: { id: req.user!.id },
                    book: { id: book.id },
                    BorrowDuration: new Date(due.getTime() + loanDays * 24 * 60 * 60 * 1000),
                    DeadlineDate: due,
                    returnedAt: null,
                },
            ],
        });
        if (!borrowing) {
            throw new BadRequestException("failed to create borrowing");
        }

        await this.bookRepo.findOneAndupdate({
            filter: { id: book.id },
            update: { availableQuantity: book.availableQuantity - 1 },
            options: { new: true },
        });

        return SuccesResponse({ res, statuscode: 201, data: { borrowing } });
    };

    /** Return a book. Only the borrower who checked it out (or you can extend for admin). */
    returnBorrow = async (req: Request, res: Response, next: NextFunction): Promise<Response> => {

        const { BookId } = req.params

        const CheckBorrowing = await this.borrowRepo.findOne({
            filter: {
                user: { id: req.user!.id },
                book: { id: Number(BookId) },
            },
            select: { id: true, returnedAt: true, user: { id: true }, book: { id: true } }
        });

        if (!CheckBorrowing) {
            throw new NotFoundException("Sorry there is no borrowing record for this book by you");
        }

        if (CheckBorrowing.returnedAt != null) {
            throw new BadRequestException("already returned");
        }

        const updated = await this.borrowRepo.findOneAndupdate({
            filter: { id: CheckBorrowing.id },
            update: { returnedAt: new Date() },
            options: { new: true },
        });
        if (!updated) {
            throw new BadRequestException("failed to return");
        }

        const book = CheckBorrowing.book;

        await this.bookRepo.findOneAndupdate({
            filter: { id: book.id },
            update: { availableQuantity: book.availableQuantity + 1 },
            options: { new: true },
        });

        return SuccesResponse({ res, data: { borrowing: updated } });
    };

    /** Current loans for the logged-in borrower. */
    ListBooksBorrowed = async (req: Request, res: Response, next: NextFunction): Promise<Response> => {
        const { page, size } = req.query

        const Borrowings = await this.borrowRepo.paginate({
            filter: {
                user: { id: req.user!.id },
                returnedAt: Not(IsNull())
            },
            relations: { book: true, user: true },
            page: Number(page),
            size: Number(size),
            order: { borrowedAt: "DESC" },
        });

        const ListeBooks = Borrowings.result.map((Borrowings: any) => ({
            UserName: Borrowings.user.fullname,
            UserEmail: Borrowings.user.email,
            ISBN: Borrowings.book.ISBN,
            author: Borrowings.book.author,
            title: Borrowings.book.title,
            borrowedAt: Borrowings.borrowedAt,
            dueDate: Borrowings.dueDate,
            returnedAt: Borrowings.returnedAt,
        }))

        return SuccesResponse({ res, data: { ListeBooks } });
    };

    ListBooksOverdue = async (req: Request, res: Response, next: NextFunction): Promise<Response> => {
        const { page, size } = req.query

        const Borrowings = await this.borrowRepo.paginate({
            filter: {
                returnedAt: IsNull(),
                DeadlineDate: LessThan(new Date()),
            },
            relations: { book: true, user: true },
            page: Number(page),
            size: Number(size),
            order: { DeadlineDate: "ASC" },
        });


        const ListeBooks = Borrowings.result.map((Borrowings: any) => ({
            UserName: Borrowings.user.fullname,
            UserEmail: Borrowings.user.email,
            ISBN: Borrowings.book.ISBN,
            author: Borrowings.book.author,
            title: Borrowings.book.title,
            borrowedAt: Borrowings.borrowedAt,
            BorrowDuration: Borrowings.BorrowDuration,
            DeadlineDate: Borrowings.DeadlineDate,
            returnedAt: Borrowings.returnedAt,
        }))

        return SuccesResponse({ res, data: { ListeBooks } });

    };




    ListBooksOverdueSQl = async (req: Request, res: Response, next: NextFunction): Promise<Response> => {
        const { page, size } = req.query;

        const pageNum = Number(page);
        const pageSize = Number(size);
        const skip = (pageNum - 1) * pageSize;

        const sql = `
            SELECT
                u.fullname AS UserName,
                u.email AS UserEmail,
                bk.ISBN AS ISBN,
                bk.author AS author,
                bk.title AS title,
                br.borrowedAt AS borrowedAt,
                br.BorrowDuration AS BorrowDuration,
                br.DeadlineDate AS DeadlineDate,
                br.returnedAt AS returnedAt
            FROM BorrowingsTable br
            INNER JOIN UsersTable u ON u.id = br.user_id
            INNER JOIN BooksTable bk ON bk.id = br.book_id
            WHERE br.returnedAt IS NULL
              AND br.DeadlineDate < NOW()
              AND br.user_id = ?
            ORDER BY br.DeadlineDate ASC
            LIMIT ? OFFSET ?
        `;

        const ListeBooks = await this.borrowRepo.rawQuery(sql, [req.user!.id, pageSize, skip]);

        return SuccesResponse({ res, data: { ListeBooks } });
    };

    // BorrowingAnalyticsByPeriod = async (
    //     req: Request,
    //     res: Response,
    //     next: NextFunction
    // ): Promise<Response> => {
    //     const { startDate, endDate } = req.query as {
    //         startDate: string;
    //         endDate: string;
    //     };

    //     const start = new Date(startDate);
    //     const end = new Date(endDate);

    //     const [totals] = await this.borrowRepo.rawQuery<{
    //         totalBorrowed: number;
    //         totalReturned: number;
    //         totalOverdueOpen: number;
    //     }>(
    //        `
    //         SELECT
    //             SUM(CASE WHEN br.borrowedAt BETWEEN ? AND ? THEN 1 ELSE 0 END) AS totalBorrowed,
    //             SUM(CASE WHEN br.returnedAt IS NOT NULL AND br.returnedAt BETWEEN ? AND ? THEN 1 ELSE 0 END) AS totalReturned,
    //             SUM(CASE WHEN br.returnedAt IS NULL AND br.DeadlineDate < NOW() AND br.borrowedAt BETWEEN ? AND ? THEN 1 ELSE 0 END) AS totalOverdueOpen
    //         FROM BorrowingsTable br
    //         `,
    //         [start, end, start, end, start, end]
    //     );

    //     const dailyBorrowing = await this.borrowRepo.rawQuery<{
    //         day: string;
    //         borrowedCount: number;
    //         returnedCount: number;
    //     }>(
    //         `
    //         SELECT
    //             DATE(br.borrowedAt) AS day,
    //             COUNT(*) AS borrowedCount,
    //             SUM(CASE WHEN br.returnedAt IS NOT NULL THEN 1 ELSE 0 END) AS returnedCount
    //         FROM BorrowingsTable br
    //         WHERE br.borrowedAt BETWEEN ? AND ?
    //         GROUP BY DATE(br.borrowedAt)
    //         ORDER BY day ASC
    //         `,
    //         [start, end]
    //     );

    //     return SuccesResponse({
    //         res,
    //         data: {
    //             period: { startDate: start, endDate: end },
    //             totals: totals ?? {
    //                 totalBorrowed: 0,
    //                 totalReturned: 0,
    //                 totalOverdueOpen: 0,
    //             },
    //             dailyBorrowing,
    //         },
    //     });
    // };

    
    ExportLastMonthOverdue = async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<Response> => {
        const now = new Date();
        const startCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const startLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

        const rows = await this.borrowRepo.rawQuery(
            `
            SELECT
                u.fullname AS userName,
                u.email AS userEmail,
                bk.title AS bookTitle,
                bk.ISBN AS isbn,
                br.borrowedAt,
                br.DeadlineDate,
                br.returnedAt
            FROM BorrowingsTable br
            INNER JOIN UsersTable u ON u.id = br.user_id
            INNER JOIN BooksTable bk ON bk.id = br.book_id
            WHERE br.returnedAt IS NULL
              AND br.DeadlineDate >= ?
              AND br.DeadlineDate < ?
            ORDER BY br.DeadlineDate ASC
            `,
            [startLastMonth, startCurrentMonth]
        );

        return await this.ExportCSV(res, rows as Record<string, any>[], "overdue-last-month");
    };

    ExportLastMonthBorrowings = async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<Response> => {
        const now = new Date();
        const startCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const startLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

        const rows = await this.borrowRepo.rawQuery(
            `
            SELECT
                u.fullname AS userName,
                u.email AS userEmail,
                bk.title AS bookTitle,
                bk.ISBN AS isbn,
                br.borrowedAt,
                br.BorrowDuration,
                br.DeadlineDate,
                br.returnedAt
            FROM BorrowingsTable br
            INNER JOIN UsersTable u ON u.id = br.user_id
            INNER JOIN BooksTable bk ON bk.id = br.book_id
            WHERE br.borrowedAt >= ?
              AND br.borrowedAt < ?
            ORDER BY br.borrowedAt ASC
            `,
            [startLastMonth, startCurrentMonth]
        );
        return await this.ExportCSV(res, rows as Record<string, any>[], "borrowings-last-month");
    };




}

export default new BorrowService();
