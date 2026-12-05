import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import StockMarketDashboard from './StockMarketDashboard.jsx';

const stocks = [
  { symbol: 'AAPL', name: 'Apple Inc.', price: 189.42, changePercent: 1.25 },
  { symbol: 'MSFT', name: 'Microsoft Corporation', price: 420.15, changePercent: -0.8 },
  { symbol: 'NVDA', name: 'NVIDIA Corporation', price: 875.28, changePercent: 0 }
];

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <StockMarketDashboard
      stocks={stocks}
      onSelectStock={(stock) => window.alert(`${stock.name} (${stock.symbol})`)}
    />
  </StrictMode>
);
