"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getLeaderboard = exports.getPortfolioSnapshots = exports.takeAllSnapshots = exports.takePortfolioSnapshot = exports.getTransactionHistory = exports.getUserPortfolio = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const market_service_1 = require("./market.service");
const errors_1 = require("../utils/errors");
const currency_1 = require("../utils/currency");
/**
 * Get the full portfolio dashboard for a user.
 */
const getUserPortfolio = async (userId) => {
    const user = await prisma_1.default.user.findUnique({
        where: { id: userId },
        include: {
            holdings: true,
            transactions: {
                orderBy: { executedAt: 'desc' },
                take: 10
            }
        }
    });
    if (!user)
        throw new errors_1.NotFoundError('User not found');
    let totalEquity = 0;
    const detailedHoldings = await Promise.all(user.holdings.map(async (holding) => {
        try {
            const quote = await (0, market_service_1.getQuote)(holding.ticker);
            const currentPrice = (0, currency_1.convertUsdToCurrency)(quote.c, user.preferredCurrency);
            const qty = holding.quantity.toNumber();
            const avgPrice = holding.avgBuyPrice.toNumber();
            const currentValue = currentPrice * qty;
            const costBasis = avgPrice * qty;
            const pl = currentValue - costBasis;
            const plPercentage = costBasis > 0 ? (pl / costBasis) * 100 : 0;
            totalEquity += currentValue;
            return {
                id: holding.id,
                ticker: holding.ticker,
                quantity: qty,
                avgBuyPrice: avgPrice,
                currentPrice,
                currentValue,
                costBasis,
                pl,
                plPercentage: Math.round(plPercentage * 100) / 100,
                currency: user.preferredCurrency,
            };
        }
        catch (error) {
            const qty = holding.quantity.toNumber();
            const avgPrice = holding.avgBuyPrice.toNumber();
            return {
                id: holding.id,
                ticker: holding.ticker,
                quantity: qty,
                avgBuyPrice: avgPrice,
                currentPrice: 0,
                currentValue: 0,
                costBasis: avgPrice * qty,
                pl: 0,
                plPercentage: 0,
                currency: user.preferredCurrency,
                error: 'Price unavailable',
            };
        }
    }));
    const cashBalance = user.cashBalance.toNumber();
    const totalPortfolioValue = cashBalance + totalEquity;
    const totalPL = detailedHoldings.reduce((sum, h) => sum + h.pl, 0);
    const totalCostBasis = detailedHoldings.reduce((sum, h) => sum + h.costBasis, 0);
    const totalPLPercentage = totalCostBasis > 0 ? (totalPL / totalCostBasis) * 100 : 0;
    return {
        cashBalance,
        totalEquity,
        totalPortfolioValue,
        totalPL,
        totalPLPercentage: Math.round(totalPLPercentage * 100) / 100,
        holdings: detailedHoldings,
        recentTransactions: user.transactions,
    };
};
exports.getUserPortfolio = getUserPortfolio;
/**
 * Get full transaction history for a user with pagination.
 */
const getTransactionHistory = async (userId, page = 1, limit = 20) => {
    const skip = (page - 1) * limit;
    const [transactions, total] = await Promise.all([
        prisma_1.default.transaction.findMany({
            where: { userId },
            orderBy: { executedAt: 'desc' },
            skip,
            take: limit,
        }),
        prisma_1.default.transaction.count({ where: { userId } }),
    ]);
    return {
        transactions,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        }
    };
};
exports.getTransactionHistory = getTransactionHistory;
/**
 * Take a snapshot of the user's portfolio (called by cron).
 */
const takePortfolioSnapshot = async (userId) => {
    const portfolio = await (0, exports.getUserPortfolio)(userId);
    const snapshot = await prisma_1.default.portfolioSnapshot.create({
        data: {
            userId,
            totalValue: portfolio.totalPortfolioValue,
            cashBalance: portfolio.cashBalance,
            equityValue: portfolio.totalEquity,
        }
    });
    return snapshot;
};
exports.takePortfolioSnapshot = takePortfolioSnapshot;
/**
 * Take snapshots for ALL users (called by cron).
 */
const takeAllSnapshots = async () => {
    const users = await prisma_1.default.user.findMany({ select: { id: true } });
    let successCount = 0;
    for (const user of users) {
        try {
            await (0, exports.takePortfolioSnapshot)(user.id);
            successCount++;
        }
        catch (error) {
            console.error(`Snapshot failed for user ${user.id}:`, error);
        }
    }
    return { total: users.length, success: successCount };
};
exports.takeAllSnapshots = takeAllSnapshots;
/**
 * Get portfolio snapshots for a user (performance chart).
 */
const getPortfolioSnapshots = async (userId, days = 30) => {
    const since = new Date();
    since.setDate(since.getDate() - days);
    return await prisma_1.default.portfolioSnapshot.findMany({
        where: {
            userId,
            snapshotAt: { gte: since }
        },
        orderBy: { snapshotAt: 'asc' }
    });
};
exports.getPortfolioSnapshots = getPortfolioSnapshots;
/**
 * Get leaderboard — top users by portfolio value.
 */
const getLeaderboard = async (limit = 20) => {
    // Get all users with their holdings
    const users = await prisma_1.default.user.findMany({
        select: {
            id: true,
            username: true,
            avatarUrl: true,
            cashBalance: true,
            createdAt: true,
            holdings: true,
            preferredCurrency: true,
        }
    });
    // Calculate total portfolio value for each user
    const leaderboard = await Promise.all(users.map(async (user) => {
        let equity = 0;
        for (const holding of user.holdings) {
            try {
                const quote = await (0, market_service_1.getQuote)(holding.ticker);
                const price = (0, currency_1.convertUsdToCurrency)(quote.c, user.preferredCurrency);
                equity += price * holding.quantity.toNumber();
            }
            catch (error) {
                // Skip if price unavailable
            }
        }
        const totalValue = user.cashBalance.toNumber() + equity;
        const initialCapital = 100000;
        const totalReturn = totalValue - initialCapital;
        const totalReturnPercentage = (totalReturn / initialCapital) * 100;
        return {
            userId: user.id,
            username: user.username,
            avatarUrl: user.avatarUrl,
            totalValue: Math.round(totalValue * 100) / 100,
            totalReturn: Math.round(totalReturn * 100) / 100,
            totalReturnPercentage: Math.round(totalReturnPercentage * 100) / 100,
            memberSince: user.createdAt,
            preferredCurrency: user.preferredCurrency,
        };
    }));
    // Sort by total value descending and add rank
    leaderboard.sort((a, b) => b.totalValue - a.totalValue);
    return leaderboard.slice(0, limit).map((entry, index) => ({
        rank: index + 1,
        ...entry,
    }));
};
exports.getLeaderboard = getLeaderboard;
