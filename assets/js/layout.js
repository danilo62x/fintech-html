/* ===== Fintech layout (three shells) + shared component library =====
   PUBLIC shell (navbar + footer), APP shell (sidebar + topbar, guarded) for
   app-*.html, or BLANK shell (auth / 404). Chooses by <body data-shell>.
   Exposes UI.* render helpers mirroring the React fin components. */
(function (global) {
  const SHELL = (document.body.getAttribute('data-shell') || 'public').toLowerCase();

  function t(key, opts) {
    return global.I18n ? global.I18n.t(key, opts) : key;
  }
  function lang() {
    return global.I18n ? global.I18n.getLang() : 'pt-BR';
  }
  const F = global.Format;
  function fmt(v, cur) {
    return F.formatCurrency(v, lang(), cur || 'BRL');
  }
  function fmtCompact(v) {
    return F.formatCompact(v, lang());
  }
  function fmtDate(v) {
    return F.formatDate(v, lang());
  }
  function fmtDateTime(v) {
    return F.formatDateTime(v, lang());
  }

  const LANGS = global.I18n ? global.I18n.LANGUAGES : [{ code: 'pt-BR', flag: '🇧🇷', label: 'Português' }];

  (function loadScriptsOnce() {
    ['assets/js/pwa.js'].forEach((src) => {
      if (!document.querySelector(`script[src="${src}"]`)) {
        const sc = document.createElement('script');
        sc.src = src;
        document.head.appendChild(sc);
      }
    });
  })();

  // ============================================================
  // Generic helpers
  // ============================================================
  function langMenu() {
    return LANGS.map(
      (l) =>
        `<button type="button" class="flex w-full items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 ${
          l.code === lang() ? 'font-medium text-brand-600' : 'text-body'
        }" data-action="set-lang" data-lang="${l.code}"><span>${l.flag}</span> ${l.label}${
          l.code === lang() ? icon('check', { size: 14, className: 'ml-auto' }) : ''
        }</button>`
    ).join('');
  }

  function langDropdown(id) {
    return (
      `<div class="relative" id="${id}"><button type="button" data-action="toggle-lang" data-menu="#${id}-menu" aria-label="${t(
        'common.language'
      )}" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-base hover:bg-gray-50 dark:hover:bg-gray-800">${
        LANGS.find((l) => l.code === lang()).flag
      }</button><div id="${id}-menu" class="surface-card absolute right-0 mt-3 w-44 rounded-xl border py-1 shadow-theme-lg hidden z-50">${langMenu()}</div></div>`
    );
  }

  const BADGE_COLORS = {
    success: 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500',
    warning: 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500',
    error: 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500',
    brand: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400',
    gray: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
  };
  function badge(label, color, ic) {
    color = color || 'gray';
    return `<span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
      BADGE_COLORS[color] || BADGE_COLORS.gray
    }">${ic ? icon(ic, { size: 12 }) : ''}${label}</span>`;
  }

  const STATUS_MAP = {
    completed: { color: 'success', icon: 'check' },
    pending: { color: 'warning', icon: 'clock' },
    failed: { color: 'error', icon: 'x' },
  };
  function statusPill(status) {
    const cfg = STATUS_MAP[status] || STATUS_MAP.completed;
    return badge(t('tx.statuses.' + status), cfg.color, cfg.icon);
  }

  const STATS_ACCENT = {
    brand: 'bg-brand-50 text-brand-500 dark:bg-brand-500/15',
    success: 'bg-success-50 text-success-600 dark:bg-success-500/15',
    warning: 'bg-warning-50 text-warning-600 dark:bg-warning-500/15',
    error: 'bg-error-50 text-error-500 dark:bg-error-500/15',
    info: 'bg-blue-light-50 text-blue-light-500 dark:bg-blue-light-500/15',
  };
  // kpiCard(o) — { title, value, icon, accent, trend, trendValue, hint }
  function kpiCard(o) {
    const trendUp = o.trend === 'up';
    const trendColor = trendUp
      ? 'bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500'
      : 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500';
    const trendIcon = trendUp ? 'arrow-up-right' : 'arrow-down-left';
    return (
      `<div class="surface-card rounded-2xl border p-5 shadow-theme-sm">` +
      `<div class="flex items-center justify-between">` +
      `<span class="flex h-11 w-11 items-center justify-center rounded-xl ${STATS_ACCENT[o.accent] || STATS_ACCENT.brand}">${icon(o.icon, { size: 20 })}</span>` +
      (o.trend
        ? `<span class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${trendColor}">${icon(trendIcon, { size: 12, strokeWidth: 2.4 })}${o.trendValue || ''}</span>`
        : '') +
      `</div>` +
      `<p class="mt-4 text-sm text-muted">${o.title}</p>` +
      `<h4 class="mt-1 text-2xl font-bold tabular-nums text-heading">${o.value}</h4>` +
      (o.hint ? `<p class="mt-1 text-xs text-muted">${o.hint}</p>` : '') +
      `</div>`
    );
  }

  function emptyState(o) {
    o = o || {};
    return (
      `<div class="surface-card flex flex-col items-center justify-center rounded-2xl border py-16 text-center">` +
      `<span class="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">${icon(o.icon || 'folder', { size: 28 })}</span>` +
      `<h3 class="mt-5 text-lg font-semibold text-heading">${o.title || ''}</h3>` +
      (o.description ? `<p class="mt-2 max-w-sm text-sm text-muted">${o.description}</p>` : '') +
      (o.action ? `<div class="mt-6">${o.action}</div>` : '') +
      `</div>`
    );
  }

  function breadcrumb(items) {
    const lis = items
      .map((item, i) => {
        const last = i === items.length - 1;
        const content =
          item.href && !last
            ? `<a href="${item.href}" class="text-muted transition hover:text-brand-600 dark:hover:text-brand-400">${item.label}</a>`
            : `<span ${last ? 'aria-current="page"' : ''} class="${last ? 'font-medium text-heading' : 'text-muted'}">${item.label}</span>`;
        const sep = !last ? icon('chevron-right', { size: 14, className: 'text-gray-400' }) : '';
        return `<li class="flex items-center gap-1.5">${content}${sep}</li>`;
      })
      .join('');
    return `<nav aria-label="Breadcrumb"><ol class="flex flex-wrap items-center gap-1.5 text-sm">${lis}</ol></nav>`;
  }

  function pageHeader(o) {
    return (
      `<div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">` +
      `<div>` +
      (o.crumbs && o.crumbs.length ? `<div class="mb-2">${breadcrumb(o.crumbs)}</div>` : '') +
      `<h1 class="text-2xl font-bold text-heading">${o.title}</h1>` +
      (o.subtitle ? `<p class="mt-1 text-sm text-muted">${o.subtitle}</p>` : '') +
      `</div>` +
      (o.action ? `<div class="shrink-0">${o.action}</div>` : '') +
      `</div>`
    );
  }

  function switchToggle(checked, attrs) {
    return (
      `<button type="button" role="switch" aria-checked="${!!checked}" ${attrs || ''} class="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
        checked ? 'bg-brand-500' : 'bg-gray-300 dark:bg-gray-700'
      }"><span class="inline-block h-4 w-4 transform rounded-full bg-white shadow-theme-xs transition ${
        checked ? 'translate-x-6' : 'translate-x-1'
      }"></span></button>`
    );
  }

  // ============================================================
  // Fintech-specific render helpers
  // ============================================================
  function balanceHidden() {
    return UIState.get().balanceHidden;
  }

  // amountText(value, currency) — signed money, green/red.
  function amountText(value, currency) {
    const color = value > 0 ? 'text-success-600 dark:text-success-500' : value < 0 ? 'text-error-600 dark:text-error-500' : 'text-body';
    return `<span class="font-semibold tabular-nums ${color}">${F.formatSigned(value, currency, lang())}</span>`;
  }

  // categoryIcon(category, size) — toned round icon.
  function categoryIcon(category, size) {
    return `<span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${Data.CATEGORY_TONE[category]}">${icon(
      Data.CATEGORY_ICON[category],
      { size: size || 18 }
    )}</span>`;
  }

  // balanceCard(value, changePercent) — hero total balance with privacy eye.
  function balanceCard(value, changePercent) {
    const hidden = balanceHidden();
    const chip =
      changePercent != null
        ? `<p class="mt-2 inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-xs font-medium">${icon(
            changePercent >= 0 ? 'arrow-up-right' : 'arrow-down-left',
            { size: 12, strokeWidth: 2.4 }
          )}${Math.abs(changePercent).toFixed(1)}% ${t('dashboard.thisMonth')}</p>`
        : '';
    return (
      `<div class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 via-brand-500 to-brand-400 p-6 text-white shadow-theme-lg">` +
      `<div class="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10"></div>` +
      `<div class="absolute -bottom-12 -left-6 h-36 w-36 rounded-full bg-white/5"></div>` +
      `<div class="relative flex items-start justify-between">` +
      `<div class="flex items-center gap-2 text-sm text-white/80">${icon('wallet', { size: 16 })}${t('dashboard.totalBalance')}</div>` +
      `<button type="button" data-action="toggle-balance" aria-label="${t('appNav.toggleBalance')}" class="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25">${icon(
        hidden ? 'eye-off' : 'eye',
        { size: 18 }
      )}</button>` +
      `</div>` +
      `<div class="relative mt-4"><p class="text-3xl font-bold tabular-nums tracking-tight sm:text-4xl">${hidden ? '••••••••' : fmt(value)}</p>${chip}</div>` +
      `<div class="relative mt-6 flex flex-wrap gap-2">` +
      `<a href="app-transferir.html" class="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-brand-600 transition hover:bg-white/90">${icon('send', { size: 16 })} ${t('dashboard.actions.transfer')}</a>` +
      `<a href="app-contas.html" class="inline-flex items-center gap-2 rounded-lg bg-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/25">${icon('plus', { size: 16 })} ${t('dashboard.actions.deposit')}</a>` +
      `</div></div>`
    );
  }

  // accountCard(account, balance, attrs) — clickable account summary.
  function accountCard(account, balance, attrs) {
    const hidden = balanceHidden();
    const value = balance != null ? balance : account.balance;
    return (
      `<button type="button" ${attrs || ''} class="surface-card flex w-full items-center gap-4 rounded-2xl border p-4 text-left shadow-theme-sm transition hover:shadow-theme-md">` +
      `<span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white" style="background-color:${account.color}">${icon(
        Data.ACCOUNT_ICON[account.type],
        { size: 22 }
      )}</span>` +
      `<div class="min-w-0 flex-1"><p class="truncate font-semibold text-heading">${account.name}</p><p class="truncate text-xs text-muted">${t(
        'accounts.types.' + account.type
      )} · ${F.maskTail(account.number)}</p></div>` +
      `<div class="text-right"><p class="font-bold tabular-nums text-heading">${hidden ? '••••' : F.formatAmount(value, account.currency, lang())}</p></div>` +
      `</button>`
    );
  }

  // creditCardVisual(card, compact) — styled bank card.
  function creditCardVisual(card, compact) {
    const hidden = balanceHidden();
    const locked = card.status === 'locked';
    const lockedChip = locked
      ? `<span class="inline-flex items-center gap-1 rounded-full bg-black/30 px-2 py-0.5 text-[10px] font-medium">${icon('lock', { size: 11 })} ${t('cards.locked')}</span>`
      : '';
    return (
      `<div class="relative aspect-[1.586/1] w-full overflow-hidden rounded-2xl bg-gradient-to-br ${card.gradient} p-5 text-white shadow-theme-lg ${
        compact ? 'max-w-[280px]' : 'max-w-sm'
      } ${locked ? 'opacity-80 grayscale' : ''}">` +
      `<div class="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10"></div>` +
      `<div class="absolute -bottom-10 -left-4 h-28 w-28 rounded-full bg-white/5"></div>` +
      `<div class="relative flex items-start justify-between"><div class="flex items-center gap-2">${icon('wallet', {
        size: 20,
        className: 'text-white/90',
      })}<span class="text-xs font-medium uppercase tracking-wide text-white/80">${t('cards.kinds.' + card.kind)}</span></div>${lockedChip}</div>` +
      `<div class="relative mt-6 h-7 w-10 rounded-md bg-gradient-to-br from-yellow-200 to-yellow-400 opacity-90"></div>` +
      `<p class="relative mt-4 font-mono text-lg tracking-[0.2em]">${hidden ? '•••• •••• •••• ••••' : '•••• •••• •••• ' + card.last4}</p>` +
      `<div class="relative mt-4 flex items-end justify-between"><div><p class="text-[10px] uppercase text-white/60">${t(
        'cards.holder'
      )}</p><p class="text-sm font-semibold tracking-wide">${card.holder}</p></div><div class="text-right"><p class="text-[10px] uppercase text-white/60">${t(
        'cards.expiry'
      )}</p><p class="text-sm font-semibold">${card.expiry}</p></div><span class="text-base font-bold italic">${Data.BRAND_LABEL[card.brand]}</span></div>` +
      `</div>`
    );
  }

  // transactionRow(tx, opts) — opts: { onClick(attrs string), showStatus }
  function transactionRow(txi, opts) {
    opts = opts || {};
    const statusBit = opts.showStatus && txi.status !== 'completed' ? statusPill(txi.status) : '';
    return (
      `<button type="button" ${opts.attrs || ''} class="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition hover:bg-gray-50 dark:hover:bg-white/5">` +
      categoryIcon(txi.category) +
      `<div class="min-w-0 flex-1"><p class="truncate text-sm font-medium text-heading">${txi.description}</p><p class="truncate text-xs text-muted">${t(
        'tx.categories.' + txi.category
      )} · ${fmtDate(txi.date)}</p></div>` +
      `<div class="flex flex-col items-end gap-1">${amountText(txi.amount, txi.currency)}${statusBit}</div>` +
      `</button>`
    );
  }

  // assetRow(asset, attrs) — compact market row with sparkline placeholder.
  function assetRow(asset, attrs) {
    return (
      `<button type="button" ${attrs || ''} class="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition hover:bg-gray-50 dark:hover:bg-white/5">` +
      `<span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-warning-50 text-warning-600 dark:bg-warning-500/15">${icon('coins', { size: 16 })}</span>` +
      `<div class="min-w-0 flex-1"><p class="text-sm font-semibold text-heading">${asset.symbol}</p><p class="truncate text-xs text-muted">${asset.name}</p></div>` +
      `<div class="hidden sm:block" data-spark="${asset.id}" style="width:96px;height:36px"></div>` +
      `<div class="w-24 text-right"><p class="text-sm font-semibold tabular-nums text-heading">${fmt(asset.price)}</p><p class="text-xs font-medium tabular-nums ${F.deltaColor(
        asset.change24h
      )}">${F.formatPercent(asset.change24h, lang())}</p></div>` +
      `</button>`
    );
  }

  // stepIndicator(steps, current)
  function stepIndicator(steps, current) {
    const items = steps
      .map((label, i) => {
        const done = i < current;
        const active = i === current;
        const isLast = i === steps.length - 1;
        const circleCls = done
          ? 'border-brand-500 bg-brand-500 text-white'
          : active
            ? 'border-brand-500 text-brand-600 dark:text-brand-400'
            : 'border-themed text-muted';
        return (
          `<li class="flex items-center ${isLast ? '' : 'flex-1'}">` +
          `<div class="flex flex-col items-center gap-1.5"><span class="flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-semibold transition ${circleCls}">${
            done ? icon('check', { size: 16 }) : i + 1
          }</span><span class="hidden text-xs font-medium sm:block ${active || done ? 'text-heading' : 'text-muted'}">${label}</span></div>` +
          (!isLast ? `<span class="mx-2 h-0.5 flex-1 ${done ? 'bg-brand-500' : 'bg-gray-200 dark:bg-gray-700'}"></span>` : '') +
          `</li>`
        );
      })
      .join('');
    return `<ol class="flex items-center">${items}</ol>`;
  }

  // tabs(items, active) — items: [{ label, icon, content }]
  function tabs(items, active) {
    active = active || 0;
    const heads = items
      .map(
        (it, i) =>
          `<button type="button" data-tab="${i}" class="-mb-px inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition ${
            i === active ? 'border-brand-500 text-brand-600 dark:text-brand-400' : 'border-transparent text-muted hover:border-gray-300 hover:text-body dark:hover:border-gray-700'
          }">${it.icon ? icon(it.icon, { size: 16 }) : ''}${it.label}</button>`
      )
      .join('');
    return (
      `<div data-tabs><div class="flex gap-1 overflow-x-auto border-b border-themed no-scrollbar" role="tablist">${heads}</div>` +
      `<div data-tab-panel class="pt-5" role="tabpanel">${items[active] ? items[active].content : ''}</div></div>`
    );
  }

  // modal(id, opts) — { title, subtitle, body, footer, size }
  const MODAL_SIZE = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-5xl' };
  function modal(id, opts) {
    opts = opts || {};
    return (
      `<div id="${id}" class="fixed inset-0 z-[80] hidden" data-modal>` +
      `<div class="absolute inset-0 bg-gray-900/50" data-modal-close></div>` +
      `<div class="relative flex min-h-full items-center justify-center p-4"><div class="surface-card w-full ${
        MODAL_SIZE[opts.size] || MODAL_SIZE.md
      } rounded-2xl border shadow-theme-xl">` +
      `<div class="flex items-start justify-between border-b border-themed px-6 py-4"><div><h2 class="text-lg font-semibold text-heading">${
        opts.title || ''
      }</h2>${opts.subtitle ? `<p class="mt-0.5 text-sm text-muted">${opts.subtitle}</p>` : ''}</div><button type="button" data-modal-close class="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:text-heading" aria-label="${t(
        'common.close'
      )}">${icon('x', { size: 20 })}</button></div>` +
      `<div class="px-6 py-5" data-modal-body>${opts.body || ''}</div>` +
      (opts.footer ? `<div class="flex justify-end gap-3 border-t border-themed px-6 py-4" data-modal-footer>${opts.footer}</div>` : '') +
      `</div></div></div>`
    );
  }
  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  }
  function closeModal(id) {
    const el = typeof id === 'string' ? document.getElementById(id) : id;
    if (el) el.classList.add('hidden');
  }

  // drawer(id, opts) — { title, body }. Right-side panel.
  function drawer(id, opts) {
    opts = opts || {};
    return (
      `<div id="${id}" class="fixed inset-0 z-[80] hidden" data-drawer>` +
      `<div class="absolute inset-0 bg-gray-900/50" data-drawer-close></div>` +
      `<div class="surface-card absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l shadow-theme-xl">` +
      `<div class="flex items-center justify-between border-b border-themed px-6 py-4"><h2 class="text-lg font-semibold text-heading">${
        opts.title || ''
      }</h2><button type="button" data-drawer-close class="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:text-heading" aria-label="${t(
        'common.close'
      )}">${icon('x', { size: 20 })}</button></div>` +
      `<div class="flex-1 overflow-y-auto px-6 py-5" data-drawer-body>${opts.body || ''}</div>` +
      `</div></div>`
    );
  }
  function openDrawer(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  }
  function closeDrawer(id) {
    const el = typeof id === 'string' ? document.getElementById(id) : id;
    if (el) el.classList.add('hidden');
  }

  function pagination(page, pages) {
    if (pages <= 1) return '';
    return (
      `<div class="flex items-center justify-between border-t border-themed px-5 py-3"><span class="text-xs text-muted">${page} / ${pages}</span><div class="flex gap-2"><button type="button" data-page-prev ${
        page <= 1 ? 'disabled' : ''
      } class="flex h-9 items-center gap-1 rounded-lg border border-themed px-3 text-sm text-body disabled:opacity-40">${icon('chevron-right', {
        size: 14,
        className: 'rotate-180',
      })}${t('common.previous')}</button><button type="button" data-page-next ${
        page >= pages ? 'disabled' : ''
      } class="flex h-9 items-center gap-1 rounded-lg border border-themed px-3 text-sm text-body disabled:opacity-40">${t('common.next')}${icon('chevron-right', {
        size: 14,
      })}</button></div></div>`
    );
  }

  // ---- Sparklines + Apex helpers (require ApexCharts CDN) -------------------
  function chartTheme() {
    const dark = UIState.get().darkMode;
    return {
      baseText: dark ? '#98a2b3' : '#667085',
      grid: dark ? '#1f2937' : '#e4e7ec',
      dark,
      common: {
        chart: { fontFamily: 'Outfit, sans-serif', toolbar: { show: false }, foreColor: dark ? '#98a2b3' : '#667085' },
        grid: { borderColor: dark ? '#1f2937' : '#e4e7ec', strokeDashArray: 3 },
        dataLabels: { enabled: false },
        tooltip: { theme: dark ? 'dark' : 'light' },
      },
    };
  }

  // renderSparklines(container) — renders any [data-spark] using MARKET data.
  // Deferred to next frame so containers have laid out (avoids Apex NaN geometry).
  function renderSparklines(root) {
    if (typeof ApexCharts === 'undefined') return;
    requestAnimationFrame(() => {
      (root || document).querySelectorAll('[data-spark]').forEach((el) => {
        if (el.getAttribute('data-rendered')) return;
        if (el.offsetParent === null || el.clientWidth === 0) return; // skip hidden / zero-width
        const id = el.getAttribute('data-spark');
        const asset = Invest.get().market.find((m) => m.id === id);
        if (!asset) return;
        const color = asset.change24h >= 0 ? '#12b76a' : '#f04438';
        const c = new ApexCharts(el, {
          chart: { type: 'area', sparkline: { enabled: true }, animations: { enabled: false }, height: 36, width: 96 },
          series: [{ data: asset.sparkline }],
          stroke: { curve: 'smooth', width: 2 },
          fill: { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.35, opacityTo: 0, stops: [0, 100] } },
          colors: [color],
          tooltip: { enabled: false },
        });
        c.render();
        el.setAttribute('data-rendered', '1');
      });
    });
  }

  // ============================================================
  // Public navbar / footer
  // ============================================================
  const PUBLIC_LINKS = [
    { href: 'recursos.html', key: 'nav.features' },
    { href: 'precos.html', key: 'nav.pricing' },
    { href: 'sobre.html', key: 'nav.about' },
    { href: 'contato.html', key: 'nav.contact' },
  ];

  function renderPublicNavbar() {
    const dark = UIState.get().darkMode;
    const isAuth = Auth.isAuthenticated();
    const here = window.location.pathname.split('/').pop() || 'index.html';
    const links = PUBLIC_LINKS.map((l) => {
      const active = l.href === here;
      return `<a href="${l.href}" class="rounded-lg px-3 py-2 text-sm font-medium transition ${
        active ? 'text-brand-600 dark:text-brand-400' : 'text-body hover:text-heading'
      }">${t(l.key)}</a>`;
    }).join('');
    const mobileLinks = PUBLIC_LINKS.map(
      (l) => `<a href="${l.href}" class="rounded-lg px-3 py-2.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">${t(l.key)}</a>`
    ).join('');
    const cta = isAuth
      ? `<a href="app.html" class="hidden h-10 items-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 sm:flex">${t('nav.dashboard')}</a>`
      : `<a href="login.html" class="hidden h-10 items-center rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800 sm:flex">${t('nav.login')}</a><a href="registro.html" class="hidden h-10 items-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 sm:flex">${t('nav.getStarted')}</a>`;
    const mobileCta = isAuth
      ? `<a href="app.html" class="flex h-11 items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white">${t('nav.dashboard')}</a>`
      : `<a href="login.html" class="flex h-11 items-center justify-center rounded-lg border border-themed text-sm font-medium text-body">${t('nav.login')}</a><a href="registro.html" class="flex h-11 items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white">${t('nav.getStarted')}</a>`;

    return (
      `<div class="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">` +
      `<a href="index.html" class="flex items-center gap-2.5"><span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white shadow-theme-md">${icon(
        'wallet',
        { size: 18 }
      )}</span><span class="text-lg font-bold text-heading">${t('brand')}</span></a>` +
      `<nav class="ml-6 hidden items-center gap-1 lg:flex">${links}</nav>` +
      `<div class="ml-auto flex items-center gap-1 sm:gap-2">` +
      `<button type="button" data-action="toggle-dark" aria-label="${t('common.theme')}" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">${icon(
        dark ? 'sun' : 'moon',
        { size: 18 }
      )}</button>` +
      langDropdown('tx-lang') +
      cta +
      `<button type="button" data-action="toggle-mobile-menu" class="flex h-10 w-10 items-center justify-center rounded-lg text-body lg:hidden" aria-label="Menu">${icon('menu', { size: 22 })}</button>` +
      `</div></div>` +
      `<div id="tx-mobile-menu" class="surface-card border-t border-themed lg:hidden hidden"><nav class="flex flex-col gap-1 px-4 py-4 sm:px-6">${mobileLinks}<div class="mt-2 flex flex-col gap-2 border-t border-themed pt-3">${mobileCta}</div></nav></div>`
    );
  }

  function renderPublicFooter() {
    const year = new Date().getFullYear();
    const links = [
      ['nav.features', 'recursos.html'],
      ['nav.pricing', 'precos.html'],
      ['nav.about', 'sobre.html'],
      ['nav.contact', 'contato.html'],
      ['landing.footer.privacy', '#'],
    ]
      .map((l) => `<a href="${l[1]}" class="text-muted transition hover:text-brand-600">${t(l[0])}</a>`)
      .join('');
    const social = ['github', 'slack', 'globe']
      .map(
        (ic) =>
          `<a href="#" aria-label="${ic}" class="flex h-9 w-9 items-center justify-center rounded-full border border-themed text-muted transition hover:text-brand-500">${icon(ic, { size: 16 })}</a>`
      )
      .join('');
    return (
      `<div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">` +
      `<div class="flex flex-col items-start justify-between gap-8 lg:flex-row">` +
      `<div class="max-w-sm"><a href="index.html" class="flex items-center gap-2.5"><span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">${icon(
        'wallet',
        { size: 18 }
      )}</span><span class="text-lg font-bold text-heading">${t('brand')}</span></a><p class="mt-4 text-sm text-muted">${t(
        'landing.footer.tagline'
      )}</p><p class="mt-4 text-xs text-muted">${t('landing.footer.legal')}</p></div>` +
      `<div class="flex flex-wrap gap-x-10 gap-y-2 text-sm">${links}</div></div>` +
      `<div class="mt-10 flex flex-col items-center justify-between gap-4 border-t border-themed pt-6 sm:flex-row"><p class="text-xs text-muted">© ${year} ${t(
        'brand'
      )}. ${t('landing.footer.rights')}</p><div class="flex items-center gap-3">${social}</div></div>` +
      `</div>`
    );
  }

  // ============================================================
  // App sidebar / topbar / footer
  // ============================================================
  const APP_SECTIONS = [
    {
      titleKey: 'appNav.main',
      items: [
        { href: 'app.html', labelKey: 'appNav.dashboard', icon: 'dashboard' },
        { href: 'app-contas.html', labelKey: 'appNav.accounts', icon: 'wallet' },
        { href: 'app-cartoes.html', labelKey: 'appNav.cards', icon: 'credit-card' },
      ],
    },
    {
      titleKey: 'appNav.money',
      items: [
        { href: 'app-transacoes.html', labelKey: 'appNav.transactions', icon: 'repeat' },
        { href: 'app-transferir.html', labelKey: 'appNav.transfer', icon: 'send' },
        { href: 'app-investimentos.html', labelKey: 'appNav.invest', icon: 'trending-up' },
      ],
    },
    {
      titleKey: 'appNav.preferences',
      items: [{ href: 'app-configuracoes.html', labelKey: 'appNav.settings', icon: 'settings' }],
    },
  ];

  function renderSidebar() {
    const collapsed = UIState.get().sidebarCollapsed;
    const here = window.location.pathname.split('/').pop() || 'app.html';
    const navCls = (active) =>
      `group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${collapsed ? 'justify-center' : ''} ${
        active ? 'is-sidebar-active' : 'is-sidebar-inactive'
      }`;

    const sections = APP_SECTIONS.map(
      (section) =>
        `<nav>${
          collapsed ? '' : `<h3 class="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider">${t(section.titleKey)}</h3>`
        }<ul class="flex flex-col gap-1">${section.items
          .map((item) => {
            const active = item.href === here;
            return `<li><a href="${item.href}" class="${navCls(active)}" ${collapsed ? `title="${t(item.labelKey)}"` : ''}>${icon(item.icon, {
              size: 20,
            })}${collapsed ? '' : `<span class="flex-1">${t(item.labelKey)}</span>`}</a></li>`;
          })
          .join('')}</ul></nav>`
    ).join('');

    return (
      `<div class="flex items-center pt-7 pb-6 ${collapsed ? 'justify-center' : 'justify-between'}">` +
      `<a href="app.html" class="flex items-center gap-2.5"><span class="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white shadow-theme-sm">${icon(
        'wallet',
        { size: 18 }
      )}</span>${collapsed ? '' : `<span data-brand-text class="text-lg font-semibold">${t('brand')}</span>`}</a>` +
      (collapsed
        ? ''
        : `<button type="button" data-action="toggle-sidebar" class="is-sidebar-inactive hidden h-8 w-8 items-center justify-center rounded-lg border border-themed lg:flex" title="${t('appNav.collapse')}">${icon('chevron-right', { size: 14, className: 'rotate-180' })}</button>`) +
      `</div>` +
      `<div class="flex flex-col gap-5 overflow-y-auto no-scrollbar pb-4">${sections}</div>` +
      `<div class="mt-auto space-y-3 border-t border-themed py-4">` +
      (collapsed
        ? ''
        : `<div class="rounded-xl bg-brand-50 p-4 dark:bg-brand-500/10"><p class="text-xs font-medium text-muted">${t('appNav.proTitle')}</p><p class="mt-0.5 text-sm font-semibold text-heading">${t('appNav.proDesc')}</p><a href="app-investimentos.html" class="mt-3 flex h-9 w-full items-center justify-center rounded-lg bg-brand-500 text-xs font-medium text-white transition hover:bg-brand-600">${t('appNav.viewInvest')}</a></div>`) +
      `<button type="button" data-action="logout" class="${navCls(false)} w-full" ${collapsed ? `title="${t('appNav.logout')}"` : ''}>${icon('logout', {
        size: 20,
      })}${collapsed ? '' : `<span>${t('appNav.logout')}</span>`}</button>` +
      `</div>`
    );
  }

  const NOTIFICATIONS = [
    { id: 1, key: 'received', name: 'João Carvalho', time: 'Há 8 min', read: false },
    { id: 2, key: 'cardCharge', name: 'Amazon', time: 'Há 41 min', read: false },
    { id: 3, key: 'priceAlert', name: 'BTC +1.8%', time: 'Há 1 hora', read: false },
  ];

  function renderTopbar() {
    const ui = UIState.get();
    const dark = ui.darkMode;
    const user = Auth.getUser();
    const notifs = NOTIFICATIONS.map(
      (n) =>
        `<li class="flex gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800"><span class="mt-1 flex h-2 w-2 shrink-0 rounded-full ${
          n.read ? 'bg-gray-300' : 'bg-brand-500'
        }"></span><div class="flex-1"><p class="text-sm font-medium text-heading">${t('notifications.' + n.key, {
          name: n.name,
        })}</p><p class="text-xs text-muted">${n.time}</p></div></li>`
    ).join('');
    const initials = user ? user.name.split(' ').slice(0, 2).map((w) => (w[0] || '').toUpperCase()).join('') : '?';

    return (
      `<div class="flex flex-grow items-center justify-between gap-4 px-4 py-3 md:px-6 2xl:px-10">` +
      `<div class="flex items-center gap-3">` +
      `<button type="button" data-action="toggle-sidebar-responsive" class="flex h-10 w-10 items-center justify-center rounded-lg border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800" aria-label="Toggle sidebar">${icon('menu', { size: 20 })}</button>` +
      `<div class="hidden md:block"><div class="relative"><span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">${icon('search', { size: 18 })}</span><input type="text" placeholder="${t('appNav.searchPlaceholder')}" class="h-10 w-[260px] rounded-lg border border-themed bg-gray-50 pl-10 pr-12 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900 xl:w-[360px]"/><kbd class="absolute right-3 top-1/2 -translate-y-1/2 rounded border border-themed bg-white px-1.5 py-0.5 text-xs text-muted dark:bg-gray-900">⌘ K</kbd></div></div>` +
      `</div>` +
      `<div class="flex items-center gap-2">` +
      `<button type="button" data-action="toggle-balance" aria-label="${t('appNav.toggleBalance')}" title="${t('appNav.toggleBalance')}" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800">${icon(
        ui.balanceHidden ? 'eye-off' : 'eye',
        { size: 18 }
      )}</button>` +
      langDropdown('tx-app-lang') +
      `<button type="button" data-action="toggle-dark" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800" aria-label="${t('common.theme')}">${icon(
        dark ? 'sun' : 'moon',
        { size: 18 }
      )}</button>` +
      `<div class="relative" id="tx-notif"><button type="button" data-action="toggle-menu" data-menu="#tx-notif-menu" class="relative flex h-10 w-10 items-center justify-center rounded-full border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800" aria-label="${t('appNav.notifications')}">${icon('bell', { size: 18 })}<span class="absolute top-1.5 right-1.5 flex h-2 w-2"><span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-error-400 opacity-75"></span><span class="relative inline-flex h-2 w-2 rounded-full bg-error-500"></span></span></button><div id="tx-notif-menu" class="surface-card absolute right-0 mt-3 w-80 rounded-xl border shadow-theme-lg hidden z-50"><div class="flex items-center justify-between border-b border-themed px-4 py-3"><p class="text-sm font-semibold text-heading">${t('appNav.notifications')}</p></div><ul class="max-h-72 divide-themed overflow-y-auto">${notifs}</ul></div></div>` +
      `<div class="relative" id="tx-profile"><button type="button" data-action="toggle-menu" data-menu="#tx-profile-menu" class="ml-1 flex items-center gap-3"><span class="hidden text-right lg:block"><span class="block text-sm font-medium text-heading">${
        (user && user.name) || 'Convidado'
      }</span><span class="block text-xs text-muted">${user && user.plan ? 'Plano ' + user.plan : '—'}</span></span><span class="flex h-10 w-10 items-center justify-center rounded-full bg-brand-500 font-semibold text-white">${initials}</span>${icon(
        'chevron-down',
        { size: 16, className: 'text-muted' }
      )}</button><div id="tx-profile-menu" class="surface-card absolute right-0 mt-3 w-56 rounded-xl border shadow-theme-lg hidden z-50"><div class="border-b border-themed px-4 py-3"><p class="text-sm font-medium text-heading">${
        (user && user.name) || 'Convidado'
      }</p><p class="text-xs text-muted">${(user && user.email) || ''}</p></div><ul class="py-1"><li><a href="app-configuracoes.html" class="flex items-center gap-2 px-4 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800">${icon('settings', { size: 16 })} ${t('appNav.settings')}</a></li></ul><div class="border-t border-themed py-1"><button type="button" data-action="logout" class="flex w-full items-center gap-2 px-4 py-2 text-sm text-error-600 hover:bg-error-50 dark:hover:bg-error-500/10">${icon('logout', { size: 16 })} ${t('appNav.logout')}</button></div></div></div>` +
      `</div></div>`
    );
  }

  function renderAppFooter() {
    const year = new Date().getFullYear();
    return (
      `<div class="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center"><p class="text-xs text-muted">© ${year} ${t('brand')}. ${t('landing.footer.rights')}</p><div class="flex items-center gap-4 text-xs text-muted"><a href="#" class="hover:text-brand-500">${t('landing.footer.docs')}</a><a href="#" class="hover:text-brand-500">${t('landing.footer.help')}</a></div></div>`
    );
  }

  // ============================================================
  // Cookie banner + toasts
  // ============================================================
  function renderCookieBanner() {
    const ui = UIState.get();
    if (!ui.showCookieBanner) return '';
    return (
      `<div class="surface-card fixed bottom-4 left-1/2 z-[90] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 rounded-2xl border p-5 shadow-theme-xl">` +
      `<div class="flex gap-3"><span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">${icon('cookie', { size: 20 })}</span>` +
      `<div class="flex-1"><p class="text-sm font-semibold text-heading">${t('cookie.title')}</p><p class="mt-1 text-xs text-muted">${t('cookie.desc')} <a href="#" class="text-brand-500 hover:underline">${t('cookie.policy')}</a></p>` +
      `<div class="mt-3 flex gap-2"><button type="button" data-action="accept-cookies" class="h-9 rounded-lg bg-brand-500 px-4 text-xs font-medium text-white hover:bg-brand-600">${t('cookie.accept')}</button><button type="button" data-action="decline-cookies" class="h-9 rounded-lg border border-themed px-4 text-xs font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">${t('cookie.decline')}</button></div></div></div></div>`
    );
  }
  function updateCookieBanner() {
    const el = document.getElementById('tx-cookie');
    if (el) el.innerHTML = renderCookieBanner();
  }

  const TOAST_STYLES = {
    success: { border: 'border-success-200 dark:border-success-500/30', icon: 'check-circle', color: 'text-success-500' },
    error: { border: 'border-error-200 dark:border-error-500/30', icon: 'x', color: 'text-error-500' },
    warning: { border: 'border-warning-200 dark:border-warning-500/30', icon: 'bell', color: 'text-warning-500' },
    info: { border: 'border-blue-light-200 dark:border-blue-light-500/30', icon: 'bell', color: 'text-blue-light-500' },
  };
  function notify(message, type, duration) {
    type = type || 'info';
    duration = duration || 4000;
    const s = TOAST_STYLES[type] || TOAST_STYLES.info;
    const stack = document.getElementById('tx-toast-stack');
    if (!stack) {
      console.log('[notify]', message);
      return;
    }
    const el = document.createElement('div');
    el.className = 'pointer-events-auto flex w-80 items-start gap-3 rounded-lg border bg-white p-4 shadow-theme-md dark:bg-gray-dark ' + s.border;
    el.innerHTML =
      '<span class="' + s.color + '">' + icon(s.icon, { size: 20 }) + '</span>' +
      '<div class="flex-1"><p class="text-sm font-medium text-heading">' + message + '</p></div>' +
      '<button type="button" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">' + icon('x', { size: 16 }) + '</button>';
    el.querySelector('button').addEventListener('click', () => el.remove());
    stack.appendChild(el);
    setTimeout(() => el.remove(), duration);
  }

  // ============================================================
  // DOM update helpers
  // ============================================================
  function updateNavbar() {
    const el = document.getElementById('tx-navbar');
    if (el) el.innerHTML = renderPublicNavbar();
  }
  function updateFooter() {
    const el = document.getElementById('tx-footer');
    if (el) el.innerHTML = renderPublicFooter();
  }
  function updateSidebar() {
    const el = document.getElementById('tx-sidebar');
    if (!el) return;
    el.style.width = UIState.get().sidebarCollapsed ? '90px' : '280px';
    el.innerHTML = renderSidebar();
  }
  function updateTopbar() {
    const el = document.getElementById('tx-topbar');
    if (el) el.innerHTML = renderTopbar();
  }
  function updateAppFooter() {
    const el = document.getElementById('tx-app-footer');
    if (el) el.innerHTML = renderAppFooter();
  }
  function updateSidebarMobile() {
    const el = document.getElementById('tx-sidebar');
    const overlay = document.getElementById('tx-sidebar-overlay');
    if (!el) return;
    const open = UIState.get().sidebarMobileOpen;
    el.classList.toggle('translate-x-0', open);
    el.classList.toggle('-translate-x-full', !open);
    if (overlay) overlay.classList.toggle('hidden', !open);
  }

  // ============================================================
  // Event delegation
  // ============================================================
  function closeAllMenus(except) {
    document.querySelectorAll('[id$="-menu"]').forEach((m) => {
      if (m !== except) m.classList.add('hidden');
    });
  }

  function handleClick(e) {
    const trigger = e.target.closest(
      '[data-action], [data-tab], [data-modal-close], [data-drawer-close], [data-page-prev], [data-page-next]'
    );
    if (!trigger || ((trigger.getAttribute('data-action') || '').indexOf('toggle-menu') === -1 && trigger.getAttribute('data-action') !== 'toggle-lang')) {
      closeAllMenus();
    }
    if (!trigger) return;

    if (trigger.hasAttribute('data-tab')) {
      const wrap = trigger.closest('[data-tabs]');
      if (wrap && typeof global.onTabChange === 'function') {
        global.onTabChange(Number(trigger.getAttribute('data-tab')), wrap);
      }
      return;
    }
    if (trigger.hasAttribute('data-modal-close')) {
      closeModal(trigger.closest('[data-modal]'));
      return;
    }
    if (trigger.hasAttribute('data-drawer-close')) {
      closeDrawer(trigger.closest('[data-drawer]'));
      return;
    }
    if (trigger.hasAttribute('data-page-prev') || trigger.hasAttribute('data-page-next')) {
      if (typeof global.onPageChange === 'function') global.onPageChange(trigger.hasAttribute('data-page-next') ? 1 : -1);
      return;
    }

    const action = trigger.getAttribute('data-action');
    switch (action) {
      case 'toggle-dark':
        UIState.toggleDarkMode();
        if (SHELL === 'public') updateNavbar();
        else if (SHELL === 'app') updateTopbar();
        if (typeof global.onThemeChange === 'function') setTimeout(global.onThemeChange, 50);
        break;
      case 'toggle-balance':
        UIState.toggleBalanceHidden();
        if (SHELL === 'app') updateTopbar();
        if (typeof global.renderPage === 'function') global.renderPage();
        break;
      case 'toggle-lang':
      case 'toggle-menu': {
        e.stopPropagation();
        const sel = trigger.getAttribute('data-menu');
        const menu = sel && document.querySelector(sel);
        closeAllMenus(menu);
        if (menu) menu.classList.toggle('hidden');
        break;
      }
      case 'set-lang':
        e.stopPropagation();
        closeAllMenus();
        if (global.I18n) global.I18n.setLang(trigger.getAttribute('data-lang'));
        break;
      case 'toggle-mobile-menu':
        document.getElementById('tx-mobile-menu') && document.getElementById('tx-mobile-menu').classList.toggle('hidden');
        break;
      case 'toggle-sidebar':
        UIState.toggleSidebar();
        updateSidebar();
        break;
      case 'toggle-sidebar-responsive':
        if (window.innerWidth < 1024) UIState.toggleSidebarMobile();
        else {
          UIState.toggleSidebar();
          updateSidebar();
        }
        break;
      case 'close-sidebar-mobile':
        UIState.toggleSidebarMobile(false);
        break;
      case 'logout':
        Auth.logout();
        window.location.href = 'login.html';
        break;
      case 'accept-cookies':
        UIState.acceptCookies();
        updateCookieBanner();
        break;
      case 'decline-cookies':
        UIState.declineCookies();
        updateCookieBanner();
        break;
      case 'open-cookie-banner':
        UIState.openCookieBanner();
        updateCookieBanner();
        break;
    }
  }

  // ============================================================
  // Shell builders + init
  // ============================================================
  function buildPublicShell(inner) {
    return (
      `<div class="flex min-h-screen flex-col" style="background-color:var(--tx-body-bg)">` +
      `<header id="tx-navbar" class="surface-header sticky top-0 z-40 border-b border-themed backdrop-blur"></header>` +
      `<main id="tx-main" class="flex-1">${inner}</main>` +
      `<footer id="tx-footer" class="border-t border-themed surface-card"></footer>` +
      `<div id="tx-cookie"></div>` +
      `<div id="tx-toast-stack" class="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-2"></div>` +
      `</div>`
    );
  }

  function buildAppShell(inner) {
    return (
      `<div class="flex h-screen overflow-hidden" style="background-color:var(--tx-body-bg)">` +
      `<aside id="tx-sidebar" class="surface-sidebar fixed left-0 top-0 z-50 flex h-screen flex-col overflow-y-hidden border-r px-4 transition-transform duration-300 -translate-x-full lg:static lg:translate-x-0" style="width:280px"></aside>` +
      `<div id="tx-sidebar-overlay" class="fixed inset-0 z-40 bg-gray-900/50 lg:hidden hidden" data-action="close-sidebar-mobile"></div>` +
      `<div class="relative flex flex-1 flex-col overflow-x-hidden overflow-y-auto">` +
      `<header id="tx-topbar" class="surface-header sticky top-0 z-30 flex w-full border-b"></header>` +
      `<main class="flex-1"><div class="mx-auto max-w-screen-2xl p-4 md:p-6 2xl:p-10">${inner}</div></main>` +
      `<footer id="tx-app-footer" class="surface-header border-t px-4 py-4 md:px-6 2xl:px-10"></footer>` +
      `</div>` +
      `<div id="tx-cookie"></div>` +
      `<div id="tx-toast-stack" class="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-2"></div>` +
      `</div>`
    );
  }

  function buildBlankShell(inner) {
    return inner + `<div id="tx-toast-stack" class="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-2"></div>`;
  }

  function init() {
    const app = document.getElementById('app');
    if (!app) return;

    if (SHELL === 'app' || document.body.getAttribute('data-guard') === 'true') {
      if (!Auth.requireAuth()) return;
    }

    const inner = app.innerHTML;
    if (SHELL === 'app') app.outerHTML = buildAppShell(inner);
    else if (SHELL === 'blank') app.outerHTML = buildBlankShell(inner);
    else app.outerHTML = buildPublicShell(inner);

    global.UIToast = notify;
    global.notify = notify;

    const renderChrome = () => {
      if (SHELL === 'public') {
        updateNavbar();
        updateFooter();
        updateCookieBanner();
      } else if (SHELL === 'app') {
        updateSidebar();
        updateTopbar();
        updateAppFooter();
        updateSidebarMobile();
        updateCookieBanner();
      }
    };
    renderChrome();

    document.addEventListener('i18n:changed', () => {
      renderChrome();
      if (typeof global.renderPage === 'function') global.renderPage();
    });

    UIState.subscribe(() => {
      if (SHELL === 'app') updateSidebarMobile();
    });

    document.addEventListener('click', handleClick);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAllMenus();
        document.querySelectorAll('[data-modal]:not(.hidden)').forEach((m) => m.classList.add('hidden'));
        document.querySelectorAll('[data-drawer]:not(.hidden)').forEach((m) => m.classList.add('hidden'));
        if (UIState.get().sidebarMobileOpen) UIState.toggleSidebarMobile(false);
      }
    });

    if (global.I18n) global.I18n.whenReady(() => typeof global.renderPage === 'function' && global.renderPage());
    else if (typeof global.renderPage === 'function') global.renderPage();
  }

  global.UI = {
    t,
    lang,
    fmt,
    fmtCompact,
    fmtDate,
    fmtDateTime,
    icon,
    notify,
    badge,
    statusPill,
    kpiCard,
    emptyState,
    breadcrumb,
    pageHeader,
    switchToggle,
    balanceCard,
    accountCard,
    creditCardVisual,
    transactionRow,
    categoryIcon,
    amountText,
    assetRow,
    stepIndicator,
    tabs,
    modal,
    openModal,
    closeModal,
    drawer,
    openDrawer,
    closeDrawer,
    pagination,
    chartTheme,
    renderSparklines,
  };
  global.Layout = { init, updateSidebar, updateTopbar, updateNavbar, updateFooter };

  if (document.getElementById('app')) init();
  else document.addEventListener('DOMContentLoaded', init);
})(window);
