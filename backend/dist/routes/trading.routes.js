"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const trading_controller_1 = require("../controllers/trading.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const validate_middleware_1 = require("../middleware/validate.middleware");
const trading_validators_1 = require("../validators/trading.validators");
const router = (0, express_1.Router)();
// All trading routes are protected
router.use(auth_middleware_1.authMiddleware);
// Market orders
router.post('/buy', (0, validate_middleware_1.validate)(trading_validators_1.tradeSchema), trading_controller_1.buy);
router.post('/sell', (0, validate_middleware_1.validate)(trading_validators_1.tradeSchema), trading_controller_1.sell);
// Limit orders
router.post('/orders', (0, validate_middleware_1.validate)(trading_validators_1.limitOrderSchema), trading_controller_1.createLimitOrder);
router.get('/orders', trading_controller_1.getOrders);
router.delete('/orders/:orderId', trading_controller_1.cancelOrder);
// Order book
router.get('/orderbook/:ticker', trading_controller_1.getOrderBook);
exports.default = router;
