import {
    Column,
    CreateDateColumn,
    Entity,
    Index,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from "typeorm";
import { User } from "./User.Entity";
import { Book } from "./Book.Entity";

@Entity({ name: "BorrowingsTable"  })
@Index("idx_borrowings_user_book", ["user", "book"], { unique: true })
@Index("idx_borrowings_DeadlineDate", ["DeadlineDate"])
export class Borrowing {
    @PrimaryGeneratedColumn()
    id!: number;

    @ManyToOne(() => User, (user) => user.borrowings, { onDelete: "CASCADE" })
    @JoinColumn({ name: "user_id" })
    user!: User;

    @ManyToOne(() => Book, (book) => book.borrowings, { onDelete: "CASCADE" })
    @JoinColumn({ name: "book_id" })
    book!: Book;

    @CreateDateColumn({ type: "datetime" })
    borrowedAt!: Date;

    @Column({ type: "datetime", nullable: false })
    BorrowDuration!: Date;

    @Column({ type: "datetime", nullable: false })
    DeadlineDate!: Date;

    /** Null while checked out; set when returned. Overdue: returnedAt IS NULL AND dueDate < now. */
    @Column({ type: "datetime", nullable: true })
    returnedAt!: Date | null;

    @CreateDateColumn({ type: "datetime" })
    createdAt!: Date;
}
