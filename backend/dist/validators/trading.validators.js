"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cancelOrderSchema = exports.limitOrderSchema = exports.tradeSchema = void 0;
const zod_1 = require("zod");
exports.tradeSchema = zod_1.z.object({
    ticker: zod_1.z
        .string({ message: 'Ticker is required' })
        .min(1, 'Ticker is required')
        .max(30, 'Ticker must be at most 30 characters')
        .transform((val) => val.toUpperCase()),
    quantity: zod_1.z
        .number({ message: 'Quantity is required' })
        .positive('Quantity must be greater than 0')
        .max(1000000, 'Quantity must be at most 1,000,000'),
});
exports.limitOrderSchema = zod_1.z.object({
    ticker: zod_1.z
        .string({ message: 'Ticker is required' })
        .min(1, 'Ticker is required')
        .max(30, 'Ticker must be at most 30 characters')
        .transform((val) => val.toUpperCase()),
    side: zod_1.z.enum(['BUY', 'SELL'], { message: 'Side must be BUY or SELL' }),
    quantity: zod_1.z
        .number({ message: 'Quantity is required' })
        .positive('Quantity must be greater than 0'),
    limitPrice: zod_1.z
        .number({ message: 'Limit price is required' })
        .positive('Limit price must be greater than 0'),
});
exports.cancelOrderSchema = zod_1.z.object({
    orderId: zod_1.z.string({ message: 'Order ID is required' }).uuid('Invalid order ID'),
});
