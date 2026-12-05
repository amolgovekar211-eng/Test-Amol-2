import { useMemo, useState } from 'react';

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD'
});

/**
 * A small, accessible stock dashboard component used by the app and its tests.
 * Each stock has: symbol, name, price, and changePercent.
 */
export default function StockMarketDashboard({ stocks = [], onSelectStock = () => {} }) {
  const [query, setQuery] = useState('');
  const visibleStocks = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return stocks;

    return stocks.filter((stock) =>
      `${stock.symbol} ${stock.name}`.toLowerCase().includes(normalizedQuery)
    );
  }, [query, stocks]);

  return (
    <main>
      <h1>Stock Market Dashboard</h1>
      <label htmlFor="stock-search">Search stocks</label>
      <input
        id="stock-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search by symbol or company"
      />

      <table>
        <caption>Market stocks</caption>
        <thead>
          <tr>
            <th scope="col">Company</th>
            <th scope="col">Symbol</th>
            <th scope="col">Price</th>
            <th scope="col">Daily change</th>
            <th scope="col">Details</th>
          </tr>
        </thead>
        <tbody>
          {visibleStocks.map((stock) => {
            const direction = stock.changePercent > 0 ? 'gain' : stock.changePercent < 0 ? 'loss' : 'unchanged';
            return (
              <tr key={stock.symbol}>
                <td>{stock.name}</td>
                <td>{stock.symbol}</td>
                <td>{currency.format(stock.price)}</td>
                <td aria-label={`${direction}: ${stock.changePercent}%`}>
                  {stock.changePercent > 0 ? '+' : ''}{stock.changePercent}%
                </td>
                <td>
                  <button type="button" onClick={() => onSelectStock(stock)}>
                    View {stock.symbol}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {visibleStocks.length === 0 && <p role="status">No stocks found.</p>}
    </main>
  );
}
