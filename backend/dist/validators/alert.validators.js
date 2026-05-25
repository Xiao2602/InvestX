"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteAlertSchema = exports.createAlertSchema = void 0;
const zod_1 = require("zod");
exports.createAlertSchema = zod_1.z.object({
    ticker: zod_1.z
        .string({ message: 'Ticker is required' })
        .min(1, 'Ticker is required')
        .max(30, 'Ticker must be at most 30 characters')
        .transform((val) => val.toUpperCase()),
    targetPrice: zod_1.z
        .number({ message: 'Target price is required' })
        .positive('Target price must be greater than 0'),
    condition: zod_1.z.enum(['ABOVE', 'BELOW'], {
        message: 'Condition must be ABOVE or BELOW',
    }),
});
exports.deleteAlertSchema = zod_1.z.object({
    alertId: zod_1.z.string({ message: 'Alert ID is required' }).uuid('Invalid alert ID'),
});
