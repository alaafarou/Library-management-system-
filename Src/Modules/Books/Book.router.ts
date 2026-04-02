import { Router } from "express";
import { validation } from "../../middlwares/validation.middleware";
import BookService from "./Book.service";
import {
    createBookValidation,
    listBooksValidation,
    updateBookValidation,
} from "./Book.validation";
import { RoleEnum } from "../../Utilis/Enums";
import { Authorization } from "../../middlwares/Authentication.middleware";

const BookRouter = Router();
BookRouter.post("/",Authorization({ AcessRoles: [RoleEnum.admin] }), validation(createBookValidation), BookService.create);
BookRouter.patch("/:id",Authorization({ AcessRoles: [RoleEnum.admin] }), validation(updateBookValidation), BookService.update);
BookRouter.get("/",Authorization({ AcessRoles: [RoleEnum.admin , RoleEnum.user] }),validation(listBooksValidation), BookService.GetAllBooks);

export default BookRouter;
