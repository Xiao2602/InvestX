'use client';
import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import apiClient from '@/lib/api.client';

interface TradeTerminalProps {
  currentSymbol: string;
  currentPrice: number | null;
  onTradeSuccess?: () => void;
}

export function TradeTerminal({ currentSymbol, currentPrice, onTradeSuccess }: TradeTerminalProps) {
  const [side, setSide] = useState<'BUY' | 'SELL'>('BUY');
  const [orderType, setOrderType] = useState<'MARKET' | 'LIMIT'>('MARKET');
  const [quantity, setQuantity] = useState<string>('1');
  const [limitPrice, setLimitPrice] = useState<string>('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const estimatedValue = currentPrice ? (parseFloat(quantity || '0') * currentPrice).toFixed(2) : '--';
  const limitValue = limitPrice ? (parseFloat(quantity || '0') * parseFloat(limitPrice)).toFixed(2) : '--';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      if (orderType === 'MARKET') {
        // Direct execution endpoint from our Phase 1 codebase it is /api/trading/buy or /api/trading/sell
        const path = side === 'BUY' ? '/trading/buy' : '/trading/sell';
        await apiClient.post(path, {
          ticker: currentSymbol,
          quantity: parseFloat(quantity)
        });
        setSuccess(`Market ${side} order executed successfully!`);
      } else {
        // Limit order endpoint /api/trading/orders
        await apiClient.post('/trading/orders', {
          ticker: currentSymbol,
          side,
          quantity: parseFloat(quantity),
          limitPrice: parseFloat(limitPrice)
        });
        setSuccess(`Limit ${side} order placed at $${limitPrice}.`);
      }
      if (onTradeSuccess) onTradeSuccess();
    } catch (err: any) {
      setError(err.response?.data?.error || `Failed to place ${side} order.`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card glass style={{ padding: '1.5rem' }}>
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <Button 
          style={{ flex: 1, backgroundColor: side === 'BUY' ? 'var(--accent-success)' : 'transparent', color: side === 'BUY' ? '#000' : 'var(--text-primary)' }}
          onClick={() => setSide('BUY')}
        >
          Buy
        </Button>
        <Button 
          style={{ flex: 1, backgroundColor: side === 'SELL' ? 'var(--accent-danger)' : 'transparent', color: side === 'SELL' ? '#000' : 'var(--text-primary)' }}
          onClick={() => setSide('SELL')}
        >
          Sell
        </Button>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '1rem' }}>
        <button 
          style={{ background: 'none', border: 'none', color: orderType === 'MARKET' ? 'var(--accent-primary)' : 'var(--text-secondary)', fontWeight: orderType === 'MARKET' ? 600 : 400, cursor: 'pointer' }}
          onClick={() => setOrderType('MARKET')}
        >
          Market
        </button>
        <button 
          style={{ background: 'none', border: 'none', color: orderType === 'LIMIT' ? 'var(--accent-primary)' : 'var(--text-secondary)', fontWeight: orderType === 'LIMIT' ? 600 : 400, cursor: 'pointer' }}
          onClick={() => setOrderType('LIMIT')}
        >
          Limit
        </button>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {error && <div style={{ color: 'var(--accent-danger)', fontSize: '0.875rem' }}>{error}</div>}
        {success && <div style={{ color: 'var(--accent-success)', fontSize: '0.875rem' }}>{success}</div>}

        <Input 
          label={orderType === 'MARKET' ? "Price (Market)" : "Limit Price ($)"} 
          disabled={orderType === 'MARKET'} 
          value={orderType === 'MARKET' ? (currentPrice ? currentPrice.toFixed(2) : 'Loading...') : limitPrice}
          onChange={(e) => setLimitPrice(e.target.value)}
          type="number"
          step="0.01"
          required={orderType === 'LIMIT'}
        />

        <Input 
          label="Quantity (Shares)" 
          type="number" 
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          min="0.01" 
          step="any"
          required 
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', color: 'var(--text-secondary)' }}>
          <span>Estimated Total:</span>
          <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
            ${orderType === 'MARKET' ? estimatedValue : limitValue}
          </span>
        </div>

        <Button 
          type="submit" 
          isLoading={isLoading} 
          disabled={!currentPrice}
          style={{ 
            backgroundColor: side === 'BUY' ? 'var(--accent-success)' : 'var(--accent-danger)',
            color: '#000',
            marginTop: '0.5rem'
          }}
        >
          {side} {currentSymbol}
        </Button>
      </form>
    </Card>
  );
}
