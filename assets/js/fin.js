/* ===== Banking + investing store — mirrors React stores/bank.ts + invest.ts =====
   Persist keys: "fin-bank" (accounts/cards/transactions/beneficiaries + transfer
   draft) and "fin-invest" (holdings). Exposes global.Bank and global.Invest. */
(function (global) {
  const BANK_KEY = 'fin-bank';
  const INVEST_KEY = 'fin-invest';

  const METHOD_BY_TYPE = { pix: 'pix', ted: 'ted', boleto: 'boleto', crypto: 'crypto' };

  function emptyDraft(fromAccountId) {
    return { step: 0, type: null, beneficiaryId: null, manualKey: '', fromAccountId, amount: 0, description: '', asset: null };
  }

  let seq = 0;
  const nextId = (p) => `${p}-${Date.now()}-${++seq}`;

  // ------------------------------------------------------------------ Bank
  function defaultBank() {
    return {
      accounts: JSON.parse(JSON.stringify(Data.ACCOUNTS)),
      cards: JSON.parse(JSON.stringify(Data.CARDS)),
      transactions: JSON.parse(JSON.stringify(Data.TRANSACTIONS)),
      beneficiaries: JSON.parse(JSON.stringify(Data.BENEFICIARIES)),
      draft: emptyDraft('acc-checking'),
      lastReceiptId: null,
    };
  }

  let bank;
  try {
    const raw = localStorage.getItem(BANK_KEY);
    bank = raw ? Object.assign(defaultBank(), JSON.parse(raw)) : defaultBank();
  } catch (_) {
    bank = defaultBank();
  }

  function persistBank() {
    try {
      localStorage.setItem(
        BANK_KEY,
        JSON.stringify({
          accounts: bank.accounts,
          cards: bank.cards,
          transactions: bank.transactions,
          beneficiaries: bank.beneficiaries,
          draft: bank.draft,
          lastReceiptId: bank.lastReceiptId,
        })
      );
    } catch (_) {}
  }

  function getBank() {
    return bank;
  }

  function addTransaction(t) {
    const transaction = Object.assign({ id: nextId('tx') }, t);
    bank.transactions = [transaction, ...bank.transactions];
    persistBank();
    return transaction;
  }

  function deposit(accountId, amount, description) {
    if (amount <= 0) return;
    const acc = bank.accounts.find((a) => a.id === accountId);
    bank.accounts = bank.accounts.map((a) => (a.id === accountId ? Object.assign({}, a, { balance: a.balance + amount }) : a));
    addTransaction({
      description: description || 'Depósito',
      category: 'income',
      amount,
      currency: (acc && acc.currency) || 'BRL',
      date: new Date().toISOString(),
      status: 'completed',
      method: 'ted',
      accountId,
      counterparty: 'Depósito',
    });
  }

  function withdraw(accountId, amount, description) {
    const acc = bank.accounts.find((a) => a.id === accountId);
    if (!acc || amount <= 0 || amount > acc.balance) return false;
    bank.accounts = bank.accounts.map((a) => (a.id === accountId ? Object.assign({}, a, { balance: a.balance - amount }) : a));
    addTransaction({
      description: description || 'Saque',
      category: 'transfer',
      amount: -amount,
      currency: acc.currency,
      date: new Date().toISOString(),
      status: 'completed',
      method: 'ted',
      accountId,
      counterparty: 'Saque',
    });
    return true;
  }

  function toggleCardLock(cardId) {
    bank.cards = bank.cards.map((c) => (c.id === cardId ? Object.assign({}, c, { status: c.status === 'active' ? 'locked' : 'active' }) : c));
    persistBank();
  }

  function createVirtualCard(accountId) {
    const last4 = String(Math.floor(1000 + Math.random() * 9000));
    const card = {
      id: nextId('card'),
      kind: 'virtual',
      brand: 'mastercard',
      holder: 'CLIENTE BANCO',
      last4,
      expiry: '12/30',
      limit: 3000,
      invoice: 0,
      status: 'active',
      gradient: 'from-indigo-600 via-purple-600 to-fuchsia-600',
      accountId,
    };
    bank.cards = [...bank.cards, card];
    persistBank();
    return card;
  }

  function addBeneficiary(b) {
    const beneficiary = Object.assign({}, b, { id: nextId('ben') });
    bank.beneficiaries = [beneficiary, ...bank.beneficiaries];
    persistBank();
    return beneficiary;
  }

  function setDraft(patch) {
    bank.draft = Object.assign({}, bank.draft, patch);
    persistBank();
  }

  function resetDraft() {
    bank.draft = emptyDraft(bank.draft.fromAccountId);
    bank.lastReceiptId = null;
    persistBank();
  }

  function confirmTransfer() {
    const d = bank.draft;
    if (!d.type || d.amount <= 0) return null;
    const acc = bank.accounts.find((a) => a.id === d.fromAccountId);
    if (!acc) return null;
    const beneficiary = bank.beneficiaries.find((b) => b.id === d.beneficiaryId);
    const counterparty = (beneficiary && beneficiary.name) || d.manualKey || 'Destinatário';
    const category = d.type === 'crypto' ? 'crypto' : 'transfer';
    bank.accounts = bank.accounts.map((a) => (a.id === d.fromAccountId ? Object.assign({}, a, { balance: a.balance - d.amount }) : a));
    const transaction = addTransaction({
      description: d.description || `${d.type.toUpperCase()} para ${counterparty}`,
      category,
      amount: -d.amount,
      currency: acc.currency,
      date: new Date().toISOString(),
      status: 'completed',
      method: METHOD_BY_TYPE[d.type],
      accountId: d.fromAccountId,
      counterparty,
    });
    bank.lastReceiptId = transaction.id;
    persistBank();
    return transaction;
  }

  function resetBank() {
    bank = defaultBank();
    persistBank();
  }

  global.Bank = {
    get: getBank,
    deposit,
    withdraw,
    toggleCardLock,
    createVirtualCard,
    addBeneficiary,
    addTransaction,
    setDraft,
    resetDraft,
    confirmTransfer,
    reset: resetBank,
  };

  // ---------------------------------------------------------------- Invest
  function defaultInvest() {
    return { holdings: JSON.parse(JSON.stringify(Data.HOLDINGS)), market: JSON.parse(JSON.stringify(Data.MARKET)) };
  }

  let invest;
  try {
    const raw = localStorage.getItem(INVEST_KEY);
    invest = defaultInvest();
    if (raw) {
      const p = JSON.parse(raw);
      if (p.holdings) invest.holdings = p.holdings;
    }
  } catch (_) {
    invest = defaultInvest();
  }

  function persistInvest() {
    try {
      localStorage.setItem(INVEST_KEY, JSON.stringify({ holdings: invest.holdings }));
    } catch (_) {}
  }

  function getInvest() {
    return invest;
  }

  let iseq = 0;
  function buy(marketId, amountBrl) {
    const asset = invest.market.find((m) => m.id === marketId);
    if (!asset || amountBrl <= 0) return false;
    const qty = amountBrl / asset.price;
    const existing = invest.holdings.find((h) => h.symbol === asset.symbol);
    if (existing) {
      const totalCost = existing.quantity * existing.avgPrice + amountBrl;
      const totalQty = existing.quantity + qty;
      invest.holdings = invest.holdings.map((h) =>
        h.id === existing.id ? Object.assign({}, h, { quantity: totalQty, avgPrice: totalCost / totalQty, price: asset.price }) : h
      );
    } else {
      invest.holdings = [
        ...invest.holdings,
        {
          id: `h-${asset.symbol.toLowerCase()}-${++iseq}`,
          symbol: asset.symbol,
          name: asset.name,
          assetClass: 'crypto',
          quantity: qty,
          avgPrice: asset.price,
          price: asset.price,
          change24h: asset.change24h,
        },
      ];
    }
    persistInvest();
    return true;
  }

  function sell(holdingId, quantity) {
    const h = invest.holdings.find((x) => x.id === holdingId);
    if (!h || quantity <= 0 || quantity > h.quantity) return false;
    const remaining = h.quantity - quantity;
    if (remaining <= 0.0000001) {
      invest.holdings = invest.holdings.filter((x) => x.id !== holdingId);
    } else {
      invest.holdings = invest.holdings.map((x) => (x.id === holdingId ? Object.assign({}, x, { quantity: remaining }) : x));
    }
    persistInvest();
    return true;
  }

  function resetInvest() {
    invest = defaultInvest();
    persistInvest();
  }

  global.Invest = {
    get: getInvest,
    buy,
    sell,
    reset: resetInvest,
  };
})(window);
