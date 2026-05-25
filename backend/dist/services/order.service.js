"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.executePendingOrders = exports.getOrderBook = exports.getUserOrders = exports.cancelOrder = exports.createLimitOrder = exports.seedMarketMakerLiquidity = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const market_service_1 = require("./market.service");
const errors_1 = require("../utils/errors");
const currency_1 = require("../utils/currency");
const matching_service_1 = require("./matching.service");
const client_1 = require("@prisma/client");
/**
 * Seed Market Maker liquidity around the real-time stock price.
 */
const seedMarketMakerLiquidity = async (ticker) => {
    try {
        const quote = await (0, market_service_1.getQuote)(ticker);
        const price = quote.c;
        if (!price || price <= 0)
            return;
        let mm = await prisma_1.default.user.findUnique({ where: { username: 'MarketMaker' } });
        if (!mm) {
            mm = await prisma_1.default.user.create({
                data: {
                    email: 'marketmaker@investx.com',
                    username: 'MarketMaker',
                    passwordHash: 'mm_disabled_password',
                    cashBalance: 999999999.99,
                    preferredCurrency: 'USD'
                }
            });
        }
        // Delete old pending MM orders for this ticker to prevent database bloat
        await prisma_1.default.order.deleteMany({
            where: {
                userId: mm.id,
                ticker,
                status: 'PENDING'
            }
        });
        const mmOrders = [];
        const spread = 0.005; // 0.5% starting spread
        for (let i = 0; i < 3; i++) {
            const bidPrice = price * (1 - spread - i * 0.003);
            const askPrice = price * (1 + spread + i * 0.003);
            const qty = 10 + Math.floor(Math.random() * 90); // Random qty between 10 and 100
            mmOrders.push({
                userId: mm.id,
                ticker,
                side: 'BUY',
                orderType: 'LIMIT',
                quantity: new client_1.Prisma.Decimal(qty),
                limitPrice: new client_1.Prisma.Decimal(bidPrice),
                status: 'PENDING',
            });
            mmOrders.push({
                userId: mm.id,
                ticker,
                side: 'SELL',
                orderType: 'LIMIT',
                quantity: new client_1.Prisma.Decimal(qty),
                limitPrice: new client_1.Prisma.Decimal(askPrice),
                status: 'PENDING',
            });
        }
        await prisma_1.default.order.createMany({
            data: mmOrders
        });
    }
    catch (error) {
        console.error(`[MarketMaker] Seeding failed for ${ticker}:`, error);
    }
};
exports.seedMarketMakerLiquidity = seedMarketMakerLiquidity;
/**
 * Create a LIMIT order and immediately execute matching engine.
 * Reserves cash (for BUY) or holdings (for SELL) upfront to prevent double-spending.
 */
const createLimitOrder = async (userId, ticker, side, quantity, limitPrice) => {
    return await prisma_1.default.$transaction(async (tx) => {
        const user = await tx.user.findUnique({ where: { id: userId } });
        if (!user)
            throw new errors_1.NotFoundError('User not found');
        const isMarketMaker = user.username === 'MarketMaker';
        if (side === 'BUY' && !isMarketMaker) {
            const requiredFunds = limitPrice * quantity;
            if (user.cashBalance.toNumber() < requiredFunds) {
                const sym = (0, currency_1.getCurrencySymbol)(user.preferredCurrency);
                throw new errors_1.BadRequestError(`Insufficient funds for limit order. Required: ${sym}${requiredFunds.toFixed(2)}, Available: ${sym}${user.cashBalance.toNumber().toFixed(2)}`);
            }
            // Deduct cash immediately
            await tx.user.update({
                where: { id: userId },
                data: { cashBalance: { decrement: requiredFunds } }
            });
        }
        if (side === 'SELL' && !isMarketMaker) {
            const holding = await tx.holding.findUnique({
                where: { userId_ticker: { userId, ticker } }
            });
            if (!holding || holding.quantity.toNumber() < quantity) {
                throw new errors_1.BadRequestError(`Insufficient ${ticker} shares for limit sell order`);
            }
            // Deduct shares immediately
            if (holding.quantity.toNumber() === quantity) {
                await tx.holding.delete({ where: { id: holding.id } });
            }
            else {
                await tx.holding.update({
                    where: { id: holding.id },
                    data: { quantity: { decrement: quantity } }
                });
            }
        }
        const order = await tx.order.create({
            data: {
                userId,
                ticker,
                side,
                orderType: 'LIMIT',
                quantity,
                limitPrice,
                status: 'PENDING',
            }
        });
        // Run matching engine for this ticker
        await (0, matching_service_1.matchTickerOrders)(ticker, tx);
        const finalOrder = await tx.order.findUnique({ where: { id: order.id } });
        return finalOrder;
    });
};
exports.createLimitOrder = createLimitOrder;
/**
 * Cancel a pending limit order and refund reserved cash/assets.
 */
const cancelOrder = async (userId, orderId) => {
    return await prisma_1.default.$transaction(async (tx) => {
        const order = await tx.order.findUnique({ where: { id: orderId } });
        if (!order)
            throw new errors_1.NotFoundError('Order not found');
        if (order.userId !== userId)
            throw new errors_1.NotFoundError('Order not found');
        if (order.status !== 'PENDING' && order.status !== 'PARTIAL') {
            throw new errors_1.BadRequestError(`Cannot cancel order with status: ${order.status}`);
        }
        const remainingQty = order.quantity.toNumber() - order.filledQuantity.toNumber();
        if (remainingQty > 0) {
            if (order.side === 'BUY') {
                const refundAmount = order.limitPrice.toNumber() * remainingQty;
                await tx.user.update({
                    where: { id: userId },
                    data: { cashBalance: { increment: refundAmount } }
                });
            }
            else if (order.side === 'SELL') {
                const existingHolding = await tx.holding.findUnique({
                    where: { userId_ticker: { userId, ticker: order.ticker } }
                });
                if (existingHolding) {
                    await tx.holding.update({
                        where: { id: existingHolding.id },
                        data: { quantity: { increment: remainingQty } }
                    });
                }
                else {
                    const user = await tx.user.findUnique({ where: { id: userId } });
                    await tx.holding.create({
                        data: {
                            userId,
                            ticker: order.ticker,
                            quantity: remainingQty,
                            avgBuyPrice: order.limitPrice || 0,
                            currency: user?.preferredCurrency || 'USD'
                        }
                    });
                }
            }
        }
        const updated = await tx.order.update({
            where: { id: orderId },
            data: { status: 'CANCELLED' }
        });
        return updated;
    });
};
exports.cancelOrder = cancelOrder;
/**
 * Get all orders for a user.
 */
const getUserOrders = async (userId, status) => {
    const where = { userId };
    if (status) {
        where.status = status;
    }
    else {
        // Return pending/partial orders by default if no status specified
        where.status = { in: ['PENDING', 'PARTIAL'] };
    }
    return await prisma_1.default.order.findMany({
        where,
        orderBy: { createdAt: 'desc' }
    });
};
exports.getUserOrders = getUserOrders;
/**
 * Fetch aggregated order book bids & asks, seeding market maker first.
 */
const getOrderBook = async (ticker) => {
    // Ensure the market maker seeds active liquidity first
    await (0, exports.seedMarketMakerLiquidity)(ticker);
    // Group bids
    const bidsRaw = await prisma_1.default.order.groupBy({
        by: ['limitPrice'],
        where: {
            ticker,
            side: 'BUY',
            status: { in: ['PENDING', 'PARTIAL'] }
        },
        _sum: {
            quantity: true,
            filledQuantity: true
        },
        orderBy: {
            limitPrice: 'desc'
        },
        take: 5
    });
    // Group asks
    const asksRaw = await prisma_1.default.order.groupBy({
        by: ['limitPrice'],
        where: {
            ticker,
            side: 'SELL',
            status: { in: ['PENDING', 'PARTIAL'] }
        },
        _sum: {
            quantity: true,
            filledQuantity: true
        },
        orderBy: {
            limitPrice: 'asc'
        },
        take: 5
    });
    const bids = bidsRaw
        .map(b => {
        const qty = (b._sum.quantity?.toNumber() || 0) - (b._sum.filledQuantity?.toNumber() || 0);
        return {
            price: b.limitPrice ? b.limitPrice.toNumber() : 0,
            quantity: qty
        };
    })
        .filter(b => b.quantity > 0);
    const asks = asksRaw
        .map(a => {
        const qty = (a._sum.quantity?.toNumber() || 0) - (a._sum.filledQuantity?.toNumber() || 0);
        return {
            price: a.limitPrice ? a.limitPrice.toNumber() : 0,
            quantity: qty
        };
    })
        .filter(a => a.quantity > 0);
    return { bids, asks };
};
exports.getOrderBook = getOrderBook;
/**
 * Check and execute pending limit orders (animated by cron).
 */
const executePendingOrders = async () => {
    const pendingTickers = await prisma_1.default.order.findMany({
        where: { status: { in: ['PENDING', 'PARTIAL'] } },
        select: { ticker: true },
        distinct: ['ticker']
    });
    let executedCount = 0;
    for (const item of pendingTickers) {
        try {
            await (0, exports.seedMarketMakerLiquidity)(item.ticker);
            await prisma_1.default.$transaction(async (tx) => {
                await (0, matching_service_1.matchTickerOrders)(item.ticker, tx);
            });
            executedCount++;
        }
        catch (error) {
            console.error(`Error matching orders for ticker ${item.ticker}:`, error);
        }
    }
    return { checked: pendingTickers.length, executed: executedCount };
};
exports.executePendingOrders = executePendingOrders;
