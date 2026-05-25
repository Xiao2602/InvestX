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
exports.getHistory = exports.search = exports.getQuote = void 0;
const marketService = __importStar(require("../services/market.service"));
const getQuote = async (req, res) => {
    try {
        const { symbol } = req.query;
        if (!symbol)
            return res.status(400).json({ error: 'Symbol is required' });
        const quote = await marketService.getQuote(symbol);
        res.json(quote);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
};
exports.getQuote = getQuote;
const search = async (req, res) => {
    try {
        const { query } = req.query;
        if (!query)
            return res.status(400).json({ error: 'Query is required' });
        const results = await marketService.searchSymbols(query);
        res.json(results);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
};
exports.search = search;
const getHistory = async (req, res) => {
    try {
        const { symbol, resolution, from, to } = req.query;
        if (!symbol || !from || !to) {
            return res.status(400).json({ error: 'Symbol, from, and to timestamps are required' });
        }
        const candles = await marketService.getCandles(symbol, resolution || 'D', Number(from), Number(to));
        res.json(candles);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
};
exports.getHistory = getHistory;
