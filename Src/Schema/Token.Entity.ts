/* eslint-disable prettier/prettier */
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Index, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './User.Entity';



@Entity({ name: 'TokensTable' })
@Index('idx_tokens_jti', ['jti'])
export class Token {

    @PrimaryGeneratedColumn()
    id!: number;

    @Column({
        type: 'varchar',
        length: 255,
        unique: true,
        nullable: false,
    })
    jti!: string;

    @Column({
        type: 'datetime',
        nullable: false,
    })
    ExpiredAt!: Date;

 

    @UpdateDateColumn({
        type: 'datetime',
        nullable: false,
    })
    updatedAt!: Date;



    @ManyToOne(() => User, (user) => user.Tokens, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'used_by' })  // contorl name of the column in the databse 
    user!: User;


}