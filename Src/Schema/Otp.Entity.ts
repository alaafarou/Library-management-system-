/* eslint-disable prettier/prettier */
import { OtpEnum } from '../Utilis/emial/email';
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, JoinColumn, ManyToOne, Index } from 'typeorm';
import { User } from './User.Entity';



@Entity({ name: 'OtpsTable' })
@Index('idx_otps_used_by', ['user'])
export class Otp {

    @PrimaryGeneratedColumn()
    id!: number;

    @Column({
        type: 'varchar',
        length: 255,
        nullable: false,
    })
    Code!: string;


    @Column({
        type: 'enum',
        enum: OtpEnum,
        default: OtpEnum.confirmEmail,
    })
    Type!: OtpEnum;


    @Column({
        default: false,
        type: 'boolean'
    })
    IsUsed!: boolean;

    

    @Column({
        type: 'datetime',
        nullable: false,
    })
    ExpiredAt!: Date;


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



    @ManyToOne(() => User, (user) => user.Otps, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'used_by' })  // contorl name of the column in the databse 
    user!: User;

}