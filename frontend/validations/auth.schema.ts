import { z } from "zod";

const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/;

export const strongPasswordSchema = z
  .string()
  .min(8, "Must be at least 8 characters.")
  .max(128)
  .regex(
    STRONG_PASSWORD_REGEX,
    "Must contain an uppercase letter, a lowercase letter, a number, and a symbol.",
  );

export const loginSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
  rememberMe: z.boolean().optional(),
});
export type LoginFormValues = z.infer<typeof loginSchema>;

export const mfaVerifySchema = z.object({
  code: z.string().length(6, "Enter the 6-digit code."),
});
export type MfaVerifyFormValues = z.infer<typeof mfaVerifySchema>;

export const mfaEnableSchema = z.object({
  code: z.string().length(6, "Enter the 6-digit code."),
});
export type MfaEnableFormValues = z.infer<typeof mfaEnableSchema>;

export const forgotPasswordSchema = z.object({
  email: z.email("Enter a valid email address."),
});
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z.object({
  newPassword: strongPasswordSchema,
});
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required."),
  newPassword: strongPasswordSchema,
});
export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;
