"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.searchSymbols = exports.getCandles = exports.getQuote = void 0;
const axios_1 = __importDefault(require("axios"));
const FINNHUB_BASE_URL = 'https://finnhub.io/api/v1';
const API_KEY = process.env.FINNHUB_API_KEY || '';
const getQuote = async (symbol) => {
    if (!API_KEY) {
        // Return mock quote
        const mockPrice = 100 + (Math.random() * 20 - 10);
        return { c: mockPrice, h: mockPrice + 5, l: mockPrice - 5, o: mockPrice, pc: mockPrice - 2 };
    }
    try {
        const response = await axios_1.default.get(`${FINNHUB_BASE_URL}/quote`, {
            params: {
                symbol,
                token: API_KEY
            }
        });
        // Finnhub quote: c = current price, h = high, l = low, o = open, pc = previous close
        return response.data;
    }
    catch (error) {
        console.error(`Error fetching quote for ${symbol}:`, error.message);
        throw new Error('Failed to fetch market data');
    }
};
exports.getQuote = getQuote;
const getCandles = async (symbol, resolution = 'D', from, to) => {
    if (!API_KEY) {
        // Return mock candles
        return { s: 'ok', t: [from], c: [100], o: [100], h: [105], l: [95], v: [1000] };
    }
    try {
        const response = await axios_1.default.get(`${FINNHUB_BASE_URL}/stock/candle`, {
            params: {
                symbol,
                resolution,
                from,
                to,
                token: API_KEY
            }
        });
        return response.data;
    }
    catch (error) {
        console.error(`Error fetching candles for ${symbol}:`, error.message);
        throw new Error('Failed to fetch historical data');
    }
};
exports.getCandles = getCandles;
const searchSymbols = async (query) => {
    if (!API_KEY) {
        // Return mock search result
        return {
            count: 1,
            result: [{ description: `MOCK INC`, displaySymbol: query.toUpperCase(), symbol: query.toUpperCase(), type: 'Common Stock' }]
        };
    }
    try {
        const response = await axios_1.default.get(`${FINNHUB_BASE_URL}/search`, {
            params: {
                q: query,
                token: API_KEY
            }
        });
        return response.data;
    }
    catch (error) {
        console.error(`Error searching symbols for ${query}:`, error.message);
        throw new Error('Failed to search assets');
    }
};
exports.searchSymbols = searchSymbols;
