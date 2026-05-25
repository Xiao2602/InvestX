import axios from 'axios';

const FINNHUB_BASE_URL = 'https://finnhub.io/api/v1';
const API_KEY = process.env.FINNHUB_API_KEY || '';

export const getQuote = async (symbol: string) => {
  if (!API_KEY) {
    // Return mock quote
    const mockPrice = 100 + (Math.random() * 20 - 10);
    return { c: mockPrice, h: mockPrice + 5, l: mockPrice - 5, o: mockPrice, pc: mockPrice - 2 };
  }

  try {
    const response = await axios.get(`${FINNHUB_BASE_URL}/quote`, {
      params: {
        symbol,
        token: API_KEY
      }
    });

    // Finnhub quote: c = current price, h = high, l = low, o = open, pc = previous close
    return response.data;
  } catch (error: any) {
    console.error(`Error fetching quote for ${symbol}:`, error.message);
    throw new Error('Failed to fetch market data');
  }
};

export const getCandles = async (symbol: string, resolution: string = 'D', from: number, to: number) => {
  if (!API_KEY) {
    // Return mock candles
    return { s: 'ok', t: [from], c: [100], o: [100], h: [105], l: [95], v: [1000] };
  }

  try {
    const response = await axios.get(`${FINNHUB_BASE_URL}/stock/candle`, {
      params: {
        symbol,
        resolution,
        from,
        to,
        token: API_KEY
      }
    });

    return response.data;
  } catch (error: any) {
    console.error(`Error fetching candles for ${symbol}:`, error.message);
    throw new Error('Failed to fetch historical data');
  }
};

export const searchSymbols = async (query: string) => {
  if (!API_KEY) {
    // Return mock search result
    return {
      count: 1,
      result: [{ description: `MOCK INC`, displaySymbol: query.toUpperCase(), symbol: query.toUpperCase(), type: 'Common Stock' }]
    };
  }

  try {
    const response = await axios.get(`${FINNHUB_BASE_URL}/search`, {
      params: {
        q: query,
        token: API_KEY
      }
    });

    return response.data;
  } catch (error: any) {
    console.error(`Error searching symbols for ${query}:`, error.message);
    throw new Error('Failed to search assets');
  }
};
