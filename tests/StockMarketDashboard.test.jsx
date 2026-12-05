import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import StockMarketDashboard from '../src/StockMarketDashboard.jsx';

const stocks = [
  { symbol: 'AAPL', name: 'Apple Inc.', price: 189.42, changePercent: 1.25 },
  { symbol: 'MSFT', name: 'Microsoft Corporation', price: 420.15, changePercent: -0.8 },
  { symbol: 'NVDA', name: 'NVIDIA Corporation', price: 875.28, changePercent: 0 }
];

describe('StockMarketDashboard', () => {
  it('TC-01: displays the dashboard heading', () => {
    render(<StockMarketDashboard stocks={stocks} />);
    expect(screen.getByRole('heading', { name: 'Stock Market Dashboard' })).toBeInTheDocument();
  });

  it('TC-02: renders accessible market table column headings', () => {
    render(<StockMarketDashboard stocks={stocks} />);
    const table = screen.getByRole('table', { name: 'Market stocks' });
    expect(within(table).getByRole('columnheader', { name: 'Company' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'Symbol' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'Price' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'Daily change' })).toBeInTheDocument();
  });

  it('TC-03: lists each provided company and stock symbol', () => {
    render(<StockMarketDashboard stocks={stocks} />);
    expect(screen.getByText('Apple Inc.')).toBeInTheDocument();
    expect(screen.getByText('AAPL')).toBeInTheDocument();
    expect(screen.getByText('Microsoft Corporation')).toBeInTheDocument();
    expect(screen.getByText('NVDA')).toBeInTheDocument();
  });

  it('TC-04: formats stock prices as US dollars', () => {
    render(<StockMarketDashboard stocks={stocks} />);
    expect(screen.getByText('$189.42')).toBeInTheDocument();
    expect(screen.getByText('$420.15')).toBeInTheDocument();
  });

  it('TC-05: displays a positive daily change with a plus sign and gain label', () => {
    render(<StockMarketDashboard stocks={stocks} />);
    expect(screen.getByLabelText('gain: 1.25%')).toHaveTextContent('+1.25%');
  });

  it('TC-06: displays a negative daily change with a loss label', () => {
    render(<StockMarketDashboard stocks={stocks} />);
    expect(screen.getByLabelText('loss: -0.8%')).toHaveTextContent('-0.8%');
  });

  it('TC-07: filters stocks by ticker symbol', () => {
    render(<StockMarketDashboard stocks={stocks} />);
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search stocks' }), {
      target: { value: 'nvda' }
    });
    expect(screen.getByText('NVIDIA Corporation')).toBeInTheDocument();
    expect(screen.queryByText('Apple Inc.')).not.toBeInTheDocument();
  });

  it('TC-08: filters stocks by company name without case sensitivity', () => {
    render(<StockMarketDashboard stocks={stocks} />);
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search stocks' }), {
      target: { value: 'MICROSOFT' }
    });
    expect(screen.getByText('Microsoft Corporation')).toBeInTheDocument();
    expect(screen.queryByText('Apple Inc.')).not.toBeInTheDocument();
  });

  it('TC-09: restores all stocks when the search is cleared', () => {
    render(<StockMarketDashboard stocks={stocks} />);
    const search = screen.getByRole('searchbox', { name: 'Search stocks' });
    fireEvent.change(search, { target: { value: 'AAPL' } });
    expect(screen.queryByText('Microsoft Corporation')).not.toBeInTheDocument();
    fireEvent.change(search, { target: { value: '' } });
    expect(screen.getByText('Microsoft Corporation')).toBeInTheDocument();
    expect(screen.getByText('NVIDIA Corporation')).toBeInTheDocument();
  });

  it('TC-10: shows an empty-results message and calls the selection callback', () => {
    const onSelectStock = vi.fn();
    render(<StockMarketDashboard stocks={stocks} onSelectStock={onSelectStock} />);

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search stocks' }), {
      target: { value: 'NOT-A-STOCK' }
    });
    expect(screen.getByRole('status')).toHaveTextContent('No stocks found.');

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search stocks' }), {
      target: { value: '' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'View AAPL' }));
    expect(onSelectStock).toHaveBeenCalledOnce();
    expect(onSelectStock).toHaveBeenCalledWith(stocks[0]);
  });
});
