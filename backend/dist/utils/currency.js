"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.convertBetweenCurrencies = exports.convertCurrencyToUsd = exports.convertUsdToCurrency = exports.getCurrencySymbol = exports.CURRENCIES = void 0;
exports.CURRENCIES = {
    USD: { code: 'USD', symbol: '$', name: 'US Dollar', usdRate: 1.0 },
    EUR: { code: 'EUR', symbol: '€', name: 'Euro', usdRate: 0.92 },
    GBP: { code: 'GBP', symbol: '£', name: 'British Pound', usdRate: 0.79 },
    CAD: { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar', usdRate: 1.36 },
    AUD: { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', usdRate: 1.50 },
    JPY: { code: 'JPY', symbol: '¥', name: 'Japanese Yen', usdRate: 156.0 },
    CNY: { code: 'CNY', symbol: 'CN¥', name: 'Chinese Yuan', usdRate: 7.24 },
    CHF: { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc', usdRate: 0.91 },
    MAD: { code: 'MAD', symbol: 'DH', name: 'Moroccan Dirham', usdRate: 9.92 },
    GNF: { code: 'GNF', symbol: 'FG', name: 'Guinean Franc', usdRate: 8600.0 },
    XOF: { code: 'XOF', symbol: 'CFA', name: 'West African CFA Franc', usdRate: 603.5 }
};
const getCurrencySymbol = (currencyCode) => {
    return exports.CURRENCIES[currencyCode]?.symbol || '$';
};
exports.getCurrencySymbol = getCurrencySymbol;
const convertUsdToCurrency = (amountUsd, targetCurrency) => {
    const rate = exports.CURRENCIES[targetCurrency]?.usdRate ?? 1.0;
    return amountUsd * rate;
};
exports.convertUsdToCurrency = convertUsdToCurrency;
const convertCurrencyToUsd = (amount, sourceCurrency) => {
    const rate = exports.CURRENCIES[sourceCurrency]?.usdRate ?? 1.0;
    return amount / rate;
};
exports.convertCurrencyToUsd = convertCurrencyToUsd;
const convertBetweenCurrencies = (amount, fromCurrency, toCurrency) => {
    const amountUsd = (0, exports.convertCurrencyToUsd)(amount, fromCurrency);
    return (0, exports.convertUsdToCurrency)(amountUsd, toCurrency);
};
exports.convertBetweenCurrencies = convertBetweenCurrencies;
