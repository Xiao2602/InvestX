"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.getOrderBook = exports.getOrders = exports.cancelOrder = exports.createLimitOrder = exports.sell = exports.buy = void 0;
const tradingService = __importStar(require("../services/trading.service"));
const orderService = __importStar(require("../services/order.service"));
const errors_1 = require("../utils/errors");
const buy = async (req, res) => {
    try {
        const { ticker, quantity } = req.body;
        const userId = req.user.id;
        const result = await tradingService.buyStock(userId, ticker, quantity);
        res.status(200).json(result);
    }
    catch (error) {
        if (error instanceof errors_1.AppError) {
            return res.status(error.statusCode).json({ error: error.message, code: error.code });
        }
        res.status(500).json({ error: error.message, code: 'INTERNAL_ERROR' });
    }
};
exports.buy = buy;
const sell = async (req, res) => {
    try {
        const { ticker, quantity } = req.body;
        const userId = req.user.id;
        const result = await tradingService.sellStock(userId, ticker, quantity);
        res.status(200).json(result);
    }
    catch (error) {
        if (error instanceof errors_1.AppError) {
            return res.status(error.statusCode).json({ error: error.message, code: error.code });
        }
        res.status(500).json({ error: error.message, code: 'INTERNAL_ERROR' });
    }
};
exports.sell = sell;
const createLimitOrder = async (req, res) => {
    try {
        const { ticker, side, quantity, limitPrice } = req.body;
        const userId = req.user.id;
        const order = await orderService.createLimitOrder(userId, ticker, side, quantity, limitPrice);
        res.status(201).json({ message: 'Limit order created', order });
    }
    catch (error) {
        if (error instanceof errors_1.AppError) {
            return res.status(error.statusCode).json({ error: error.message, code: error.code });
        }
        res.status(500).json({ error: error.message, code: 'INTERNAL_ERROR' });
    }
};
exports.createLimitOrder = createLimitOrder;
const cancelOrder = async (req, res) => {
    try {
        const { orderId } = req.params;
        const userId = req.user.id;
        const order = await orderService.cancelOrder(userId, orderId);
        res.status(200).json({ message: 'Order cancelled', order });
    }
    catch (error) {
        if (error instanceof errors_1.AppError) {
            return res.status(error.statusCode).json({ error: error.message, code: error.code });
        }
        res.status(500).json({ error: error.message, code: 'INTERNAL_ERROR' });
    }
};
exports.cancelOrder = cancelOrder;
const getOrders = async (req, res) => {
    try {
        const userId = req.user.id;
        const { status } = req.query;
        const orders = await orderService.getUserOrders(userId, status);
        res.status(200).json(orders);
    }
    catch (error) {
        res.status(500).json({ error: error.message, code: 'INTERNAL_ERROR' });
    }
};
exports.getOrders = getOrders;
const getOrderBook = async (req, res) => {
    try {
        const { ticker } = req.params;
        const book = await orderService.getOrderBook(ticker);
        res.status(200).json(book);
    }
    catch (error) {
        res.status(500).json({ error: error.message, code: 'INTERNAL_ERROR' });
    }
};
exports.getOrderBook = getOrderBook;
