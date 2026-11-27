/* ===== Mock domain data — mirrors React data/mock.ts =====
   Accounts (incl. crypto wallet), cards, beneficiaries, ~40 transactions,
   holdings, crypto market (with sparkline series), net-worth time series and
   category metadata. Exposes global.Data. */
(function (global) {
  const ACCOUNTS = [
    { id: 'acc-checking', type: 'checking', name: 'Conta Corrente', number: '0001 / 12345-6', balance: 18432.75, currency: 'BRL', color: '#465fff' },
    { id: 'acc-savings', type: 'savings', name: 'Poupança', number: '0001 / 98765-4', balance: 42150.0, currency: 'BRL', color: '#12b76a' },
    { id: 'acc-usd', type: 'checking', name: 'Conta Global (USD)', number: '0002 / 55512-0', balance: 3120.4, currency: 'USD', color: '#0ba5ec' },
    { id: 'acc-crypto', type: 'crypto', name: 'Carteira Cripto', number: '0x7a3f…9C21', balance: 0, currency: 'BRL', color: '#f79009' },
  ];

  const CARDS = [
    { id: 'card-1', kind: 'physical', brand: 'visa', holder: 'CLIENTE BANCO', last4: '4821', expiry: '08/29', limit: 12000, invoice: 3284.51, status: 'active', gradient: 'from-brand-600 via-brand-500 to-brand-400', accountId: 'acc-checking' },
    { id: 'card-2', kind: 'virtual', brand: 'mastercard', holder: 'CLIENTE BANCO', last4: '0096', expiry: '03/28', limit: 5000, invoice: 742.0, status: 'active', gradient: 'from-gray-900 via-gray-800 to-gray-700', accountId: 'acc-checking' },
    { id: 'card-3', kind: 'physical', brand: 'elo', holder: 'CLIENTE BANCO', last4: '7510', expiry: '11/27', limit: 8000, invoice: 0, status: 'locked', gradient: 'from-emerald-600 via-teal-600 to-cyan-600', accountId: 'acc-savings' },
  ];

  const BENEFICIARIES = [
    { id: 'ben-1', name: 'Mariana Lopes', kind: 'pix', bank: 'Banco Digital', key: 'mariana@email.com' },
    { id: 'ben-2', name: 'João Carvalho', kind: 'pix', bank: 'Nubank', key: '+55 11 99876-5432' },
    { id: 'ben-3', name: 'Aluguel Imóvel', kind: 'bank', bank: 'Itaú', key: 'Ag 1234 / CC 56789-0' },
    { id: 'ben-4', name: 'Beatriz Santos', kind: 'pix', bank: 'Inter', key: '123.456.789-09' },
    { id: 'ben-5', name: 'Tech Solutions LTDA', kind: 'bank', bank: 'Bradesco', key: 'Ag 0456 / CC 11223-3' },
    { id: 'ben-6', name: 'Rafael Almeida', kind: 'pix', bank: 'Banco Digital', key: 'rafael.almeida@email.com' },
    { id: 'ben-7', name: 'Carteira BTC fria', kind: 'crypto', bank: 'Carteira', key: 'bc1q…f8a2', asset: 'BTC' },
    { id: 'ben-8', name: 'Carteira ETH (MetaMask)', kind: 'crypto', bank: 'Carteira', key: '0x4e…7b91', asset: 'ETH' },
  ];

  function daysAgo(n, hour, min) {
    hour = hour == null ? 10 : hour;
    min = min || 0;
    const d = new Date();
    d.setDate(d.getDate() - n);
    d.setHours(hour, min, 0, 0);
    return d.toISOString();
  }

  let txSeq = 0;
  const tx = (o) => Object.assign({ id: `tx-${++txSeq}` }, o);

  const TRANSACTIONS = [
    tx({ description: 'Salário — Tech Solutions', category: 'income', amount: 9800, currency: 'BRL', date: daysAgo(1, 8), status: 'completed', method: 'ted', accountId: 'acc-checking', counterparty: 'Tech Solutions LTDA' }),
    tx({ description: 'Mercado Pão de Açúcar', category: 'food', amount: -287.45, currency: 'BRL', date: daysAgo(1, 19, 12), status: 'completed', method: 'card', accountId: 'acc-checking', counterparty: 'Pão de Açúcar' }),
    tx({ description: 'Pix para Mariana Lopes', category: 'transfer', amount: -150, currency: 'BRL', date: daysAgo(1, 21), status: 'completed', method: 'pix', accountId: 'acc-checking', counterparty: 'Mariana Lopes' }),
    tx({ description: 'Uber', category: 'transport', amount: -32.9, currency: 'BRL', date: daysAgo(2, 9, 5), status: 'completed', method: 'card', accountId: 'acc-checking', counterparty: 'Uber do Brasil' }),
    tx({ description: 'Compra Bitcoin', category: 'crypto', amount: -2000, currency: 'BRL', date: daysAgo(2, 14), status: 'completed', method: 'crypto', accountId: 'acc-crypto', counterparty: 'Corretora Cripto' }),
    tx({ description: 'Starbucks', category: 'food', amount: -24.5, currency: 'BRL', date: daysAgo(2, 16, 40), status: 'completed', method: 'card', accountId: 'acc-checking', counterparty: 'Starbucks' }),
    tx({ description: 'Netflix', category: 'leisure', amount: -55.9, currency: 'BRL', date: daysAgo(3, 3), status: 'completed', method: 'card', accountId: 'acc-checking', counterparty: 'Netflix' }),
    tx({ description: 'Pix recebido — João Carvalho', category: 'income', amount: 480, currency: 'BRL', date: daysAgo(3, 11, 30), status: 'completed', method: 'pix', accountId: 'acc-checking', counterparty: 'João Carvalho' }),
    tx({ description: 'Boleto — Conta de luz', category: 'bills', amount: -218.34, currency: 'BRL', date: daysAgo(3, 13), status: 'completed', method: 'boleto', accountId: 'acc-checking', counterparty: 'Enel' }),
    tx({ description: 'Farmácia Drogasil', category: 'health', amount: -96.7, currency: 'BRL', date: daysAgo(4, 18, 20), status: 'completed', method: 'card', accountId: 'acc-checking', counterparty: 'Drogasil' }),
    tx({ description: 'Amazon — Eletrônicos', category: 'shopping', amount: -649, currency: 'BRL', date: daysAgo(4, 20), status: 'completed', method: 'card', accountId: 'acc-checking', counterparty: 'Amazon' }),
    tx({ description: 'Transferência p/ Poupança', category: 'transfer', amount: -1500, currency: 'BRL', date: daysAgo(5, 9), status: 'completed', method: 'ted', accountId: 'acc-checking', counterparty: 'Poupança' }),
    tx({ description: 'Rendimento Poupança', category: 'income', amount: 187.42, currency: 'BRL', date: daysAgo(5, 0, 1), status: 'completed', method: 'ted', accountId: 'acc-savings', counterparty: 'Banco Digital' }),
    tx({ description: 'iFood', category: 'food', amount: -78.2, currency: 'BRL', date: daysAgo(5, 20, 15), status: 'completed', method: 'pix', accountId: 'acc-checking', counterparty: 'iFood' }),
    tx({ description: 'Posto Shell', category: 'transport', amount: -210, currency: 'BRL', date: daysAgo(6, 8, 50), status: 'completed', method: 'card', accountId: 'acc-checking', counterparty: 'Shell' }),
    tx({ description: 'Boleto — Internet Vivo', category: 'bills', amount: -129.9, currency: 'BRL', date: daysAgo(6, 12), status: 'completed', method: 'boleto', accountId: 'acc-checking', counterparty: 'Vivo Fibra' }),
    tx({ description: 'Compra Ethereum', category: 'crypto', amount: -1200, currency: 'BRL', date: daysAgo(7, 15), status: 'completed', method: 'crypto', accountId: 'acc-crypto', counterparty: 'Corretora Cripto' }),
    tx({ description: 'Spotify', category: 'leisure', amount: -21.9, currency: 'BRL', date: daysAgo(7, 4), status: 'completed', method: 'card', accountId: 'acc-checking', counterparty: 'Spotify' }),
    tx({ description: 'Pix — Beatriz Santos', category: 'transfer', amount: -320, currency: 'BRL', date: daysAgo(8, 17), status: 'completed', method: 'pix', accountId: 'acc-checking', counterparty: 'Beatriz Santos' }),
    tx({ description: 'Restaurante Outback', category: 'food', amount: -198.6, currency: 'BRL', date: daysAgo(8, 21, 30), status: 'completed', method: 'card', accountId: 'acc-checking', counterparty: 'Outback' }),
    tx({ description: 'Aporte Tesouro Direto', category: 'investment', amount: -1000, currency: 'BRL', date: daysAgo(9, 10), status: 'completed', method: 'ted', accountId: 'acc-checking', counterparty: 'Tesouro Nacional' }),
    tx({ description: 'Academia SmartFit', category: 'health', amount: -109.9, currency: 'BRL', date: daysAgo(10, 7), status: 'completed', method: 'card', accountId: 'acc-checking', counterparty: 'SmartFit' }),
    tx({ description: 'Aluguel Imóvel', category: 'housing', amount: -2400, currency: 'BRL', date: daysAgo(10, 9, 15), status: 'completed', method: 'boleto', accountId: 'acc-checking', counterparty: 'Imobiliária Central' }),
    tx({ description: 'Freelance — projeto web', category: 'income', amount: 3500, currency: 'BRL', date: daysAgo(11, 16), status: 'completed', method: 'pix', accountId: 'acc-checking', counterparty: 'Cliente XPTO' }),
    tx({ description: 'Magazine Luiza', category: 'shopping', amount: -389.9, currency: 'BRL', date: daysAgo(12, 14, 40), status: 'completed', method: 'card', accountId: 'acc-checking', counterparty: 'Magalu' }),
    tx({ description: 'Cinema Cinemark', category: 'leisure', amount: -64, currency: 'BRL', date: daysAgo(13, 20), status: 'completed', method: 'card', accountId: 'acc-checking', counterparty: 'Cinemark' }),
    tx({ description: 'Padaria do Bairro', category: 'food', amount: -38.7, currency: 'BRL', date: daysAgo(14, 8, 10), status: 'completed', method: 'pix', accountId: 'acc-checking', counterparty: 'Padaria do Bairro' }),
    tx({ description: '99 Táxi', category: 'transport', amount: -27.5, currency: 'BRL', date: daysAgo(15, 22), status: 'completed', method: 'card', accountId: 'acc-checking', counterparty: '99' }),
    tx({ description: 'Boleto — Condomínio', category: 'housing', amount: -680, currency: 'BRL', date: daysAgo(16, 9), status: 'completed', method: 'boleto', accountId: 'acc-checking', counterparty: 'Condomínio Vista Verde' }),
    tx({ description: 'Venda Solana', category: 'crypto', amount: 540, currency: 'BRL', date: daysAgo(17, 11), status: 'completed', method: 'crypto', accountId: 'acc-crypto', counterparty: 'Corretora Cripto' }),
    tx({ description: 'Consulta dentista', category: 'health', amount: -250, currency: 'BRL', date: daysAgo(18, 15, 30), status: 'completed', method: 'pix', accountId: 'acc-checking', counterparty: 'Clínica Sorriso' }),
    tx({ description: 'Zara', category: 'shopping', amount: -459.8, currency: 'BRL', date: daysAgo(19, 17), status: 'completed', method: 'card', accountId: 'acc-checking', counterparty: 'Zara' }),
    tx({ description: 'Salário — Tech Solutions', category: 'income', amount: 9800, currency: 'BRL', date: daysAgo(20, 8), status: 'completed', method: 'ted', accountId: 'acc-checking', counterparty: 'Tech Solutions LTDA' }),
    tx({ description: 'Mercado Livre', category: 'shopping', amount: -154.3, currency: 'BRL', date: daysAgo(21, 12), status: 'completed', method: 'card', accountId: 'acc-checking', counterparty: 'Mercado Livre' }),
    tx({ description: 'Uber Eats', category: 'food', amount: -52.4, currency: 'BRL', date: daysAgo(22, 20, 50), status: 'completed', method: 'pix', accountId: 'acc-checking', counterparty: 'Uber Eats' }),
    tx({ description: 'Compra USDT', category: 'crypto', amount: -800, currency: 'BRL', date: daysAgo(23, 13), status: 'completed', method: 'crypto', accountId: 'acc-crypto', counterparty: 'Corretora Cripto' }),
    tx({ description: 'Pix agendado — Rafael Almeida', category: 'transfer', amount: -260, currency: 'BRL', date: daysAgo(0, 9), status: 'pending', method: 'pix', accountId: 'acc-checking', counterparty: 'Rafael Almeida' }),
    tx({ description: 'Boleto — IPTU parcela', category: 'bills', amount: -312.18, currency: 'BRL', date: daysAgo(0, 10, 30), status: 'pending', method: 'boleto', accountId: 'acc-checking', counterparty: 'Prefeitura' }),
    tx({ description: 'TED — Tech Solutions LTDA', category: 'transfer', amount: -5000, currency: 'BRL', date: daysAgo(2, 11), status: 'failed', method: 'ted', accountId: 'acc-checking', counterparty: 'Tech Solutions LTDA' }),
    tx({ description: 'Compra na App Store', category: 'leisure', amount: -19.9, currency: 'BRL', date: daysAgo(4, 23), status: 'failed', method: 'card', accountId: 'acc-checking', counterparty: 'Apple' }),
    tx({ description: 'Cashback compras', category: 'income', amount: 42.18, currency: 'BRL', date: daysAgo(6, 6), status: 'completed', method: 'pix', accountId: 'acc-checking', counterparty: 'Programa Pontos' }),
  ];

  const HOLDINGS = [
    { id: 'h-btc', symbol: 'BTC', name: 'Bitcoin', assetClass: 'crypto', quantity: 0.0412, avgPrice: 312000, price: 358420, change24h: 1.84 },
    { id: 'h-eth', symbol: 'ETH', name: 'Ethereum', assetClass: 'crypto', quantity: 0.85, avgPrice: 16800, price: 18250, change24h: -0.92 },
    { id: 'h-sol', symbol: 'SOL', name: 'Solana', assetClass: 'crypto', quantity: 12, avgPrice: 720, price: 845, change24h: 4.31 },
    { id: 'h-petr', symbol: 'PETR4', name: 'Petrobras PN', assetClass: 'stock', quantity: 120, avgPrice: 36.2, price: 38.94, change24h: 0.74 },
    { id: 'h-vale', symbol: 'VALE3', name: 'Vale ON', assetClass: 'stock', quantity: 80, avgPrice: 64.5, price: 61.2, change24h: -1.35 },
    { id: 'h-fund', symbol: 'IVVB11', name: 'iShares S&P 500 FII', assetClass: 'fund', quantity: 25, avgPrice: 295, price: 332.7, change24h: 0.41 },
  ];

  function spark(base, change, n) {
    n = n || 24;
    const out = [];
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const trend = base * (1 + (change / 100) * t);
      const noise = base * 0.012 * Math.sin(i * 1.7) * (1 - t * 0.4);
      out.push(Math.round((trend + noise) * 100) / 100);
    }
    return out;
  }

  const MARKET = [
    { id: 'm-btc', symbol: 'BTC', name: 'Bitcoin', price: 358420, change24h: 1.84, marketCap: 7.02e12, sparkline: spark(352000, 1.84) },
    { id: 'm-eth', symbol: 'ETH', name: 'Ethereum', price: 18250, change24h: -0.92, marketCap: 2.19e12, sparkline: spark(18420, -0.92) },
    { id: 'm-sol', symbol: 'SOL', name: 'Solana', price: 845, change24h: 4.31, marketCap: 3.98e11, sparkline: spark(810, 4.31) },
    { id: 'm-usdt', symbol: 'USDT', name: 'Tether', price: 5.42, change24h: 0.02, marketCap: 6.1e11, sparkline: spark(5.42, 0.02) },
    { id: 'm-bnb', symbol: 'BNB', name: 'BNB', price: 3120, change24h: 2.15, marketCap: 4.5e11, sparkline: spark(3055, 2.15) },
    { id: 'm-ada', symbol: 'ADA', name: 'Cardano', price: 3.18, change24h: -2.47, marketCap: 1.12e11, sparkline: spark(3.26, -2.47) },
    { id: 'm-xrp', symbol: 'XRP', name: 'XRP', price: 3.05, change24h: 5.62, marketCap: 1.74e11, sparkline: spark(2.89, 5.62) },
    { id: 'm-doge', symbol: 'DOGE', name: 'Dogecoin', price: 0.92, change24h: -3.18, marketCap: 1.33e11, sparkline: spark(0.95, -3.18) },
  ];

  function series(points, start, end, step) {
    const out = [];
    for (let i = 0; i < points; i++) {
      const t = i / (points - 1);
      const value = start + (end - start) * t;
      const wobble = ((start + end) / 2) * 0.018 * Math.sin(i * 1.3);
      const d = new Date();
      if (step === 'day') d.setDate(d.getDate() - (points - 1 - i));
      else d.setMonth(d.getMonth() - (points - 1 - i));
      out.push({ date: d.toISOString().slice(0, 10), value: Math.round(value + wobble) });
    }
    return out;
  }

  const NET_WORTH = {
    week: series(7, 96800, 105200, 'day'),
    month: series(30, 88400, 105200, 'day'),
    year: series(12, 61500, 105200, 'month'),
  };

  // Category icon + tone metadata (mirrors React CategoryIcon).
  const CATEGORY_ICON = {
    income: 'arrow-down-left',
    transfer: 'send',
    food: 'coffee',
    shopping: 'shopping-bag',
    transport: 'car',
    housing: 'home',
    health: 'heart',
    leisure: 'bolt',
    investment: 'trending-up',
    crypto: 'bitcoin',
    bills: 'file-invoice',
  };
  const CATEGORY_TONE = {
    income: 'bg-success-50 text-success-600 dark:bg-success-500/15',
    transfer: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15',
    food: 'bg-warning-50 text-warning-600 dark:bg-warning-500/15',
    shopping: 'bg-blue-light-50 text-blue-light-600 dark:bg-blue-light-500/15',
    transport: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
    housing: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15',
    health: 'bg-error-50 text-error-600 dark:bg-error-500/15',
    leisure: 'bg-warning-50 text-warning-600 dark:bg-warning-500/15',
    investment: 'bg-success-50 text-success-600 dark:bg-success-500/15',
    crypto: 'bg-warning-50 text-warning-600 dark:bg-warning-500/15',
    bills: 'bg-blue-light-50 text-blue-light-600 dark:bg-blue-light-500/15',
  };
  const ACCOUNT_ICON = { checking: 'bank', savings: 'coins', crypto: 'bitcoin' };
  const BRAND_LABEL = { visa: 'VISA', mastercard: 'Mastercard', elo: 'Elo' };

  const CATEGORIES = ['income', 'transfer', 'food', 'shopping', 'transport', 'housing', 'health', 'leisure', 'investment', 'crypto', 'bills'];
  const METHODS = ['pix', 'ted', 'boleto', 'card', 'crypto'];
  const STATUSES = ['completed', 'pending', 'failed'];

  const CAT_COLORS = ['#465fff', '#12b76a', '#f79009', '#0ba5ec', '#f04438', '#7592ff', '#6ce9a6', '#fdb022'];

  global.Data = {
    ACCOUNTS,
    CARDS,
    BENEFICIARIES,
    TRANSACTIONS,
    HOLDINGS,
    MARKET,
    NET_WORTH,
    CATEGORY_ICON,
    CATEGORY_TONE,
    ACCOUNT_ICON,
    BRAND_LABEL,
    CATEGORIES,
    METHODS,
    STATUSES,
    CAT_COLORS,
    // expose format helpers under Data too for convenience (some pages use Data.formatX)
    formatCurrency: (v, lang, c) => global.Format.formatCurrency(v, lang, c),
    formatDate: (v, lang) => global.Format.formatDate(v, lang),
  };
})(window);
