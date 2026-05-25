"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initCronJobs = void 0;
const node_cron_1 = __importDefault(require("node-cron"));
const order_service_1 = require("../services/order.service");
const alert_service_1 = require("../services/alert.service");
const portfolio_service_1 = require("../services/portfolio.service");
/**
 * Initialize all cron jobs.
 */
const initCronJobs = () => {
    // Check pending limit orders every minute (during market hours)
    node_cron_1.default.schedule('* * * * *', async () => {
        try {
            const result = await (0, order_service_1.executePendingOrders)();
            if (result.executed > 0) {
                console.log(`[CRON] Orders: ${result.executed}/${result.checked} executed`);
            }
        }
        catch (error) {
            console.error('[CRON] Error checking pending orders:', error);
        }
    });
    // Check price alerts every 2 minutes
    node_cron_1.default.schedule('*/2 * * * *', async () => {
        try {
            const result = await (0, alert_service_1.checkAlerts)();
            if (result.triggered > 0) {
                console.log(`[CRON] Alerts: ${result.triggered}/${result.checked} triggered`);
            }
        }
        catch (error) {
            console.error('[CRON] Error checking alerts:', error);
        }
    });
    // Take portfolio snapshots daily at midnight UTC
    node_cron_1.default.schedule('0 0 * * *', async () => {
        try {
            const result = await (0, portfolio_service_1.takeAllSnapshots)();
            console.log(`[CRON] Snapshots: ${result.success}/${result.total} taken`);
        }
        catch (error) {
            console.error('[CRON] Error taking snapshots:', error);
        }
    });
    console.log('[CRON] Scheduled jobs initialized');
};
exports.initCronJobs = initCronJobs;
