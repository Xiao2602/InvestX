"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkAlerts = exports.deleteAlert = exports.getUserAlerts = exports.createAlert = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const market_service_1 = require("./market.service");
const errors_1 = require("../utils/errors");
const currency_1 = require("../utils/currency");
/**
 * Create a price alert for a ticker.
 */
const createAlert = async (userId, ticker, targetPrice, condition) => {
    const alert = await prisma_1.default.alert.create({
        data: {
            userId,
            ticker,
            targetPrice,
            condition,
        }
    });
    return alert;
};
exports.createAlert = createAlert;
/**
 * Get all alerts for a user.
 */
const getUserAlerts = async (userId) => {
    return await prisma_1.default.alert.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' }
    });
};
exports.getUserAlerts = getUserAlerts;
/**
 * Delete an alert.
 */
const deleteAlert = async (userId, alertId) => {
    const alert = await prisma_1.default.alert.findUnique({ where: { id: alertId } });
    if (!alert)
        throw new errors_1.NotFoundError('Alert not found');
    if (alert.userId !== userId)
        throw new errors_1.NotFoundError('Alert not found');
    await prisma_1.default.alert.delete({ where: { id: alertId } });
    return { message: 'Alert deleted successfully' };
};
exports.deleteAlert = deleteAlert;
/**
 * Check all active alerts against current prices.
 * Called periodically by a cron job.
 */
const checkAlerts = async () => {
    const activeAlerts = await prisma_1.default.alert.findMany({
        where: { isTriggered: false },
        include: { user: true }
    });
    const triggeredAlerts = [];
    // Group alerts by ticker to minimize API calls
    const alertsByTicker = activeAlerts.reduce((acc, alert) => {
        if (!acc[alert.ticker])
            acc[alert.ticker] = [];
        acc[alert.ticker].push(alert);
        return acc;
    }, {});
    for (const [ticker, alerts] of Object.entries(alertsByTicker)) {
        try {
            const quote = await (0, market_service_1.getQuote)(ticker);
            const currentPrice = quote.c;
            if (!currentPrice)
                continue;
            for (const alert of alerts) {
                const targetPrice = alert.targetPrice.toNumber();
                let triggered = false;
                const currentPriceInUserCurrency = (0, currency_1.convertUsdToCurrency)(currentPrice, alert.user.preferredCurrency);
                if (alert.condition === 'ABOVE' && currentPriceInUserCurrency >= targetPrice) {
                    triggered = true;
                }
                else if (alert.condition === 'BELOW' && currentPriceInUserCurrency <= targetPrice) {
                    triggered = true;
                }
                if (triggered) {
                    await prisma_1.default.alert.update({
                        where: { id: alert.id },
                        data: { isTriggered: true }
                    });
                    triggeredAlerts.push({
                        ...alert,
                        currentPrice: currentPriceInUserCurrency, // Return the price in the user's currency
                    });
                }
            }
        }
        catch (error) {
            console.error(`Error checking alerts for ${ticker}:`, error);
        }
    }
    return { checked: activeAlerts.length, triggered: triggeredAlerts.length, alerts: triggeredAlerts };
};
exports.checkAlerts = checkAlerts;
