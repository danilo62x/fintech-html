/* ===== Query helpers — mirrors React data/query.ts =====
   Transaction filtering / sorting / pagination, dashboard totals, portfolio
   value/allocation and market movers. Exposes global.Query. */
(function (global) {
  const EMPTY_TX_FILTERS = { query: '', period: 'all', category: '', accountId: '', method: '', status: '', direction: '' };

  function withinPeriod(iso, period) {
    if (period === 'all') return true;
    const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;
    const cutoff = Date.now() - days * 86400000;
    return new Date(iso).getTime() >= cutoff;
  }

  function filterTransactions(list, f) {
    const q = (f.query || '').trim().toLowerCase();
    return list.filter((t) => {
      if (q && !(t.description.toLowerCase().includes(q) || t.counterparty.toLowerCase().includes(q))) return false;
      if (!withinPeriod(t.date, f.period)) return false;
      if (f.category && t.category !== f.category) return false;
      if (f.accountId && t.accountId !== f.accountId) return false;
      if (f.method && t.method !== f.method) return false;
      if (f.status && t.status !== f.status) return false;
      if (f.direction === 'in' && t.amount <= 0) return false;
      if (f.direction === 'out' && t.amount >= 0) return false;
      return true;
    });
  }

  function sortByDateDesc(list) {
    return [...list].sort((a, b) => +new Date(b.date) - +new Date(a.date));
  }

  function paginate(list, page, pageSize) {
    const start = (page - 1) * pageSize;
    return list.slice(start, start + pageSize);
  }

  function pageCount(total, pageSize) {
    return Math.max(1, Math.ceil(total / pageSize));
  }

  function isSameMonth(iso) {
    const d = new Date(iso);
    const now = new Date();
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  }

  function portfolioValue(holdings) {
    return holdings.reduce((sum, h) => sum + h.quantity * h.price, 0);
  }

  function portfolioCost(holdings) {
    return holdings.reduce((sum, h) => sum + h.quantity * h.avgPrice, 0);
  }

  function portfolioStats(holdings) {
    const value = portfolioValue(holdings);
    const cost = portfolioCost(holdings);
    const pnl = value - cost;
    return { value, cost, pnl, pnlPercent: cost === 0 ? 0 : (pnl / cost) * 100 };
  }

  function portfolioAllocation(holdings) {
    const total = portfolioValue(holdings);
    return holdings
      .map((h) => {
        const value = h.quantity * h.price;
        return { id: h.id, label: h.symbol, value, percent: total === 0 ? 0 : (value / total) * 100 };
      })
      .sort((a, b) => b.value - a.value);
  }

  function holdingValue(h) {
    return h.quantity * h.price;
  }

  function holdingPnlPercent(h) {
    if (h.avgPrice === 0) return 0;
    return ((h.price - h.avgPrice) / h.avgPrice) * 100;
  }

  function totalBalance(accounts, holdings) {
    const crypto = portfolioValue(holdings);
    return accounts.reduce((sum, a) => {
      if (a.type === 'crypto') return sum + crypto;
      if (a.currency === 'USD') return sum + a.balance * 5.42; // mock FX
      return sum + a.balance;
    }, 0);
  }

  function monthFlow(transactions) {
    let income = 0;
    let expense = 0;
    for (const t of transactions) {
      if (t.status !== 'completed') continue;
      if (!isSameMonth(t.date)) continue;
      if (t.amount > 0) income += t.amount;
      else expense += Math.abs(t.amount);
    }
    return { income, expense, net: income - expense };
  }

  function spendingByCategory(transactions) {
    const map = new Map();
    for (const t of transactions) {
      if (t.status !== 'completed') continue;
      if (t.amount >= 0) continue;
      if (!isSameMonth(t.date)) continue;
      if (t.category === 'transfer' || t.category === 'investment') continue;
      map.set(t.category, (map.get(t.category) || 0) + Math.abs(t.amount));
    }
    return [...map.entries()].map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount);
  }

  function topGainers(market, n) {
    n = n || 3;
    return [...market].sort((a, b) => b.change24h - a.change24h).slice(0, n);
  }

  function topLosers(market, n) {
    n = n || 3;
    return [...market].sort((a, b) => a.change24h - b.change24h).slice(0, n);
  }

  global.Query = {
    EMPTY_TX_FILTERS,
    filterTransactions,
    sortByDateDesc,
    paginate,
    pageCount,
    totalBalance,
    monthFlow,
    spendingByCategory,
    portfolioValue,
    portfolioCost,
    portfolioStats,
    portfolioAllocation,
    holdingValue,
    holdingPnlPercent,
    topGainers,
    topLosers,
  };
})(window);
