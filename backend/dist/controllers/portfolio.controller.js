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
exports.getLeaderboard = exports.getSnapshots = exports.getHistory = exports.getDashboard = void 0;
const portfolioService = __importStar(require("../services/portfolio.service"));
const getDashboard = async (req, res) => {
    try {
        const userId = req.user.id;
        const portfolio = await portfolioService.getUserPortfolio(userId);
        res.json(portfolio);
    }
    catch (error) {
        res.status(500).json({ error: error.message, code: 'INTERNAL_ERROR' });
    }
};
exports.getDashboard = getDashboard;
const getHistory = async (req, res) => {
    try {
        const userId = req.user.id;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const history = await portfolioService.getTransactionHistory(userId, page, limit);
        res.json(history);
    }
    catch (error) {
        res.status(500).json({ error: error.message, code: 'INTERNAL_ERROR' });
    }
};
exports.getHistory = getHistory;
const getSnapshots = async (req, res) => {
    try {
        const userId = req.user.id;
        const days = parseInt(req.query.days) || 30;
        const snapshots = await portfolioService.getPortfolioSnapshots(userId, days);
        res.json(snapshots);
    }
    catch (error) {
        res.status(500).json({ error: error.message, code: 'INTERNAL_ERROR' });
    }
};
exports.getSnapshots = getSnapshots;
const getLeaderboard = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 20;
        const leaderboard = await portfolioService.getLeaderboard(limit);
        res.json(leaderboard);
    }
    catch (error) {
        res.status(500).json({ error: error.message, code: 'INTERNAL_ERROR' });
    }
};
exports.getLeaderboard = getLeaderboard;
