"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const env_1 = require("./config/env");
const cron_1 = require("./config/cron");
const websocket_service_1 = require("./services/websocket.service");
const PORT = env_1.env.PORT || 5000;
const server = app_1.default.listen(PORT, () => {
    console.log(`[server]: InvestX Backend is running at http://localhost:${PORT}`);
    console.log(`[server]: Environment: ${env_1.env.NODE_ENV}`);
    // Initialize cron jobs
    (0, cron_1.initCronJobs)();
});
// Initialize WebSocket proxy server for Finnhub
(0, websocket_service_1.initWebSocketServer)(server);
