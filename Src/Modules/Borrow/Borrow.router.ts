import { Router } from "express";
import { Authorization } from "../../middlwares/Authentication.middleware";
import { validation } from "../../middlwares/validation.middleware";
import { RoleEnum } from "../../Utilis/Enums";
import BorrowService from "./Borrow.service";
import {
    checkoutBorrowValidation,
    PagingValidation,
    reportPeriodValidation,
    returnBorrowValidation
} from "./Borrow.validation";

const BorrowRouter = Router();

BorrowRouter.post(
    "/checkout",
    Authorization({ AcessRoles: [RoleEnum.user] }),
    validation(checkoutBorrowValidation),
    BorrowService.checkout
);

BorrowRouter.get(
    "/BorrowedBooks",
    Authorization({ AcessRoles: [RoleEnum.user] }),
    BorrowService.ListBooksBorrowed
);

BorrowRouter.get(
    "/OverdueBooks/sql",
    Authorization({ AcessRoles: [RoleEnum.user] }),
    validation(PagingValidation),
    BorrowService.ListBooksOverdueSQl
);

BorrowRouter.get(
    "/OverdueBooks",
    Authorization({ AcessRoles: [ RoleEnum.user] }),
    validation(PagingValidation),
    BorrowService.ListBooksOverdue
);

BorrowRouter.get(
    "/report/period",
    Authorization({ AcessRoles: [RoleEnum.admin] }),
    validation(reportPeriodValidation),
    BorrowService.BorrowingAnalyticsByPeriod
);


BorrowRouter.get(
    "/report/OverdueLastMonth",
    Authorization({ AcessRoles: [RoleEnum.admin] }),
    BorrowService.ExportLastMonthOverdue
);

BorrowRouter.get(
    "/report/borrowings-last-month",
    Authorization({ AcessRoles: [RoleEnum.admin] }),
    BorrowService.ExportLastMonthBorrowings
);

BorrowRouter.patch(
    "/ReturnBook/:BookId",
    Authorization({ AcessRoles: [RoleEnum.user] }),
    validation(returnBorrowValidation),
    BorrowService.returnBorrow
);

export default BorrowRouter;

