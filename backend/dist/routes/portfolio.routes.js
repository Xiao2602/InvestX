"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const portfolio_controller_1 = require("../controllers/portfolio.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
// All portfolio routes are protected
router.use(auth_middleware_1.authMiddleware);
router.get('/dashboard', portfolio_controller_1.getDashboard);
router.get('/history', portfolio_controller_1.getHistory);
router.get('/snapshots', portfolio_controller_1.getSnapshots);
router.get('/leaderboard', portfolio_controller_1.getLeaderboard);
exports.default = router;
