
import { UserRepositry } from '../../Utilis/DatabasePattern/UserRepositry';
import { OtpRepositry } from '../../Utilis/DatabasePattern/OtpResposatory';
import { OtpEnum } from '../../Utilis/emial/email';
import { createOtpNumber } from '../../Utilis/emial/RandomOtp';
import { BadRequestException, ConflictException, NotFoundException } from '../../Utilis/response/ErrorResponse';
import { CompareHash, GenerateHash } from '../../Utilis/Security/hash';
import { SuccesResponse } from '../../Utilis/response/SucessResponse';
import { loginResponse } from './AuthEntites';
import type { Request, Response, NextFunction } from 'express';
import { StatusEnum } from '../../Utilis/Enums';
import { GenerateCredentials } from '../../Utilis/Security/security';




class AuthenticationService {


    private UserModel = new UserRepositry();
    private OtpModel = new OtpRepositry();


    constructor() { }


    private async SendEmail({ userID, Type = OtpEnum.confirmEmail }: {userID:number , Type?: OtpEnum }) {
        const [Otp] = await this.OtpModel.create({
            data: [
                {
                    user: {id: userID},
                    Code: await GenerateHash({plaintext: createOtpNumber()}),
                    Type,
                    ExpiredAt: new Date(Date.now() + Number(process.env.OTP_EXPIRES_IN)),
                    IsUsed: false,
                }
            ]
        }) || []
        if (!Otp) {
            throw new BadRequestException("failed to generate otp for confirm email")
        }

    }

    Singup = async (req: Request, res: Response, next: NextFunction): Promise<Response> => {
        
        const { email, password, fullname } = req.body

        // index only scan search
        const checkuser = await this.UserModel.findOne({
            filter: {
                email,
                Status: StatusEnum.Active,
            },
            select: { email: true }
        })
        if (checkuser) {
            throw new ConflictException("this user already created")
        }

        // write slowe but its ok 
        const [user] = await this.UserModel.create({
            data: [
                {
                    fullname,
                    email,
                    password: await GenerateHash({plaintext: password}),
                    ...req.body
                }
            ]
        }) || []

        if (!user) {
            throw new BadRequestException("this user already created")
        }

        await this.SendEmail({ userID: user.id, Type: OtpEnum.confirmEmail })

        return SuccesResponse({ res, statuscode: 201 , message: "Email Created Successfully" })
    }

    ConfirmEmail = async (req: Request, res: Response, next: NextFunction): Promise<Response> => {
        const { email, Code } = req.body
        const User = await this.UserModel.findOne({
            filter: {
                email,
                Status: StatusEnum.Active,
                isConfirmed: false,
            },
            select: { id: true }
        })
        if (!User) {
            throw new NotFoundException("this account not created")
        }
        const Otp = await this.OtpModel.findOne({
            filter:{
                user:{id:User.id},
                Type: OtpEnum.confirmEmail,
                IsUsed: false,
            },
            select: { id: true, Code: true, ExpiredAt: true, IsUsed: true }
        })

        if(!Otp){
            throw new NotFoundException("Invalid Otp")
        }

        if (Otp.ExpiredAt < new Date()) {
            throw new BadRequestException("code expired")
        }

        if(!await CompareHash({plaintext: Code, HashedValue: Otp.Code})){
            throw new BadRequestException("Invalid Otp")
        }

            const [OtpResult,UserResult] = await Promise.all([
                this.OtpModel.findOneAndupdate({
                    filter: { id: Otp.id, IsUsed: false },
                    update: { IsUsed: true }
                }),
                this.UserModel.findOneAndupdate({
                    filter: { id: User.id },
                    update: { isConfirmed: true }
                })
            ])

            if(!OtpResult || !UserResult){
                throw new BadRequestException("failed to confirm email")
            }

        
        return SuccesResponse({ res, message: "Email confirmed successfully", statuscode: 200,})
        
    }

    login = async (req: Request, res: Response, next: NextFunction): Promise<Response> => {
        const { email, password } = req.body

        const User = await this.UserModel.findOne({
            filter: {
                email,
                Status: StatusEnum.Active,
                isConfirmed: true,
            },
            select: { id: true, Role: true ,password: true },
        })


        if (!User) {
            throw new NotFoundException("this account doesnt exists")
        }

     

        if (!await CompareHash({ plaintext: password, HashedValue: User.password! })) {
            throw new BadRequestException("sorry wrong password or Email")
        }

        const Credentials = await GenerateCredentials(User)

        return SuccesResponse<loginResponse>({ res, statuscode: 200, data:Credentials  })

    }

}
export default new AuthenticationService();









// forgotpasswordOtp = async (req: Request, res: Response, next: NextFunction): Promise<Response> => {
//     const { email } = req.body
//     const User = await this.UserModel.findOne({
//         filter: {
//             email,
//             Status: StatusEnum.Active,
//         },
    
//     })
//     if (!User) {
//         throw new NotFoundException("this account not created")
//     }
//     if (!User.Otps) {
//         await this.SendEmail({ userID: User._id, type: OtpEnum.Forgotpassword })
//     }
//     if (User.Otps && User.Otps.length > 0) {
//         const otp = User.Otps[0];
//         throw new ConflictException(`Fail to generate new OTP, please try again after ${otp?.expiresAt}`);
//     }
//     await this.SendEmail({ userID: User._id, type: OtpEnum.Forgotpassword })
//     return SuccesResponse({ res, statuscode: 200 })
// }

// ResendForgotPasswordOtp = async (req: Request, res: Response, next: NextFunction): Promise<Response> => {
//     const { email } = req.body

//     const User = await this.UserModel.findOne({
//         filter: {
//             email,
//             DeletedAt: { $exists: false },
//             Status: StatusEnum.Active
//         },
//         options: {
//             populate: [
//                 {
//                     path: "Otps",
//                     match: { type: OtpEnum.Forgotpassword }
//                 }]
//         }
//     })

//     if (!User) {
//         throw new NotFoundException("this account already confirmed or doesnt exist")
//     }


//     if (User.Otps?.length && User.Otps) {
//         throw new ConflictException(`fail to generate new otp pls try again after ${User.Otps[0]!.expiresAt}`)
//     }

//     await this.SendEmail({ userID: User._id, type: OtpEnum.Forgotpassword })

//     return SuccesResponse({ res, statuscode: 200, data: {} })
// }


// Resetpassword = async (req: Request, res: Response, next: NextFunction): Promise<Response> => {

//     const { email, code, password } = req.body
//     const User = await this.UserModel.findOne({
//         filter: {
//             email,
//             DeletedAt: { $exists: false },
//             Status: StatusEnum.Active,
//         },
//         options: {
//             populate: [
//                 {
//                     path: "Otps",
//                     match: { type: OtpEnum.Forgotpassword }
//                 }
//             ]
//         }
//     })
//     if (!User) {
//         throw new NotFoundException("this account does not exist")
//     }
//     if (!User.Otps || User.Otps.length === 0) {
//         throw new NotFoundException("OTP code expired or not found");
//     }

//     if (!(await CompareHash({ plaintext: code, HashedValue: User.Otps[0]?.code as string }))) {
//         throw new BadRequestException("Invalid OTP code");
//     }

//     User.password = password
//     await User.save()
//     await this.OtpModel.findOneAndDelete({
//         filter: {
//             _id: User.Otps[0]!._id,
//             type: OtpEnum.Forgotpassword
//         }
//     })
//     return SuccesResponse<UserResponse>({ res, statuscode: 200, data: { user: User } })
// }