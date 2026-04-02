import {
    BeforeInsert,
    Check,
    Column,
    CreateDateColumn,
    Entity,
    Index,
    OneToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from "typeorm";
import { GenerateHash } from "../Utilis/Security/hash";
import { Otp } from "./Otp.Entity";
import { providerEnum, RoleEnum, StatusEnum } from "../Utilis/Enums";
import { Token } from "./Token.Entity";
import type { Borrowing } from "./Borrowing.Entity";




@Entity({ name: 'UsersTable' })
@Index('idx_users_email', ['email'], { unique: true }) // unique non clustered index on the email column
@Index('idx_users_phoneNumber', ['phoneNumber'], { unique: true }) // unique non clustered index on the phoneNumber column
@Check(`(provider = 'google' AND password IS NULL) OR (provider = 'system' AND password IS NOT NULL)`)


export class User {

    @PrimaryGeneratedColumn()  // Auto incremented column and primary key column
    id!: number;

    @Column({
        type: 'varchar',
        length: 255,
        nullable: false,
    })
    fullname!: string;


    @Column({
        type: 'varchar',
        length: 255,
        nullable: false
    })
    password!: string;


    @BeforeInsert()
    async hashPassword() {
        this.password = await GenerateHash({ plaintext: this.password });
    }


    @Column({
        type: 'varchar',
        length: 255,
        nullable: false,
    })
    email!: string;


    @Column({
        default: false,
        nullable: false,
        type: 'boolean'
    })
    isConfirmed!: boolean;

    @Column({
        type: 'enum',
        enum: StatusEnum,
        default: StatusEnum.Active,
        nullable: false,
    })
    Status!: StatusEnum;


    @CreateDateColumn({
        type: 'datetime',
        nullable: false,
    })
    createdAt!: Date;

    @UpdateDateColumn({
        type: 'datetime',
        nullable: false,
    })
    updatedAt!: Date;

  
    @Column({
        type: 'enum',
        enum: RoleEnum,
        default: RoleEnum.user,
        nullable: false,
    })
    Role!: RoleEnum;


    @OneToMany(() => Otp, (otp) => otp.user)
    Otps!: Otp[];

    @OneToMany(() => Token, (token) => token.user)
    Tokens!: Token[];

    @OneToMany(
        () => require("./Borrowing.Entity").Borrowing,
        (b: Borrowing) => b.user,
    )
    borrowings!: Borrowing[];
}

