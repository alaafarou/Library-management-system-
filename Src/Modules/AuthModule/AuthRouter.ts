import AuthService from "./AuthService";
import { Router } from "express";
import { validation } from "../../middlwares/validation.middleware";
import { confirmEmailValidation, loginValidation, SingupValidation } from "./AuthValidation";


const AuthRouter:Router = Router()


AuthRouter.post("/signup", validation(SingupValidation), AuthService.Singup)

AuthRouter.post("/confrimEmail", validation(confirmEmailValidation), AuthService.ConfirmEmail)

AuthRouter.post("/login", validation(loginValidation), AuthService.login)


// AuthRouter.post("/forgotpassword", validation(forgotpasswordOtpValidation), AuthService.forgotpasswordOtp)


// AuthRouter.patch("/resetpassword", validation(ResetpasswordValidation), AuthService.Resetpassword)

export default AuthRouter



