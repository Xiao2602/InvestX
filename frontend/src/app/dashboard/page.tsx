'use client';
import styles from './dashboard.module.css';
import { useMarket } from '@/context/MarketContext';
import { TradeTerminal } from '@/components/trading/TradeTerminal';
import { AdvancedRealTimeChart } from 'react-ts-tradingview-widgets';
import { Card } from '@/components/ui/Card';

export default function DashboardHome() {
  const { activeSymbol, price } = useMarket();

  return (
    <div className={styles.onePager}>
      {/* LEFT COLUMN: Ultra Wide Chart */}
      <div style={{ position: 'relative', height: '100%', borderRight: '1px solid var(--border-light)' }}>
        <AdvancedRealTimeChart
          theme="dark"
          autosize
          symbol={activeSymbol}
          timezone="Etc/UTC"
          style="1"
          locale="fr"
          enable_publishing={false}
          allow_symbol_change={true}
          details={false}
          container_id="tradingview_chart_investx"
        />
      </div>

      {/* RIGHT COLUMN: Terminal Engine */}
      <div style={{ padding: '1.5rem', background: 'var(--bg-surface)', overflowY: 'auto' }}>
        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', color: 'var(--text-primary)' }}>Trading Terminal</h3>
        <TradeTerminal
          currentSymbol={activeSymbol}
          currentPrice={price}
        />

        <Card style={{ marginTop: '1.5rem', padding: '1rem' }}>
          <h4 style={{ marginBottom: '0.75rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Open Positions</h4>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>No positions open for {activeSymbol}</p>
        </Card>
      </div>

    </div>
  );
}
