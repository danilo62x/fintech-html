/* ===== Money / date formatting helpers — mirrors React lib/format.ts =====
   Exposes global.Format with currency (BRL/USD), crypto, signed, percent,
   delta colors, compact numbers and locale-aware dates. */
(function (global) {
  const LOCALE_MAP = { 'pt-BR': 'pt-BR', en: 'en-US', es: 'es-ES' };
  const FIAT_BY_LANG = { 'pt-BR': 'BRL', en: 'USD', es: 'EUR' };
  const CRYPTO = ['BTC', 'ETH', 'SOL', 'USDT'];

  function isCrypto(currency) {
    return CRYPTO.indexOf(currency) !== -1;
  }

  // formatCurrency(value, lang?, currency?) — fiat. Defaults currency by lang.
  function formatCurrency(value, lang, currency) {
    lang = lang || 'pt-BR';
    const locale = LOCALE_MAP[lang] || 'pt-BR';
    const cur = currency || FIAT_BY_LANG[lang] || 'BRL';
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: cur,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  }

  // formatCrypto(value, symbol, lang?) — appends symbol with right precision.
  function formatCrypto(value, symbol, lang) {
    lang = lang || 'pt-BR';
    const locale = LOCALE_MAP[lang] || 'pt-BR';
    const digits = symbol === 'USDT' ? 2 : symbol === 'SOL' ? 3 : symbol === 'ETH' ? 4 : 6;
    const n = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: digits }).format(value);
    return `${n} ${symbol}`;
  }

  // formatAmount(value, currency, lang?) — fiat vs crypto aware.
  function formatAmount(value, currency, lang) {
    if (isCrypto(currency)) return formatCrypto(value, currency, lang);
    return formatCurrency(value, lang, currency === 'USD' ? 'USD' : 'BRL');
  }

  // formatSigned(value, currency, lang?) — explicit + / − prefix.
  function formatSigned(value, currency, lang) {
    const sign = value > 0 ? '+ ' : value < 0 ? '− ' : '';
    return sign + formatAmount(Math.abs(value), currency, lang);
  }

  // formatPercent(value, lang?) — signed percent e.g. +2.40%.
  function formatPercent(value, lang) {
    lang = lang || 'pt-BR';
    const locale = LOCALE_MAP[lang] || 'pt-BR';
    const sign = value > 0 ? '+' : value < 0 ? '−' : '';
    const n = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Math.abs(value));
    return `${sign}${n}%`;
  }

  // deltaColor(value) — tailwind text color class for a delta.
  function deltaColor(value) {
    if (value > 0) return 'text-success-600 dark:text-success-500';
    if (value < 0) return 'text-error-600 dark:text-error-500';
    return 'text-muted';
  }

  // formatCompact(value, lang?) — 2.84B / 1.2M.
  function formatCompact(value, lang) {
    lang = lang || 'pt-BR';
    const locale = LOCALE_MAP[lang] || 'pt-BR';
    return new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 2 }).format(value);
  }

  function formatDate(iso, lang) {
    lang = lang || 'pt-BR';
    const locale = LOCALE_MAP[lang] || 'pt-BR';
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(iso));
  }

  function formatDateTime(iso, lang) {
    lang = lang || 'pt-BR';
    const locale = LOCALE_MAP[lang] || 'pt-BR';
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));
  }

  function maskTail(value, visible) {
    visible = visible || 4;
    return `•••• ${String(value).slice(-visible)}`;
  }

  global.Format = {
    isCrypto,
    formatCurrency,
    formatCrypto,
    formatAmount,
    formatSigned,
    formatPercent,
    deltaColor,
    formatCompact,
    formatDate,
    formatDateTime,
    maskTail,
  };
})(window);
