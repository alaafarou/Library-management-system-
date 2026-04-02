import { z } from "zod";

const idParam = z.strictObject({
    id: z.coerce.number().int().positive(),
});

export const createBookValidation = {
    body: z.strictObject({
        title: z.string().min(1, "title is required").max(255),
        author: z.string().max(255).optional(),
        ISBN: z.string().min(1, "ISBN is required").max(32),
        availableQuantity: z.coerce.number().int().min(0),
        shelfLocation: z.string().min(1, "shelfLocation is required").max(255),
    }),
};


export const updateBookValidation = {
    params: idParam,
    body: z
        .strictObject({
            title: z.string().min(1).max(255).optional(),
            author: z.string().max(255).nullable().optional(),
            ISBN: z.string().min(1).max(32).optional(),
            availableQuantity: z.coerce.number().int().min(0).optional(),
            shelfLocation: z.string().min(1).max(255).optional(),
        })
        .refine((data) => Object.keys(data).length > 0, {
            message: "at least one field is required",
        }),
};


export const listBooksValidation = {
    query: z
        .strictObject({
            page: z.coerce.number().int().min(1),
            size: z.coerce.number().int().min(1).max(100),
            title: z.string().max(255).optional(),
            author: z.string().max(255).optional(),
            ISBN: z.string().max(32).optional(),
        })
};


// export const searchBooksValidation = {
//     query: z.strictObject({
//         q: z.string().min(1, "q is required").max(200),
//         page: z.coerce.number().int().min(1).default(1),
//         limit: z.coerce.number().int().min(1).max(100).default(10),
//     }),
// };
