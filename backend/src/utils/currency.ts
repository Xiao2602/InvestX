export interface CurrencyConfig {
  code: string;
  symbol: string;
  name: string;
  usdRate: number; // 1 USD = X Currency units
}

export const CURRENCIES: Record<string, CurrencyConfig> = {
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

export const getCurrencySymbol = (currencyCode: string): string => {
  return CURRENCIES[currencyCode]?.symbol || '$';
};

export const convertUsdToCurrency = (amountUsd: number, targetCurrency: string): number => {
  const rate = CURRENCIES[targetCurrency]?.usdRate ?? 1.0;
  return amountUsd * rate;
};

export const convertCurrencyToUsd = (amount: number, sourceCurrency: string): number => {
  const rate = CURRENCIES[sourceCurrency]?.usdRate ?? 1.0;
  return amount / rate;
};

export const convertBetweenCurrencies = (amount: number, fromCurrency: string, toCurrency: string): number => {
  const amountUsd = convertCurrencyToUsd(amount, fromCurrency);
  return convertUsdToCurrency(amountUsd, toCurrency);
};
