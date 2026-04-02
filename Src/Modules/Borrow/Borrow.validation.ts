import { z } from "zod";

export const checkoutBorrowValidation = {
    body: z.strictObject({
        bookId: z.coerce.number().positive(),
        loanDays: z.coerce.number().min(1).max(365),
    }),
};


export const returnBorrowValidation = {
    params: z.strictObject({
        BookId: z.coerce.number().positive(),
    }),
};



export const PagingValidation = {
    query: z.strictObject({
        page: z.coerce.number().min(1).positive(),
        size: z.coerce.number().min(1).positive(),
    }),
};

export const reportPeriodValidation = {
    query: z.strictObject({
        startDate: z.coerce.date(),
        endDate: z.coerce.date(),
    }),
};

