"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const path_1 = __importDefault(require("path"));
const env_1 = require("./config/env");
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const market_routes_1 = __importDefault(require("./routes/market.routes"));
const trading_routes_1 = __importDefault(require("./routes/trading.routes"));
const portfolio_routes_1 = __importDefault(require("./routes/portfolio.routes"));
const user_routes_1 = __importDefault(require("./routes/user.routes"));
const alert_routes_1 = __importDefault(require("./routes/alert.routes"));
const news_routes_1 = __importDefault(require("./routes/news.routes"));
const errors_1 = require("./utils/errors");
const app = (0, express_1.default)();
// Middleware
app.use((0, cors_1.default)({
    origin: env_1.env.NODE_ENV === 'production'
        ? ['https://investx.vercel.app'] // Restrict in production
        : '*',
    credentials: true,
}));
app.use('/uploads', express_1.default.static(path_1.default.join(__dirname, '../public/uploads')));
app.use(express_1.default.json({ limit: '10mb' }));
// Routes
app.use('/api/auth', auth_routes_1.default);
app.use('/api/market', market_routes_1.default);
app.use('/api/trading', trading_routes_1.default);
app.use('/api/portfolio', portfolio_routes_1.default);
app.use('/api/user', user_routes_1.default);
app.use('/api/alerts', alert_routes_1.default);
app.use('/api/news', news_routes_1.default);
// Health check
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        message: 'InvestX Backend is running',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
    });
});
// 404 handler
app.use((req, res) => {
    res.status(404).json({
        error: `Route ${req.method} ${req.path} not found`,
        code: 'NOT_FOUND',
    });
});
// Global error handling middleware
app.use((err, req, res, next) => {
    // Handle AppError instances
    if (err instanceof errors_1.AppError) {
        return res.status(err.statusCode).json({
            error: err.message,
            code: err.code,
            ...(err instanceof errors_1.ValidationError && { details: err.details }),
        });
    }
    // Handle unexpected errors
    console.error('[ERROR]', err.stack);
    res.status(500).json({
        error: 'Internal Server Error',
        code: 'INTERNAL_ERROR',
        message: env_1.env.NODE_ENV === 'development' ? err.message : 'Something went wrong',
    });
});
exports.default = app;
