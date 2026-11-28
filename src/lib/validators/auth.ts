import { z } from "zod";

export const SignupSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  phone: z
    .string()
    .trim()
    .regex(/^(\+92|0)?3\d{9}$/, "Enter a valid Pakistani mobile number (03xx-xxxxxxx)")
    .optional()
    .or(z.literal("")),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128)
    .regex(/[a-zA-Z]/, "Password must include at least one letter")
    .regex(/[0-9]/, "Password must include at least one number"),
  khataNumber: z
    .string()
    .trim()
    .max(32, "Khata number must be 32 characters or less")
    .regex(/^[A-Za-z0-9_-]*$/, "Khata number can only contain letters, numbers, - or _")
    .optional()
    .or(z.literal("")),
  acceptTerms: z.literal(true, {
    message: "You must accept the Privacy Policy and Terms of Service",
  }),
});

export const LoginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required").max(128),
  rememberDevice: z.boolean().default(true),
});

export const SendOtpSchema = z.object({
  purpose: z.enum(["SIGNUP_VERIFY", "NEW_DEVICE_LOGIN", "PASSWORD_RESET"]).default("SIGNUP_VERIFY"),
  email: z.string().trim().email().toLowerCase().optional(),
});

export const VerifyOtpSchema = z.object({
  code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit verification code"),
  purpose: z.enum(["SIGNUP_VERIFY", "NEW_DEVICE_LOGIN", "PASSWORD_RESET"]).default("SIGNUP_VERIFY"),
  khataNumber: z
    .string()
    .trim()
    .max(32, "Khata number must be 32 characters or less")
    .regex(/^[A-Za-z0-9_-]*$/, "Khata number can only contain letters, numbers, - or _")
    .optional()
    .or(z.literal("")),
  rememberDevice: z.boolean().default(true),
});

export const ForgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
});

export const ResetPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit reset code"),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128)
    .regex(/[a-zA-Z]/, "Password must include at least one letter")
    .regex(/[0-9]/, "Password must include at least one number"),
});

export const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required").max(128),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128)
    .regex(/[a-zA-Z]/, "Password must include at least one letter")
    .regex(/[0-9]/, "Password must include at least one number"),
  revokeOtherSessions: z.boolean().default(true),
});

export const TotpCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^(\d{6}|[A-Za-z0-9]{4}-[A-Za-z0-9]{4}|[A-Za-z0-9]{8})$/, "Enter a 6-digit TOTP or 8-character backup code"),
  isBackupCode: z.boolean().default(false),
});
