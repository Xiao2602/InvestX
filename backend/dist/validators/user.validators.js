"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyPasswordSchema = exports.updateAvatarSchema = exports.changePasswordSchema = exports.updateProfileSchema = void 0;
const zod_1 = require("zod");
exports.updateProfileSchema = zod_1.z.object({
    username: zod_1.z
        .string()
        .min(3, 'Username must be at least 3 characters')
        .max(30, 'Username must be at most 30 characters')
        .regex(/^[a-zA-Z0-9_ -]+$/, 'Username can only contain letters, numbers, spaces, hyphens and underscores')
        .optional(),
    email: zod_1.z
        .string()
        .email('Invalid email format')
        .optional(),
    preferredCurrency: zod_1.z
        .enum(['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CNY', 'CHF', 'MAD', 'GNF', 'XOF'])
        .optional(),
}).refine(data => data.username || data.email || data.preferredCurrency, {
    message: 'At least one field must be provided',
});
exports.changePasswordSchema = zod_1.z.object({
    oldPassword: zod_1.z
        .string({ message: 'Old password is required' })
        .min(1, 'Old password is required'),
    newPassword: zod_1.z
        .string({ message: 'New password is required' })
        .min(8, 'New password must be at least 8 characters')
        .regex(/[A-Z]/, 'New password must contain at least one uppercase letter')
        .regex(/[a-z]/, 'New password must contain at least one lowercase letter')
        .regex(/[0-9]/, 'New password must contain at least one number'),
});
exports.updateAvatarSchema = zod_1.z.object({
    avatarData: zod_1.z
        .string({ message: 'Avatar data is required' }),
});
exports.verifyPasswordSchema = zod_1.z.object({
    password: zod_1.z
        .string({ message: 'Password is required' })
        .min(1, 'Password is required'),
});
