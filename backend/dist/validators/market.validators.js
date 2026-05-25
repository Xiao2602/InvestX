"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.historyQuerySchema = exports.searchQuerySchema = exports.quoteQuerySchema = void 0;
const zod_1 = require("zod");
exports.quoteQuerySchema = zod_1.z.object({
    symbol: zod_1.z
        .string({ message: 'Symbol is required' })
        .min(1, 'Symbol is required')
        .max(10, 'Symbol must be at most 10 characters')
        .transform((val) => val.toUpperCase()),
});
exports.searchQuerySchema = zod_1.z.object({
    query: zod_1.z
        .string({ message: 'Search query is required' })
        .min(1, 'Search query is required')
        .max(50, 'Search query must be at most 50 characters'),
});
exports.historyQuerySchema = zod_1.z.object({
    symbol: zod_1.z
        .string({ message: 'Symbol is required' })
        .min(1, 'Symbol is required')
        .transform((val) => val.toUpperCase()),
    resolution: zod_1.z
        .string()
        .default('D'),
    from: zod_1.z
        .string({ message: 'From timestamp is required' })
        .regex(/^\d+$/, 'From must be a unix timestamp')
        .transform(Number),
    to: zod_1.z
        .string({ message: 'To timestamp is required' })
        .regex(/^\d+$/, 'To must be a unix timestamp')
        .transform(Number),
});
