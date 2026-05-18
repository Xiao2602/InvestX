import { z } from 'zod';

export const updateProfileSchema = z.object({
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username must be at most 30 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers and underscores')
    .optional(),
  email: z
    .string()
    .email('Invalid email format')
    .optional(),
  preferredCurrency: z
    .enum(['USD', 'EUR'])
    .optional(),
}).refine(data => data.username || data.email || data.preferredCurrency, {
  message: 'At least one field must be provided',
});

export const changePasswordSchema = z.object({
  oldPassword: z
    .string({ message: 'Old password is required' })
    .min(1, 'Old password is required'),
  newPassword: z
    .string({ message: 'New password is required' })
    .min(8, 'New password must be at least 8 characters')
    .regex(/[A-Z]/, 'New password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'New password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'New password must contain at least one number'),
});

export const updateAvatarSchema = z.object({
  avatarUrl: z
    .string({ message: 'Avatar URL is required' })
    .url('Invalid URL format'),
});
