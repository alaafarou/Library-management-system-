import { z } from "zod";
import { RoleEnum } from "../../Utilis/Enums";

const passwordSchema = z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(20, "Password must not exceed 20 characters")
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).+$/, {
        message: "Password must contain uppercase, lowercase, number, and special character (@$!%*?&)",
    });

export const SingupValidation = {
    body: z
        .strictObject({
            fullname: z.string().min(2, "Fullname must be at least 2 characters").max(50, "Fullname too long"),
            email: z.string().email("Invalid email format"),
            password: passwordSchema,
            confirmPassword: z.string(),
            phoneNumber: z.string().min(8, "phoneNumber is required"),
            Role: z.nativeEnum(RoleEnum).optional(),
        })
        .superRefine((data, ctx) => {
            if (data.confirmPassword !== data.password) {
                ctx.addIssue({
                    code: "custom",
                    path: ["confirmPassword"],
                    message: "confirmPassword mismatch with password",
                });
            }
        }),
};

export const confirmEmailValidation = {
    body: z.strictObject({
        email: z.string().email("Invalid email format"),
        Code: z.string().length(6, "OTP must be exactly 6 digits").regex(/^\d{6}$/, "OTP must contain only numbers"),
    }),
};

export const resendConfirmEmailValidation = {
    body: z.strictObject({
        email: z.string().email("Invalid email format"),
    }),
};

export const loginValidation = {
    body: z.strictObject({
        email: z.string().email("Invalid email format"),
        password: z.string().min(1, "Password is required"),
    }),
};


