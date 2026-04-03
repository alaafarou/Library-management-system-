import {
    Column,
    CreateDateColumn,
    Entity,
    Index,
    OneToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from "typeorm";

@Entity({ name: "BooksTable" })
@Index("idx_books_isbn", ["ISBN"], { unique: true })
@Index("idx_books_title", ["title"], { unique: true })
@Index("idx_books_author", ["author"])
export class Book {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "varchar", length: 255, nullable: false })
    title!: string;

    @Column({ type: "varchar", length: 255, nullable: false })
    author!: string ;

    @Column({ type: "varchar", length: 32, nullable: false  })
    ISBN!: string;

    /** Copies available to borrow; update in checkout/return logic. */
    @Column({ type: "int", nullable: false, default: 0 })
    availableQuantity!: number;

    @Column({ type: "varchar", length: 255, nullable: false })
    shelfLocation!: string;

    @CreateDateColumn({ type: "datetime" })
    createdAt!: Date;

    @UpdateDateColumn({ type: "datetime" })
    updatedAt!: Date;

    @OneToMany(
        () => require("./Borrowing.Entity").Borrowing,
        (borrowing: import("./Borrowing.Entity").Borrowing) => borrowing.book,
    )
    borrowings!: import("./Borrowing.Entity").Borrowing[];
}
