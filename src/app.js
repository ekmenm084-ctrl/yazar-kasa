/* ==========================================================================
   AHLA Kasa - Main Application Controller (Step 1: Ana Sayfa / Kasa)
   ========================================================================== */

(function () {
  const DEFAULT_TABLE_COUNT = 60;
  const LOCAL_FALLBACK_KEY = 'ahla-kasa-desktop-v1';

  const DEFAULT_PRINTER_SETTINGS = {
    printerName: '', // '' = not selected / default Windows printer
    paperWidth: 80, // 80 | 58
    printWidthMm: 64, // actual printable width inside thermal head (64mm for 80mm roll, 44mm for 58mm roll)
    offsetLeftMm: 0, // optional left margin nudge in mm (0-10)
    darkModePrint: true, // extra-bold high-contrast thermal rendering (no faded/gray text)
    autoPrintOnSave: true,
    onlyNewItems: true,
    showLogo: true,
    showBrand: true,
    headerTitle: 'SİPARİŞ FİŞİ',
    showPrices: false,
    fontSize: 'normal', // normal | large
    copies: 1,
    footerNote: '',
    extraFeedLines: 1
  };

  const DEFAULT_SETTINGS = {
    brandTitle: 'AHLA',
    brandSubtitle: 'CHOCOLATE & BREW',
    tableCount: DEFAULT_TABLE_COUNT,
    defaultServiceType: 'Masada',
    confirmPayment: true,
    compactCards: false,
    startFullscreen: false,
    printer: structuredClone(DEFAULT_PRINTER_SETTINGS)
  };

  const DEFAULT_STATE = {
    theme: 'light',
    firstUsedAt: null, // ISO timestamp of first app usage (for 30-day monthly turnover unlock)
    nextTicketNo: 1,
    activeTable: 1,
    settings: structuredClone(DEFAULT_SETTINGS),
    categories: null, // populated from window.MENU_CATEGORIES on first boot
    menu: null, // populated from window.DEFAULT_MENU_ITEMS on first boot
    tables: {}, // { [tableNo]: { ticketNo, serviceType: 'Masada'|'Gel-Al', note, openedAt, items: [...] } }
    sales: [],
    days: []
  };

  let state = structuredClone(DEFAULT_STATE);
  let appInfo = { version: '0.1.0', dataPath: 'Yerel Tarayıcı Deposu' };
  let activeNav = 'pos'; // pos | tables | menu | eod | settings
  let activeCategory = 'all';
  let searchQuery = '';
  let tablesFilter = 'all'; // all | open | empty
  let tablesSearch = '';
  let selectedTableInGrid = 1;
  let menuFilterCat = 'all';
  let menuFilterStock = 'all'; // all | active | soldout
  let menuSearch = '';
  let menuDraft = null; // null = new product form, or draft object
  let menuDeleteConfirmId = null;
  let catDeleteConfirmId = null;
  let newCatIcon = 'sparkle';
  let eodTab = 'sales'; // sales | items | categories | monthly
  let eodPayFilter = 'all'; // all | Nakit | Kart
  let eodCloseNote = '';
  let eodCloseConfirm = false;
  let eodVoidConfirmIdx = null;
  let eodDayDeleteConfirmIdx = null;
  let resetMenuConfirm = false;
  let resetTodayConfirm = false;
  let settingsTab = 'general'; // general | printer
  let installedPrinters = [];
  let previewAsExtra = false;
  let editingNoteKey = null;
  let payConfirmMethod = null;
  let clearConfirm = false;
  let toastTimer = null;

  const $ = (id) => document.getElementById(id);

  // =========================================================================
  // SVG ICONS
  // =========================================================================
  const ICONS = {
    pos: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="14" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><path d="M8 20h8"/><path d="M12 18v2"/></svg>`,
    tables: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`,
    menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3v7a3 3 0 0 0 6 0V3"/><path d="M7 3v18"/><path d="M16 3v18"/><path d="M16 3a4 4 0 0 1 4 4v4a2 2 0 0 1-2 2h-2"/></svg>`,
    eod: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2v20l3-2 3 2 3-2 3 2 4-2V2z"/><line x1="8" y1="8" x2="16" y2="8"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="8" y1="16" x2="12" y2="16"/></svg>`,
    settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
    sun: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
    moon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`
  };

  const CAT_ICONS = {
    grid: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`,
    sparkle: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z"/></svg>`,
    waffle: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><path d="M8 5v14M16 5v14M5 8h14M5 16h14"/></svg>`,
    cake: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 14h16v6H4z"/><path d="M6 14c0-3 2-5 6-5s6 2 6 5"/><path d="M12 5v4"/></svg>`,
    coffee: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M17 8h1a4 4 0 0 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>`,
    mug: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M18 8h1a3 3 0 0 1 0 6h-1"/><path d="M4 8h14v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8z"/></svg>`,
    iced: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M7 7h10l-1.5 14h-7L7 7z"/><path d="M12 7l2-5"/></svg>`,
    shake: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M8 10h8l-1.5 11h-5L8 10z"/><path d="M7 10a5 5 0 0 1 10 0"/><path d="M12 5l2-3"/></svg>`,
    frozen: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1"/></svg>`,
    drink: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 4h12l-2 16H8L6 4z"/><path d="M7 9h10"/></svg>`,
    icecream: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M7 11a5 5 0 0 1 10 0"/><path d="M7 11l5 11 5-11"/></svg>`,
    sandwich: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 11l9-6 9 6"/><path d="M4 11h16v3H4z"/><path d="M4 17h16v3H4z"/></svg>`,
    plus: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>`
  };

  // =========================================================================
  // HELPERS
  // =========================================================================
  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatTL(num) {
    return Number(num || 0).toLocaleString('tr-TR') + ' ₺';
  }

  function normalizeTR(str) {
    return String(str || '')
      .toLocaleLowerCase('tr-TR')
      .replace(/ç/g, 'c')
      .replace(/ğ/g, 'g')
      .replace(/ı/g, 'i')
      .replace(/ö/g, 'o')
      .replace(/ş/g, 's')
      .replace(/ü/g, 'u')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function getActiveTicket() {
    return state.tables[state.activeTable] || null;
  }

  function getSettings() {
    if (!state.settings || typeof state.settings !== 'object') {
      state.settings = structuredClone(DEFAULT_SETTINGS);
    }
    return {
      ...DEFAULT_SETTINGS,
      ...state.settings,
      printer: {
        ...DEFAULT_PRINTER_SETTINGS,
        ...(state.settings.printer || {})
      }
    };
  }

  function getPrinterSettings() {
    return getSettings().printer;
  }

  function updatePrinterSetting(patch) {
    const s = getSettings();
    state.settings = {
      ...s,
      printer: { ...s.printer, ...patch }
    };
    persistState();
  }

  // =========================================================================
  // TERMAL SİPARİŞ FİŞİ OLUŞTURUCU & YAZDIRMA MOTORU
  // =========================================================================
  function getUnprintedItems(ticket) {
    if (!ticket || !ticket.items) return [];
    const delta = [];
    ticket.items.forEach((item) => {
      const printed = Number(item.printedQty) || 0;
      const diff = item.qty - printed;
      if (diff > 0) {
        delta.push({ ...item, qty: diff });
      }
    });
    return delta;
  }

  function buildOrderReceiptInnerHtml(payload, cfg) {
    const s = getSettings();
    const p = cfg || getPrinterSettings();
    const items = payload.items || [];
    const isExtra = !!payload.isExtra;
    const bannerText = isExtra
      ? 'EK SİPARİŞ FİŞİ'
      : (p.headerTitle || 'SİPARİŞ FİŞİ').trim().toLocaleUpperCase('tr-TR');
    const timeStr = payload.timeStr || new Date().toLocaleString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    const totalQty = items.reduce((a, i) => a + i.qty, 0);
    const totalPrice = items.reduce((a, i) => a + i.price * i.qty, 0);

    const logoSvg = p.showLogo
      ? `<div class="tr-center" style="margin:0 0 3px;">
           <svg width="24" height="32" viewBox="0 0 34 48" fill="none" stroke="#000000" stroke-width="3.8" stroke-linecap="round">
             <path d="M14 46C-2 32-2 16 14 2C30 16 30 32 21 44M21 2C35 14 35 32 25 42M14 13C7 22 7 30 12 36"/>
           </svg>
         </div>`
      : '';

    const brandHtml = p.showBrand
      ? `<div class="tr-center">
           <div class="tr-brand">${esc((s.brandTitle || 'AHLA').trim())}</div>
           ${s.brandSubtitle ? `<div class="tr-sub">${esc(s.brandSubtitle.trim())}</div>` : ''}
         </div>`
      : '';

    const itemsHtml = items
      .map((item) => {
        const label = item.variant ? `${item.name} (${item.variant})` : item.name;
        return `
          <div class="tr-item">
            <div class="tr-item-row">
              <span><span class="tr-qty">${item.qty}×</span> ${esc(label)}</span>
              ${p.showPrices ? `<span class="tr-item-price">${formatTL(item.price * item.qty)}</span>` : ''}
            </div>
            ${item.note ? `<div class="tr-item-note">* NOT: ${esc(item.note)}</div>` : ''}
          </div>`;
      })
      .join('');

    const feedBreaks = '<div style="height:' + (Number(p.extraFeedLines) || 0) * 10 + 'px;"></div>';
    const thermalClasses = [
      'thermal-receipt',
      p.fontSize === 'large' ? 'size-large' : '',
      p.darkModePrint !== false ? 'dark-thermal' : ''
    ]
      .filter(Boolean)
      .join(' ');

    return `
      <div class="${thermalClasses}">
        ${logoSvg}
        ${brandHtml}
        <div class="tr-banner">${esc(bannerText)}</div>
        <div class="tr-meta-hero">
          <span class="tr-table">MASA ${esc(payload.table)}</span>
          <span class="tr-service">${esc(payload.serviceType || 'Masada')}</span>
        </div>
        <div class="tr-meta-sub">
          <span>Adisyon #${esc(payload.ticketNo || 1)}</span>
          <span>${esc(timeStr)}</span>
        </div>
        ${payload.tableNote ? `<div class="tr-table-note">MASA NOTU: ${esc(payload.tableNote)}</div>` : ''}
        <hr class="tr-hr">
        ${itemsHtml}
        <hr class="tr-hr">
        <div class="tr-total-row">
          <span>TOPLAM: ${totalQty} ÜRÜN</span>
          ${p.showPrices ? `<span class="tr-item-price">${formatTL(totalPrice)}</span>` : ''}
        </div>
        ${p.footerNote ? `<div class="tr-footer">${esc(p.footerNote)}</div>` : ''}
        ${feedBreaks}
      </div>`;
  }

  function getEffectivePrintWidthMm(p) {
    const paper = Number(p.paperWidth) === 58 ? 58 : 80;
    const raw = Number(p.printWidthMm);
    if (Number.isFinite(raw) && raw >= 36 && raw <= paper) return raw;
    return paper === 58 ? 44 : 64;
  }

  function buildPrintableDocumentHtml(payload, cfg) {
    const p = cfg || getPrinterSettings();
    const widthMm = Number(p.paperWidth) === 58 ? 58 : 80;
    const printMm = getEffectivePrintWidthMm(p);
    const leftMm = Math.max(0, Math.min(12, Number(p.offsetLeftMm) || 0));
    const inner = buildOrderReceiptInnerHtml(payload, p);
    return `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<style>
  @page { margin: 0; }
  * { box-sizing: border-box; -webkit-font-smoothing: none !important; }
  html, body {
    margin: 0;
    padding: 0;
    width: ${widthMm}mm;
    height: auto !important;
    min-height: 0 !important;
    background: #ffffff;
    color: #000000;
    font-family: Arial, Helvetica, sans-serif;
    font-weight: 700;
  }
  .print-area {
    width: ${printMm}mm;
    margin: 0 0 0 ${leftMm}mm;
    padding: 0;
    overflow: hidden;
  }
  .thermal-receipt {
    padding: 0mm 1.5mm 2mm 1mm;
    margin: 0;
    font-size: ${widthMm === 58 ? '11px' : '12.5px'};
    line-height: 1.28;
    color: #000000;
    font-weight: 700;
  }
  .thermal-receipt.size-large { font-size: ${widthMm === 58 ? '13px' : '14.5px'}; }
  .thermal-receipt.dark-thermal { -webkit-text-stroke: 0.25px #000000; }
  .tr-center { text-align: center; }
  .tr-brand { font-size: 1.25em; font-weight: 900; letter-spacing: 0.14em; color: #000; }
  .tr-sub { font-size: 0.74em; font-weight: 700; letter-spacing: 0.1em; margin-top: 2px; color: #000; }
  .tr-banner { margin: 6px 0; padding: 4px 2px; text-align: center; font-weight: 900; font-size: 1.04em; letter-spacing: 0.05em; border-top: 2px solid #000; border-bottom: 2px solid #000; }
  .tr-meta-hero { display: flex; align-items: center; justify-content: space-between; gap: 4px; margin: 5px 0 3px; }
  .tr-table { font-size: 1.4em; font-weight: 900; white-space: nowrap; }
  .tr-service { padding: 2px 5px; border: 2px solid #000; border-radius: 3px; font-size: 0.8em; font-weight: 900; text-transform: uppercase; white-space: nowrap; flex-shrink: 0; }
  .tr-meta-sub { display: flex; justify-content: space-between; gap: 4px; font-size: 0.86em; font-weight: 700; margin-bottom: 5px; color: #000; }
  .tr-table-note { margin: 5px 0; padding: 4px 5px; border: 2px dashed #000; font-weight: 800; font-size: 0.9em; }
  .tr-hr { border: 0; border-top: 2px dashed #000; margin: 6px 0; }
  .tr-item { padding: 3px 0; }
  .tr-item-row { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; font-weight: 800; font-size: 1.04em; }
  .tr-item-price { white-space: nowrap; flex-shrink: 0; font-weight: 900; }
  .tr-qty { font-weight: 900; margin-right: 3px; }
  .tr-item-note { margin-top: 2px; padding-left: 10px; font-size: 0.92em; font-weight: 800; }
  .tr-total-row { display: flex; justify-content: space-between; gap: 6px; font-weight: 900; font-size: 1.04em; }
  .tr-footer { margin-top: 7px; text-align: center; font-size: 0.86em; font-weight: 700; color: #000; }
</style>
</head>
<body><div class="print-area">${inner}</div></body>
</html>`;
  }

  async function refreshInstalledPrinters() {
    if (window.kasaAPI && window.kasaAPI.listPrinters) {
      try {
        installedPrinters = await window.kasaAPI.listPrinters();
      } catch (_e) {
        installedPrinters = [];
      }
    }
    return installedPrinters;
  }

  async function printOrderSlip(payload, options = {}) {
    const p = getPrinterSettings();
    const html = buildPrintableDocumentHtml(payload, p);
    if (!window.kasaAPI || !window.kasaAPI.printReceipt) {
      showToast('Yazdırma sadece Windows masaüstü uygulamasında çalışır.');
      return { ok: false, noApi: true };
    }
    return await window.kasaAPI.printReceipt({
      deviceName: p.printerName || '',
      html,
      paperWidthMm: p.paperWidth,
      printWidthMm: getEffectivePrintWidthMm(p),
      offsetLeftMm: Math.max(0, Number(p.offsetLeftMm) || 0),
      copies: options.copies || p.copies || 1,
      silent: options.silent !== false
    });
  }

  function openReceiptPreviewModal(tableNo, forceFull = false) {
    const ticket = state.tables[tableNo];
    if (!ticket || !ticket.items || !ticket.items.length) {
      showToast('Bu masada yazdırılacak ürün yok.');
      return;
    }
    const p = getPrinterSettings();
    const unprinted = getUnprintedItems(ticket);
    const hasPreviouslyPrinted = ticket.items.some((i) => (Number(i.printedQty) || 0) > 0);
    const useDelta = !forceFull && p.onlyNewItems && hasPreviouslyPrinted && unprinted.length > 0;
    const itemsToPrint = useDelta ? unprinted : ticket.items;

    const payload = {
      table: tableNo,
      ticketNo: ticket.ticketNo,
      serviceType: ticket.serviceType,
      tableNote: ticket.note || '',
      items: itemsToPrint,
      isExtra: useDelta
    };

    openModal(`
      <div class="modal-head">
        <h3>Sipariş Fişi Önizleme — Masa ${tableNo}</h3>
        <button type="button" class="modal-close" data-close-modal>×</button>
      </div>
      <div class="receipt-preview-stage" style="max-height:54vh;">
        <div class="receipt-paper-frame ${Number(p.paperWidth) === 58 ? 'w58' : 'w80'}">
          ${buildOrderReceiptInnerHtml(payload, p)}
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;margin-top:14px;">
        <div style="font-size:12px;color:var(--ink-muted);text-align:center;">
          Yazıcı: <b>${esc(p.printerName || 'Varsayılan Windows Yazıcısı')}</b> &bull; Kağıt: <b>${p.paperWidth} mm</b>
        </div>
        <div class="detail-btn-row">
          ${
            hasPreviouslyPrinted && unprinted.length > 0
              ? `<button type="button" class="secondary-action-btn" data-manual-print="${tableNo}" data-print-mode="${useDelta ? 'full' : 'delta'}">
                   ${useDelta ? 'Tüm Siparişi Gör' : 'Sadece Yenileri Gör'}
                 </button>`
              : `<button type="button" class="secondary-action-btn" data-close-modal>Kapat</button>`
          }
          <button type="button" class="accent-action-btn" data-do-print-table="${tableNo}" data-print-delta="${useDelta ? '1' : '0'}">
            Fişi Yazdır
          </button>
        </div>
      </div>
    `);
  }

  function getTableCount() {
    const n = Number(getSettings().tableCount);
    return Number.isFinite(n) && n >= 1 ? Math.min(200, Math.round(n)) : DEFAULT_TABLE_COUNT;
  }

  function applyBranding() {
    const s = getSettings();
    const title = (s.brandTitle || 'AHLA').trim();
    const sub = (s.brandSubtitle || '').trim();
    if ($('brandTitleEl')) $('brandTitleEl').textContent = title;
    if ($('brandSubtitleEl')) $('brandSubtitleEl').textContent = sub;
    document.title = `${title} Kasa`;
    if (window.kasaAPI && window.kasaAPI.setTitle) {
      window.kasaAPI.setTitle(`${title} Kasa`);
    }
  }

  function ensureActiveTicket() {
    if (!state.tables[state.activeTable]) {
      state.tables[state.activeTable] = {
        ticketNo: state.nextTicketNo++,
        serviceType: getSettings().defaultServiceType || 'Masada',
        note: '',
        openedAt: new Date().toISOString(),
        items: []
      };
    }
    return state.tables[state.activeTable];
  }

  function formatElapsed(isoStr) {
    if (!isoStr) return '';
    const mins = Math.max(0, Math.floor((Date.now() - new Date(isoStr).getTime()) / 60000));
    if (mins < 1) return 'Az önce';
    if (mins < 60) return `${mins} dk`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m ? `${h} sa ${m} dk` : `${h} sa`;
  }

  function totalOpenAmount() {
    return Object.values(state.tables).reduce((acc, t) => acc + ticketSum(t), 0);
  }

  function ticketSum(ticket) {
    if (!ticket || !ticket.items) return 0;
    return ticket.items.reduce((acc, item) => acc + item.price * item.qty, 0);
  }

  function ticketItemCount(ticket) {
    if (!ticket || !ticket.items) return 0;
    return ticket.items.reduce((acc, item) => acc + item.qty, 0);
  }

  function openTablesCount() {
    return Object.values(state.tables).filter((t) => t && t.items && t.items.length > 0).length;
  }

  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  // =========================================================================
  // MENU DATA ACCESSORS (Backed by persisted state)
  // =========================================================================
  function getCategories() {
    return Array.isArray(state.categories) && state.categories.length
      ? state.categories
      : window.MENU_CATEGORIES;
  }

  function getMenuItems() {
    return Array.isArray(state.menu) ? state.menu : window.DEFAULT_MENU_ITEMS;
  }

  function getCategoryName(catId) {
    const found = getCategories().find((c) => c.id === catId);
    return found ? found.name : catId;
  }

  function getPriceLabel(item) {
    if (item.variants && item.variants.length) {
      const prices = item.variants.map((v) => Number(v.price)).filter((p) => p > 0);
      if (prices.length) {
        const min = Math.min(...prices);
        const max = Math.max(...prices);
        return min === max ? formatTL(min) : `${min.toLocaleString('tr-TR')} – ${max.toLocaleString('tr-TR')} ₺`;
      }
    }
    return formatTL(item.price);
  }

  const EMBLEM_PLACEHOLDER = `<div class="product-thumb-placeholder"><svg width="26" height="34" viewBox="0 0 34 48" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M14 46C-2 32-2 16 14 2C30 16 30 32 21 44M21 2C35 14 35 32 25 42M14 13C7 22 7 30 12 36"/></svg></div>`;

  function createEmptyDraft() {
    const cats = getCategories().filter((c) => c.id !== 'all');
    const defaultCat = menuFilterCat !== 'all' ? menuFilterCat : cats[0] ? cats[0].id : 'ahla-special';
    return {
      mode: 'new',
      id: '',
      name: '',
      price: '',
      desc: '',
      kcal: '',
      img: '',
      categories: [defaultCat],
      available: true,
      variants: []
    };
  }

  function createDraftFromItem(item) {
    return {
      mode: 'edit',
      id: item.id,
      name: item.name || '',
      price: item.price || '',
      desc: item.desc || '',
      kcal: item.kcal || '',
      img: item.img || '',
      categories: Array.isArray(item.categories) ? [...item.categories] : [],
      available: item.available !== false,
      variants: Array.isArray(item.variants) ? item.variants.map((v) => ({ ...v })) : []
    };
  }

  function slugifyTR(str) {
    return normalizeTR(str)
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'urun';
  }

  // =========================================================================
  // PERSISTENCE (Local JSON via Electron IPC, with localStorage fallback)
  // =========================================================================
  async function loadState() {
    try {
      let loaded = null;
      if (window.kasaAPI && window.kasaAPI.loadState) {
        loaded = await window.kasaAPI.loadState();
      } else {
        const raw = localStorage.getItem(LOCAL_FALLBACK_KEY);
        if (raw) loaded = JSON.parse(raw);
      }
      if (loaded && typeof loaded === 'object') {
        state = { ...structuredClone(DEFAULT_STATE), ...loaded };
      }
    } catch (err) {
      console.error('Durum yüklenemedi:', err);
    }

    // Seed categories, settings, firstUsedAt & menu into state on first launch so edits persist cleanly
    state.settings = { ...structuredClone(DEFAULT_SETTINGS), ...(state.settings || {}) };
    if (!state.firstUsedAt) {
      const archivedDates = (state.days || [])
        .map((d) => (d && d.closedAt ? new Date(d.closedAt).getTime() : NaN))
        .filter((t) => Number.isFinite(t));
      const earliest = archivedDates.length ? Math.min(...archivedDates) : Date.now();
      state.firstUsedAt = new Date(earliest).toISOString();
      persistState();
    }
    if (!Array.isArray(state.categories) || !state.categories.length) {
      state.categories = structuredClone(window.MENU_CATEGORIES);
    }
    if (!Array.isArray(state.menu)) {
      state.menu = structuredClone(window.DEFAULT_MENU_ITEMS).map((item) => ({
        available: true,
        ...item
      }));
    }

    if (window.kasaAPI && window.kasaAPI.getAppInfo) {
      try {
        appInfo = await window.kasaAPI.getAppInfo();
      } catch (_e) {}
    }
  }

  async function persistState() {
    try {
      if (window.kasaAPI && window.kasaAPI.saveState) {
        await window.kasaAPI.saveState(state);
      } else {
        localStorage.setItem(LOCAL_FALLBACK_KEY, JSON.stringify(state));
      }
    } catch (err) {
      console.error('Durum kaydedilemedi:', err);
    }
  }

  // =========================================================================
  // THEME & CLOCK
  // =========================================================================
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme || 'light');
    const isDark = state.theme === 'dark';
    $('themeIcon').innerHTML = isDark ? ICONS.sun : ICONS.moon;
    $('themeLabel').textContent = isDark ? 'Açık' : 'Koyu';
  }

  function updateClock() {
    const now = new Date();
    const formatted = now.toLocaleString('tr-TR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
    $('clockDisplay').textContent = formatted;

    const ticket = getActiveTicket();
    if (ticket && ticket.openedAt) {
      $('ticketTime').textContent = new Date(ticket.openedAt).toLocaleString('tr-TR', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      });
    } else {
      $('ticketTime').textContent = formatted;
    }
  }

  // =========================================================================
  // RENDERING
  // =========================================================================
  function renderNavRail() {
    const openCount = openTablesCount();
    const navItems = [
      { id: 'pos', label: 'Kasa', icon: ICONS.pos },
      { id: 'tables', label: 'Masalar', icon: ICONS.tables, badge: openCount || null },
      { id: 'menu', label: 'Menü', icon: ICONS.menu },
      { id: 'eod', label: 'Gün Sonu', icon: ICONS.eod },
      { id: 'settings', label: 'Ayarlar', icon: ICONS.settings }
    ];

    $('navRail').innerHTML = navItems
      .map(
        (item) => `
        <button type="button" class="nav-rail-btn ${activeNav === item.id ? 'active' : ''}" data-nav="${item.id}">
          ${item.icon}
          <span>${item.label}</span>
          ${item.badge ? `<span class="nav-badge">${item.badge}</span>` : ''}
        </button>`
      )
      .join('');
  }

  function countForCategory(catId) {
    const items = getMenuItems();
    if (catId === 'all') return items.length;
    return items.filter((item) => item.categories.includes(catId)).length;
  }

  function renderCategories() {
    const cats = getCategories();
    if (!cats.some((c) => c.id === activeCategory)) activeCategory = 'all';
    $('catTotalBadge').textContent = getMenuItems().length;
    $('categoriesList').innerHTML = cats
      .map((cat) => {
        const count = countForCategory(cat.id);
        const isActive = activeCategory === cat.id;
        return `
          <button type="button" class="cat-pill ${isActive ? 'active' : ''}" data-cat="${cat.id}">
            <span class="cat-icon-circle">${CAT_ICONS[cat.icon] || CAT_ICONS.grid}</span>
            <span class="cat-name">${esc(cat.name)}</span>
            <span class="cat-count">${count}</span>
          </button>`;
      })
      .join('');
  }

  function getFilteredItems() {
    const q = normalizeTR(searchQuery.trim());
    return getMenuItems().filter((item) => {
      const matchCat = activeCategory === 'all' || item.categories.includes(activeCategory);
      if (!matchCat) return false;
      if (!q) return true;
      return normalizeTR(item.name).includes(q) || normalizeTR(item.desc).includes(q);
    });
  }

  function getItemQtyInActiveTicket(itemId) {
    const ticket = getActiveTicket();
    if (!ticket || !ticket.items) return 0;
    return ticket.items
      .filter((x) => x.id === itemId)
      .reduce((acc, x) => acc + x.qty, 0);
  }

  function renderCatalog() {
    const items = getFilteredItems();
    const catObj = getCategories().find((c) => c.id === activeCategory);
    $('activeCategoryTitle').textContent = searchQuery.trim()
      ? `"${searchQuery.trim()}" için sonuçlar`
      : catObj
      ? catObj.name
      : 'Tüm Kategoriler';
    $('catalogCount').textContent = `${items.length} ürün`;

    if (!items.length) {
      $('productsGrid').innerHTML = `
        <div class="empty-catalog">
          <strong>Eşleşen ürün bulunamadı</strong>
          <span>Arama kelimesini değiştirin veya başka bir kategori seçin.</span>
        </div>`;
      return;
    }

    const compact = !!getSettings().compactCards;
    $('productsGrid').innerHTML = items
      .map((item) => {
        const qty = getItemQtyInActiveTicket(item.id);
        const soldOut = item.available === false;
        const priceLabel = getPriceLabel(item);
        const thumbHtml = item.img
          ? `<img class="product-thumb" src="${esc(item.img)}" alt="${esc(item.name)}" loading="lazy">`
          : EMBLEM_PLACEHOLDER;
        return `
          <article class="product-card ${compact ? 'compact' : ''} ${qty > 0 ? 'in-cart' : ''} ${soldOut ? 'sold-out' : ''}" data-add-id="${item.id}">
            <div class="product-thumb-wrap">
              ${thumbHtml}
              ${soldOut ? `<span class="product-sold-badge">Tükendi</span>` : ''}
              ${qty > 0 ? `<span class="product-qty-badge">${qty}</span>` : ''}
            </div>
            <div class="product-body">
              <div style="display:flex;align-items:center;gap:6px;">
                <h3 class="product-name" style="flex:1;">${esc(item.name)}</h3>
                ${compact && qty > 0 ? `<span class="product-qty-badge">${qty}</span>` : ''}
                ${compact && soldOut ? `<span class="menu-row-cat-tag" style="background:var(--danger);color:#fff8ee;">Tükendi</span>` : ''}
              </div>
              <p class="product-desc">${esc(item.desc || '')}</p>
              <div class="product-foot">
                <span class="product-price">${priceLabel}</span>
                <button type="button" class="product-view-btn" data-detail-id="${item.id}" ${soldOut ? 'disabled' : ''}>
                  ${item.variants && item.variants.length ? 'Seç' : 'Detay'}
                </button>
              </div>
            </div>
          </article>`;
      })
      .join('');
  }

  function renderTicket() {
    const ticket = getActiveTicket();
    const items = ticket ? ticket.items : [];
    const hasItems = items.length > 0;
    const total = ticketSum(ticket);
    const totalCount = ticketItemCount(ticket);

    $('chipTableText').textContent = `Masa ${state.activeTable}`;
    $('chipServiceText').textContent = ticket ? ticket.serviceType : getSettings().defaultServiceType || 'Masada';

    const statusBadge = $('ticketStatusBadge');
    statusBadge.textContent = hasItems ? 'AÇIK' : 'BOŞ';
    statusBadge.classList.toggle('open', hasItems);

    $('ticketNumber').textContent = ticket
      ? `Adisyon #${ticket.ticketNo}`
      : `Adisyon #${state.nextTicketNo}`;

    const clearBtn = $('chipClearBtn');
    clearBtn.classList.toggle('hidden', !hasItems);
    clearBtn.textContent = clearConfirm ? 'Emin misin?' : 'Temizle';

    if ($('ticketPrintBtn')) {
      $('ticketPrintBtn').classList.toggle('hidden', !hasItems);
    }

    const unprintedCount = ticket ? getUnprintedItems(ticket).reduce((a, i) => a + i.qty, 0) : 0;
    const pCfg = getPrinterSettings();
    $('ticketItemCount').textContent = `(${totalCount} ürün)`;
    $('subtotalValue').textContent = formatTL(total);
    $('totalValue').textContent = formatTL(total);
    $('saveTableBtn').disabled = !hasItems;
    $('saveTableBtn').textContent =
      pCfg.autoPrintOnSave && hasItems && unprintedCount > 0 ? 'Kaydet & Fiş' : 'Kaydet';
    $('checkoutBtn').disabled = !hasItems;

    if (!hasItems) {
      $('ticketItems').innerHTML = `
        <div class="ticket-empty">
          <div class="ticket-empty-icon">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M17 8h1a4 4 0 0 1 0 8h-1"/>
              <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/>
            </svg>
          </div>
          <p>Masa ${state.activeTable} için adisyon boş</p>
          <small>Sipariş eklemek için ortadan ürün kartlarına dokunun.</small>
        </div>`;
      return;
    }

    $('ticketItems').innerHTML = items
      .map((item) => {
        const displayName = item.variant ? `${item.name} (${item.variant})` : item.name;
        const newDiff = item.qty - (Number(item.printedQty) || 0);
        const newTag = newDiff > 0 && item.printedQty ? `<span class="item-new-dot">+${newDiff} yeni</span>` : '';
        const isEditingNote = editingNoteKey === item.key;
        const noteHtml = isEditingNote
          ? `<input type="text" class="item-note-input" data-note-input="${esc(item.key)}" value="${esc(item.note || '')}" placeholder="Örn: az şekerli, buzsuz, ekstra sos... (Enter)">`
          : `<button type="button" class="item-note-trigger ${item.note ? 'has-note' : ''}" data-note-open="${esc(item.key)}">
               ${item.note ? `Not: ${esc(item.note)}` : 'Ürün notu ekle'}
             </button>`;

        return `
          <div class="ticket-item-card">
            <div class="ticket-item-top">
              <div class="ticket-item-info">
                <div class="ticket-item-name">${esc(displayName)}${newTag}</div>
                <div class="ticket-item-prices">
                  ${formatTL(item.price)} &bull; <span class="line-total">${formatTL(item.price * item.qty)}</span>
                </div>
              </div>
              <div class="qty-stepper">
                <button type="button" class="qty-btn" data-qty-minus="${esc(item.key)}" aria-label="Azalt">−</button>
                <span class="qty-val">${item.qty}</span>
                <button type="button" class="qty-btn" data-qty-plus="${esc(item.key)}" aria-label="Artır">+</button>
              </div>
            </div>
            ${noteHtml}
          </div>`;
      })
      .join('');

    if (editingNoteKey) {
      const inp = document.querySelector(`[data-note-input="${CSS.escape(editingNoteKey)}"]`);
      if (inp) {
        inp.focus();
        inp.setSelectionRange(inp.value.length, inp.value.length);
      }
    }
  }

  function renderTablesStage() {
    const tableTotalCount = getTableCount();
    if (selectedTableInGrid > tableTotalCount) selectedTableInGrid = 1;
    const openCount = openTablesCount();
    const emptyCount = Math.max(0, tableTotalCount - openCount);
    const openTotal = totalOpenAmount();
    const q = normalizeTR(tablesSearch.trim());

    let tilesHtml = '';
    let visibleCount = 0;

    for (let i = 1; i <= tableTotalCount; i++) {
      const t = state.tables[i];
      const occupied = !!(t && t.items && t.items.length > 0);

      if (tablesFilter === 'open' && !occupied) continue;
      if (tablesFilter === 'empty' && occupied) continue;

      if (q) {
        const hay = normalizeTR(`masa ${i} ${t && t.note ? t.note : ''}`);
        if (!hay.includes(q)) continue;
      }

      visibleCount++;
      const isSelected = selectedTableInGrid === i;
      const total = occupied ? ticketSum(t) : 0;
      const count = occupied ? ticketItemCount(t) : 0;
      const elapsed = occupied ? formatElapsed(t.openedAt) : '';

      tilesHtml += `
        <button
          type="button"
          class="table-card ${occupied ? 'occupied' : ''} ${isSelected ? 'selected' : ''}"
          data-grid-table="${i}"
          data-grid-occupied="${occupied ? '1' : '0'}"
        >
          <div class="table-card-top">
            <span class="table-card-num">Masa ${i}</span>
            <span class="table-card-dot">${occupied ? 'AÇIK' : 'BOŞ'}</span>
          </div>
          ${occupied && t.note ? `<div class="table-card-note">${esc(t.note)}</div>` : ''}
          <div class="table-card-bottom">
            ${
              occupied
                ? `<div class="table-card-total">${formatTL(total)}</div>
                   <div class="table-card-meta">${count} ürün &bull; ${elapsed}</div>`
                : `<div class="table-card-empty-hint">Sipariş için tıkla</div>`
            }
          </div>
        </button>`;
    }

    if (!visibleCount) {
      tilesHtml = `
        <div class="empty-catalog">
          <strong>Eşleşen masa bulunamadı</strong>
          <span>Filtreyi değiştirin veya aramayı temizleyin.</span>
        </div>`;
    }

    // Selected table right detail card
    const selNum = selectedTableInGrid;
    const selTicket = state.tables[selNum];
    const selOccupied = !!(selTicket && selTicket.items && selTicket.items.length > 0);
    const selTotal = selOccupied ? ticketSum(selTicket) : 0;
    const selCount = selOccupied ? ticketItemCount(selTicket) : 0;

    const detailItemsHtml = selOccupied
      ? selTicket.items
          .map((item) => {
            const label = item.variant ? `${item.name} (${item.variant})` : item.name;
            return `
              <div class="detail-line">
                <div>
                  <div class="detail-line-name">${item.qty} × ${esc(label)}</div>
                  ${item.note ? `<div class="detail-line-note">Not: ${esc(item.note)}</div>` : ''}
                </div>
                <span class="detail-line-price">${formatTL(item.price * item.qty)}</span>
              </div>`;
          })
          .join('')
      : `
        <div class="ticket-empty">
          <div class="ticket-empty-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="4" width="18" height="16" rx="2"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
          </div>
          <p>Masa ${selNum} şu an boş</p>
          <small>Sipariş girmek için alttaki butona veya boş bir masaya tıklayın.</small>
        </div>`;

    $('tablesStage').innerHTML = `
      <div class="tables-main-panel">
        <div class="tables-toolbar">
          <div class="tables-title-block">
            <h2>Masalar</h2>
            <small>Boş masaya tıklayıp hemen sipariş girin, açık masayı inceleyip düzenleyin veya taşıyın.</small>
          </div>
          <div class="tables-kpi-row">
            <div class="kpi-pill accent">
              <span>Açık Masa</span>
              <strong>${openCount}</strong>
            </div>
            <div class="kpi-pill">
              <span>Boş Masa</span>
              <strong>${emptyCount}</strong>
            </div>
            <div class="kpi-pill">
              <span>Açık Toplam</span>
              <strong>${formatTL(openTotal)}</strong>
            </div>
          </div>
        </div>

        <div class="tables-controls">
          <div class="filter-tabs" role="tablist">
            <button type="button" class="filter-tab ${tablesFilter === 'all' ? 'active' : ''}" data-tfilter="all">Tümü (${tableTotalCount})</button>
            <button type="button" class="filter-tab ${tablesFilter === 'open' ? 'active' : ''}" data-tfilter="open">Açık (${openCount})</button>
            <button type="button" class="filter-tab ${tablesFilter === 'empty' ? 'active' : ''}" data-tfilter="empty">Boş (${emptyCount})</button>
          </div>
          <div class="tables-search-wrap">
            <svg class="tables-search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input type="text" id="tablesSearchInput" class="tables-search-input" value="${esc(tablesSearch)}" placeholder="Masa no veya not ara...">
          </div>
        </div>

        <div class="tables-grid">${tilesHtml}</div>
      </div>

      <aside class="table-detail-card">
        <div class="table-detail-head">
          <div>
            <h3>Masa ${selNum}</h3>
            <div class="table-detail-sub">
              ${
                selOccupied
                  ? `Adisyon #${selTicket.ticketNo} &bull; ${selTicket.serviceType} &bull; ${formatElapsed(selTicket.openedAt)}`
                  : 'Aktif adisyon yok'
              }
            </div>
          </div>
          <span class="ticket-status-badge ${selOccupied ? 'open' : ''}">${selOccupied ? 'AÇIK' : 'BOŞ'}</span>
        </div>

        ${
          selOccupied
            ? `<div class="table-note-box">
                 <label for="tableNoteInput">Masa Notu / Misafir</label>
                 <input type="text" id="tableNoteInput" class="table-note-input" data-table-note="${selNum}" value="${esc(selTicket.note || '')}" placeholder="Örn: Cam kenarı, bahçe, doğum günü...">
               </div>`
            : ''
        }

        <div class="table-detail-items">${detailItemsHtml}</div>

        <div class="table-detail-footer">
          <div class="table-detail-total-row">
            <span>Toplam (${selCount} ürün)</span>
            <strong>${formatTL(selTotal)}</strong>
          </div>

          <button type="button" class="primary-action-btn" style="margin-top:0;" data-open-in-pos="${selNum}">
            ${selOccupied ? 'Sipariş Ekle / Düzenle' : `Masa ${selNum} — Sipariş Gir`}
          </button>

          ${
            selOccupied
              ? `<div class="detail-btn-row">
                   <button type="button" class="secondary-action-btn" data-preview-receipt="${selNum}">Sipariş Fişi</button>
                   <button type="button" class="secondary-action-btn" data-move-table="${selNum}">Masa Taşı</button>
                 </div>
                 <button type="button" class="accent-action-btn" style="width:100%;" data-pay-table="${selNum}">Ödeme Al</button>`
              : ''
          }
        </div>
      </aside>
    `;
  }

  // =========================================================================
  // MENÜ YÖNETİMİ EKRANI RENDERING
  // =========================================================================
  function renderMenuStage() {
    const allItems = getMenuItems();
    const cats = getCategories();
    const realCats = cats.filter((c) => c.id !== 'all');
    if (!cats.some((c) => c.id === menuFilterCat)) menuFilterCat = 'all';
    if (!menuDraft) menuDraft = createEmptyDraft();

    const activeCount = allItems.filter((i) => i.available !== false).length;
    const soldOutCount = allItems.length - activeCount;

    const q = normalizeTR(menuSearch.trim());
    const filtered = allItems.filter((item) => {
      if (menuFilterCat !== 'all' && !item.categories.includes(menuFilterCat)) return false;
      if (menuFilterStock === 'active' && item.available === false) return false;
      if (menuFilterStock === 'soldout' && item.available !== false) return false;
      if (q) {
        const hay = normalizeTR(`${item.name} ${item.desc || ''}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const catChipsHtml = cats
      .map(
        (c) => `
        <button type="button" class="menu-cat-chip ${menuFilterCat === c.id ? 'active' : ''}" data-mcat="${c.id}">
          ${esc(c.name)} (${countForCategory(c.id)})
        </button>`
      )
      .join('');

    const rowsHtml = filtered.length
      ? filtered
          .map((item) => {
            const isSelected = menuDraft && menuDraft.mode === 'edit' && menuDraft.id === item.id;
            const soldOut = item.available === false;
            const isConfirmDel = menuDeleteConfirmId === item.id;
            const thumb = item.img
              ? `<img src="${esc(item.img)}" alt="${esc(item.name)}" loading="lazy">`
              : `<svg width="20" height="26" viewBox="0 0 34 48" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M14 46C-2 32-2 16 14 2C30 16 30 32 21 44M21 2C35 14 35 32 25 42M14 13C7 22 7 30 12 36"/></svg>`;
            const catTags = (item.categories || [])
              .map((cid) => `<span class="menu-row-cat-tag">${esc(getCategoryName(cid))}</span>`)
              .join('');

            return `
              <div class="menu-row ${isSelected ? 'selected' : ''} ${soldOut ? 'sold-out' : ''}" data-menu-edit="${item.id}">
                <div class="menu-row-thumb">${thumb}</div>
                <div class="menu-row-info">
                  <div class="menu-row-title-line">
                    <span class="menu-row-name">${esc(item.name)}</span>
                    ${catTags}
                  </div>
                  <div class="menu-row-desc">${esc(item.desc || 'Açıklama yok')}</div>
                </div>
                <div class="menu-row-right">
                  <span class="menu-row-price">${getPriceLabel(item)}</span>
                  <button
                    type="button"
                    class="stock-toggle-btn ${soldOut ? 'sold-out' : 'active-stock'}"
                    data-menu-toggle-stock="${item.id}"
                    title="Satış durumunu değiştir"
                  >
                    ${soldOut ? 'Tükendi' : 'Satışta'}
                  </button>
                  <button
                    type="button"
                    class="row-delete-btn ${isConfirmDel ? 'confirming' : ''}"
                    data-menu-delete="${item.id}"
                  >
                    ${isConfirmDel ? 'Emin misin?' : 'Sil'}
                  </button>
                </div>
              </div>`;
          })
          .join('')
      : `<div class="empty-catalog">
           <strong>Bu filtrede ürün bulunamadı</strong>
           <span>Aramayı temizleyin veya sağdaki panelden yeni ürün ekleyin.</span>
         </div>`;

    // Editor right panel
    const d = menuDraft;
    const isEdit = d.mode === 'edit';
    const previewHtml = d.img
      ? `<img src="${esc(d.img)}" alt="Önizleme">`
      : `<svg width="22" height="28" viewBox="0 0 34 48" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M14 46C-2 32-2 16 14 2C30 16 30 32 21 44M21 2C35 14 35 32 25 42M14 13C7 22 7 30 12 36"/></svg>`;

    const catPickerHtml = realCats
      .map((c) => {
        const picked = d.categories.includes(c.id);
        return `<button type="button" class="cat-select-pill ${picked ? 'picked' : ''}" data-draft-cat="${c.id}">${esc(c.name)}</button>`;
      })
      .join('');

    const variantsHtml = (d.variants || [])
      .map(
        (v, idx) => `
        <div class="variant-editor-row">
          <input type="text" class="form-input" data-draft-vlabel="${idx}" value="${esc(v.label || '')}" placeholder="Seçenek (ör. Sade)">
          <input type="number" min="1" class="form-input" data-draft-vprice="${idx}" value="${esc(v.price || '')}" placeholder="₺">
          <button type="button" class="icon-remove-btn" data-draft-vdel="${idx}" title="Seçeneği kaldır">×</button>
        </div>`
      )
      .join('');

    $('menuStage').innerHTML = `
      <div class="menu-main-panel">
        <div class="tables-toolbar">
          <div class="tables-title-block">
            <h2>Menü Yönetimi</h2>
            <small>Yeni ürün ekleyin, fiyat ve açıklamaları düzenleyin veya tükenen ürünleri tek tıkla kapatın.</small>
          </div>
          <div class="tables-kpi-row">
            <div class="kpi-pill accent">
              <span>Toplam Ürün</span>
              <strong>${allItems.length}</strong>
            </div>
            <div class="kpi-pill">
              <span>Satışta</span>
              <strong>${activeCount}</strong>
            </div>
            <div class="kpi-pill">
              <span>Tükendi</span>
              <strong>${soldOutCount}</strong>
            </div>
          </div>
        </div>

        <div class="tables-controls">
          <div class="filter-tabs">
            <button type="button" class="filter-tab ${menuFilterStock === 'all' ? 'active' : ''}" data-mstock="all">Tümü (${allItems.length})</button>
            <button type="button" class="filter-tab ${menuFilterStock === 'active' ? 'active' : ''}" data-mstock="active">Satışta (${activeCount})</button>
            <button type="button" class="filter-tab ${menuFilterStock === 'soldout' ? 'active' : ''}" data-mstock="soldout">Tükendi (${soldOutCount})</button>
          </div>
          <div class="menu-header-actions">
            <div class="tables-search-wrap" style="width:210px;">
              <svg class="tables-search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input type="text" id="menuSearchInput" class="tables-search-input" value="${esc(menuSearch)}" placeholder="Ürün ara...">
            </div>
            <button type="button" class="pill-btn" data-open-cat-mgr>Kategoriler</button>
            <button type="button" class="accent-action-btn" data-menu-new>+ Yeni Ürün</button>
          </div>
        </div>

        <div class="menu-cat-strip">${catChipsHtml}</div>
        <div class="menu-list">${rowsHtml}</div>
      </div>

      <aside class="menu-editor-card">
        <div class="table-detail-head">
          <div>
            <h3>${isEdit ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle'}</h3>
            <div class="table-detail-sub">${isEdit ? esc(d.name || 'Seçili ürün') : 'Bilgileri doldurup kaydedin'}</div>
          </div>
          ${isEdit ? `<button type="button" class="mini-pill-btn" data-menu-new>+ Yeni</button>` : `<span class="ticket-status-badge open">YENİ</span>`}
        </div>

        <form class="menu-editor-form" id="menuEditorForm">
          <div class="photo-picker-box">
            <div class="photo-preview">${previewHtml}</div>
            <div class="photo-picker-actions">
              <span style="font-size:12px;font-weight:700;color:var(--ink-muted);">Ürün Fotoğrafı</span>
              <div class="photo-picker-btns">
                <button type="button" class="mini-pill-btn" data-pick-photo>Fotoğraf Seç</button>
                ${d.img ? `<button type="button" class="mini-pill-btn" data-clear-photo>Kaldır</button>` : ''}
              </div>
            </div>
          </div>

          <div class="form-field">
            <label for="draftName">Ürün Adı *</label>
            <input type="text" id="draftName" class="form-input" data-draft-field="name" value="${esc(d.name)}" placeholder="Örn: San Sebastian Cheesecake" required>
          </div>

          <div class="form-row-2">
            <div class="form-field">
              <label for="draftPrice">Fiyat (₺) *</label>
              <input type="number" id="draftPrice" min="1" step="1" class="form-input" data-draft-field="price" value="${esc(d.price)}" placeholder="Örn: 240">
            </div>
            <div class="form-field">
              <label for="draftKcal">Kalori (Opsiyonel)</label>
              <input type="text" id="draftKcal" class="form-input" data-draft-field="kcal" value="${esc(d.kcal)}" placeholder="≈ 350 kcal">
            </div>
          </div>

          <div class="form-field">
            <label>Kategoriler * (Birden fazla seçilebilir)</label>
            <div class="cat-select-grid">${catPickerHtml}</div>
          </div>

          <div class="form-field">
            <label for="draftDesc">Açıklama</label>
            <textarea id="draftDesc" class="form-textarea" data-draft-field="desc" placeholder="İçindekiler veya kısa sunum açıklaması...">${esc(d.desc)}</textarea>
          </div>

          <div class="form-field">
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <label>Seçenekler / Varyantlar (Opsiyonel)</label>
              <button type="button" class="mini-pill-btn" data-draft-vadd>+ Seçenek</button>
            </div>
            <div class="variant-editor-list">${variantsHtml}</div>
          </div>

          <div class="form-field" style="flex-direction:row;align-items:center;justify-content:space-between;padding:8px 12px;border-radius:12px;background:var(--surface);border:1px solid var(--line);">
            <span style="font-size:13px;font-weight:700;">Kasa Satış Durumu</span>
            <button type="button" class="stock-toggle-btn ${d.available ? 'active-stock' : 'sold-out'}" data-draft-toggle-avail>
              ${d.available ? 'Satışta' : 'Tükendi'}
            </button>
          </div>
        </form>

        <div class="menu-editor-footer">
          <button type="button" class="primary-action-btn" style="margin-top:0;" data-draft-save>
            ${isEdit ? 'Değişiklikleri Kaydet' : 'Ürünü Menüye Ekle'}
          </button>
        </div>
      </aside>
    `;
  }

  function saveMenuDraft() {
    if (!menuDraft) return;
    const name = String(menuDraft.name || '').trim();
    if (!name) {
      showToast('Lütfen ürün adı girin.');
      return;
    }

    const cleanVariants = (menuDraft.variants || [])
      .map((v) => ({ label: String(v.label || '').trim(), price: Number(v.price) }))
      .filter((v) => v.label && v.price > 0);

    let price = Number(menuDraft.price);
    if (!(price > 0)) {
      if (cleanVariants.length) {
        price = Math.min(...cleanVariants.map((v) => v.price));
      } else {
        showToast('Lütfen geçerli bir fiyat girin.');
        return;
      }
    }

    if (!menuDraft.categories || !menuDraft.categories.length) {
      showToast('En az bir kategori seçmelisiniz.');
      return;
    }

    const items = getMenuItems();
    const record = {
      id: menuDraft.mode === 'edit' ? menuDraft.id : `${slugifyTR(name)}-${Date.now().toString(36).slice(-4)}`,
      name,
      price,
      categories: [...menuDraft.categories],
      desc: String(menuDraft.desc || '').trim(),
      kcal: String(menuDraft.kcal || '').trim(),
      img: menuDraft.img || '',
      available: menuDraft.available !== false
    };
    if (cleanVariants.length) record.variants = cleanVariants;

    if (menuDraft.mode === 'edit') {
      const idx = items.findIndex((x) => x.id === record.id);
      if (idx !== -1) items[idx] = record;
      showToast(`"${record.name}" güncellendi.`);
      menuDraft = createDraftFromItem(record);
    } else {
      items.unshift(record);
      showToast(`"${record.name}" menüye eklendi.`);
      menuDraft = createEmptyDraft();
    }

    state.menu = items;
    persistState();
    renderMenuStage();
  }

  function openCategoryManagerModal() {
    const realCats = getCategories().filter((c) => c.id !== 'all');
    const iconKeys = Object.keys(CAT_ICONS).filter((k) => k !== 'grid');

    openModal(`
      <div class="modal-head">
        <h3>Kategorileri Yönet</h3>
        <button type="button" class="modal-close" data-close-modal>×</button>
      </div>
      <div class="cat-mgr-list">
        ${realCats
          .map((c) => {
            const cnt = countForCategory(c.id);
            const confirming = catDeleteConfirmId === c.id;
            return `
              <div class="cat-mgr-row">
                <span class="cat-icon-circle">${CAT_ICONS[c.icon] || CAT_ICONS.sparkle}</span>
                <span class="cat-mgr-name">${esc(c.name)}</span>
                <span style="font-size:12px;color:var(--ink-muted);font-weight:700;">${cnt} ürün</span>
                <button type="button" class="row-delete-btn ${confirming ? 'confirming' : ''}" data-cat-delete="${c.id}">
                  ${confirming ? 'Emin misin?' : 'Sil'}
                </button>
              </div>`;
          })
          .join('')}
      </div>
      <div class="cat-mgr-add-form">
        <input type="text" id="newCatNameInput" class="form-input" placeholder="Yeni kategori adı (ör. Kahvaltı)">
        <button type="button" class="accent-action-btn" data-cat-add style="white-space:nowrap;">+ Ekle</button>
      </div>
      <div class="icon-picker-row">
        ${iconKeys
          .map(
            (k) => `<button type="button" class="icon-pick-btn ${newCatIcon === k ? 'picked' : ''}" data-pick-caticon="${k}" title="${k}">${CAT_ICONS[k]}</button>`
          )
          .join('')}
      </div>
    `);
  }

  // =========================================================================
  // GÜN SONU RAPORU HESAPLAMA VE RENDERING
  // =========================================================================
  function computeSalesStats(salesList) {
    const list = Array.isArray(salesList) ? salesList : [];
    let cash = 0;
    let card = 0;
    const itemMap = new Map();
    const catMap = new Map();
    const menuLookup = new Map(getMenuItems().map((m) => [m.id, m]));

    list.forEach((sale) => {
      const sTotal = Number(sale.total) || (sale.items || []).reduce((a, i) => a + i.price * i.qty, 0);
      if (sale.pay === 'Nakit') cash += sTotal;
      else card += sTotal;

      (sale.items || []).forEach((it) => {
        const label = it.variant ? `${it.name} (${it.variant})` : it.name;
        const lineTotal = it.price * it.qty;
        const prev = itemMap.get(label) || { name: label, qty: 0, total: 0 };
        prev.qty += it.qty;
        prev.total += lineTotal;
        itemMap.set(label, prev);

        const menuItem = menuLookup.get(it.id);
        const primaryCatId = menuItem && menuItem.categories && menuItem.categories[0] ? menuItem.categories[0] : 'diger';
        const catName = primaryCatId === 'diger' ? 'Diğer' : getCategoryName(primaryCatId);
        const cPrev = catMap.get(catName) || { name: catName, qty: 0, total: 0 };
        cPrev.qty += it.qty;
        cPrev.total += lineTotal;
        catMap.set(catName, cPrev);
      });
    });

    const total = cash + card;
    const count = list.length;
    const avg = count ? Math.round(total / count) : 0;
    const itemRows = [...itemMap.values()].sort((a, b) => b.total - a.total || b.qty - a.qty);
    const catRows = [...catMap.values()].sort((a, b) => b.total - a.total || b.qty - a.qty);

    return { cash, card, total, count, avg, itemRows, catRows };
  }

  function buildCsvReport(titleLabel, salesList, note = '') {
    const stats = computeSalesStats(salesList);
    const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [
      ['AHLA Kasa - Gün Sonu Raporu', titleLabel],
      ['Toplam Ciro (TL)', stats.total],
      ['Nakit (TL)', stats.cash],
      ['Kart (TL)', stats.card],
      ['Kapanan Adisyon', stats.count],
      ...(note ? [['Gün Sonu Notu', note]] : []),
      [],
      ['--- ADİSYONLAR ---'],
      ['Adisyon No', 'Saat', 'Masa', 'Servis', 'Ödeme', 'Ürünler', 'Tutar (TL)']
    ];

    (salesList || []).forEach((s) => {
      const timeStr = s.closedAt
        ? new Date(s.closedAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
        : '';
      const itemsStr = (s.items || [])
        .map((i) => `${i.qty}x ${i.variant ? `${i.name} (${i.variant})` : i.name}`)
        .join(', ');
      rows.push([`#${s.ticketNo || ''}`, timeStr, `Masa ${s.table}`, s.serviceType || 'Masada', s.pay, itemsStr, s.total]);
    });

    rows.push([], ['--- SATILAN ÜRÜNLER ---'], ['Ürün', 'Adet', 'Toplam Tutar (TL)']);
    stats.itemRows.forEach((r) => rows.push([r.name, r.qty, r.total]));

    return rows.map((r) => r.map(q).join(';')).join('\r\n');
  }

  async function exportReportCsv(titleLabel, salesList, note = '', fileSlug = 'gun-sonu') {
    const csv = buildCsvReport(titleLabel, salesList, note);
    const todaySlug = new Date().toISOString().slice(0, 10);
    const defaultName = `${fileSlug}-${todaySlug}.csv`;

    if (window.kasaAPI && window.kasaAPI.saveCsv) {
      const res = await window.kasaAPI.saveCsv({ defaultName, content: csv });
      if (res && !res.canceled) {
        showToast('Excel (CSV) raporu kaydedildi.');
      }
    } else {
      const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = defaultName;
      a.click();
      URL.revokeObjectURL(url);
      showToast('CSV raporu indirildi.');
    }
  }

  // =========================================================================
  // AYLIK CİRO HESAPLAMA (30 GÜN SONRA OTOMATİK AKTİF)
  // =========================================================================
  const MONTHLY_UNLOCK_DAYS = 30;

  function getDayTimestamp(dayObj) {
    if (dayObj && dayObj.closedAt) {
      const t = new Date(dayObj.closedAt).getTime();
      if (Number.isFinite(t)) return t;
    }
    const firstSale = dayObj && Array.isArray(dayObj.sales) && dayObj.sales[0];
    if (firstSale && firstSale.closedAt) {
      const t = new Date(firstSale.closedAt).getTime();
      if (Number.isFinite(t)) return t;
    }
    return Date.now();
  }

  function getMonthlyStatus() {
    const startIso = state.firstUsedAt || new Date().toISOString();
    const startMs = new Date(startIso).getTime();
    const elapsedDays = Number.isFinite(startMs)
      ? Math.max(0, Math.floor((Date.now() - startMs) / 86400000))
      : 0;
    const closedDayCount = (state.days || []).length;
    const unlocked = elapsedDays >= MONTHLY_UNLOCK_DAYS || closedDayCount >= MONTHLY_UNLOCK_DAYS;
    const progressDays = Math.min(MONTHLY_UNLOCK_DAYS, Math.max(elapsedDays, closedDayCount));
    const remainingDays = Math.max(0, MONTHLY_UNLOCK_DAYS - progressDays);
    const startDateLabel = Number.isFinite(startMs)
      ? new Date(startMs).toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' })
      : '';
    return {
      unlocked,
      elapsedDays,
      progressDays,
      remainingDays,
      startDateLabel,
      progressPct: Math.min(100, Math.round((progressDays / MONTHLY_UNLOCK_DAYS) * 100))
    };
  }

  function computeLast30DaysStats() {
    const cutoffMs = Date.now() - MONTHLY_UNLOCK_DAYS * 86400000;
    const combinedSales = [];
    let daysIncluded = 0;

    (state.days || []).forEach((d) => {
      const ts = getDayTimestamp(d);
      if (ts >= cutoffMs) {
        daysIncluded++;
        if (Array.isArray(d.sales)) combinedSales.push(...d.sales);
      }
    });

    if (Array.isArray(state.sales) && state.sales.length) {
      daysIncluded++;
      combinedSales.push(...state.sales);
    }

    const stats = computeSalesStats(combinedSales);
    const dailyAvg = daysIncluded ? Math.round(stats.total / daysIncluded) : 0;
    return { ...stats, daysIncluded, dailyAvg, sales: combinedSales };
  }

  function computeMonthlyBuckets() {
    const buckets = new Map();

    const addToBucket = (ts, salesList, dayKey) => {
      const dt = new Date(ts);
      const ym = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
      const label = dt.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
      const capLabel = label.charAt(0).toLocaleUpperCase('tr-TR') + label.slice(1);
      let b = buckets.get(ym);
      if (!b) {
        b = { ym, label: capLabel, sales: [], dayKeys: new Set() };
        buckets.set(ym, b);
      }
      if (Array.isArray(salesList) && salesList.length) {
        b.sales.push(...salesList);
        b.dayKeys.add(dayKey);
      }
    };

    (state.days || []).forEach((d, idx) => {
      const ts = getDayTimestamp(d);
      addToBucket(ts, d.sales || [], `day-${idx}`);
    });

    if (Array.isArray(state.sales) && state.sales.length) {
      addToBucket(Date.now(), state.sales, 'today');
    }

    return [...buckets.values()]
      .sort((a, b) => b.ym.localeCompare(a.ym))
      .map((b) => {
        const stats = computeSalesStats(b.sales);
        const dayCount = b.dayKeys.size;
        return {
          ym: b.ym,
          label: b.label,
          dayCount,
          sales: b.sales,
          ...stats,
          dailyAvg: dayCount ? Math.round(stats.total / dayCount) : 0
        };
      });
  }

  function renderEodStage() {
    const stats = computeSalesStats(state.sales);
    const cashPct = stats.total ? Math.round((stats.cash / stats.total) * 100) : 0;
    const cardPct = stats.total ? 100 - cashPct : 0;

    const monthlyStatus = getMonthlyStatus();
    if (!monthlyStatus.unlocked && eodTab === 'monthly') eodTab = 'sales';
    const last30 = monthlyStatus.unlocked ? computeLast30DaysStats() : null;
    const monthBuckets = monthlyStatus.unlocked ? computeMonthlyBuckets() : [];

    const monthlyBannerHtml = monthlyStatus.unlocked
      ? `<div class="monthly-banner unlocked">
           <div class="monthly-banner-left">
             <span class="monthly-banner-kicker">Aylık Toplam Ciro (Son 30 Gün)</span>
             <strong class="monthly-banner-amount">${formatTL(last30.total)}</strong>
             <span class="monthly-banner-sub">
               Nakit ${formatTL(last30.cash)} &bull; Kart ${formatTL(last30.card)} &bull; ${last30.count} adisyon &bull; Günlük ort. ${formatTL(last30.dailyAvg)}
             </span>
           </div>
           <div class="monthly-banner-right">
             <button type="button" class="mini-pill-btn" data-eod-tab="monthly">Aylık Özet</button>
             <button type="button" class="mini-pill-btn" data-eod-monthly-csv>Aylık CSV</button>
           </div>
         </div>`
      : `<div class="monthly-banner locked">
           <div class="monthly-banner-left">
             <span class="monthly-banner-kicker">Aylık Ciro &bull; 30. Günde Aktif Olur</span>
             <span class="monthly-banner-sub">
               Kullanım başlangıcı: <b>${esc(monthlyStatus.startDateLabel)}</b> &bull; Aylık toplam cironun görünmesine <b>${monthlyStatus.remainingDays} gün</b> kaldı.
             </span>
           </div>
           <div class="monthly-progress-wrap">
             <span class="monthly-progress-label">${monthlyStatus.progressDays} / ${MONTHLY_UNLOCK_DAYS} gün</span>
             <div class="monthly-progress-track">
               <div class="monthly-progress-fill" style="width:${monthlyStatus.progressPct}%"></div>
             </div>
           </div>
         </div>`;

    const openNums = Object.keys(state.tables).filter((k) => state.tables[k]?.items?.length > 0);
    const openTotal = totalOpenAmount();

    const openAlertHtml = openNums.length
      ? `<div class="open-tables-alert">
           <div>
             <strong>Açık Masalar (${openNums.length}):</strong> Masa ${openNums.join(', ')} &bull; Toplam <b>${formatTL(openTotal)}</b> (gün sonuna henüz dahil değil)
           </div>
           <button type="button" class="mini-pill-btn" data-nav="tables">Masalara Git</button>
         </div>`
      : '';

    // Build main tab list content
    let bodyHtml = '';
    if (eodTab === 'sales') {
      const indexedSales = (state.sales || [])
        .map((s, idx) => ({ s, idx }))
        .filter(({ s }) => eodPayFilter === 'all' || s.pay === eodPayFilter)
        .reverse();

      bodyHtml = indexedSales.length
        ? indexedSales
            .map(({ s, idx }) => {
              const timeStr = s.closedAt
                ? new Date(s.closedAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
                : '';
              const summary = (s.items || [])
                .map((i) => `${i.qty}× ${i.variant ? `${i.name} (${i.variant})` : i.name}`)
                .join(', ');
              const confirming = eodVoidConfirmIdx === idx;
              return `
                <div class="sale-row" data-sale-detail="${idx}">
                  <span class="sale-pay-badge ${s.pay === 'Nakit' ? 'cash' : 'card'}">${esc(s.pay)}</span>
                  <div class="sale-row-info">
                    <div class="sale-row-title">
                      <span>Masa ${s.table}</span>
                      <span class="menu-row-cat-tag">Adisyon #${s.ticketNo || idx + 1}</span>
                      <span class="menu-row-cat-tag">${esc(s.serviceType || 'Masada')}</span>
                      <span style="font-size:12px;color:var(--ink-muted);font-weight:600;">${timeStr}</span>
                    </div>
                    <div class="sale-row-items">${esc(summary)}</div>
                  </div>
                  <div class="sale-row-right">
                    <span class="sale-row-total">${formatTL(s.total)}</span>
                    <button type="button" class="row-delete-btn ${confirming ? 'confirming' : ''}" data-sale-void="${idx}">
                      ${confirming ? 'Emin misin?' : 'İptal'}
                    </button>
                  </div>
                </div>`;
            })
            .join('')
        : `<div class="empty-catalog">
             <strong>${eodPayFilter === 'all' ? 'Bugün henüz kapanan adisyon yok' : `${eodPayFilter} ile kapanan adisyon yok`}</strong>
             <span>Masalardan ödeme alındığında adisyonlar anında burada listelenir.</span>
           </div>`;
    } else if (eodTab === 'items') {
      const maxVal = stats.itemRows.length ? stats.itemRows[0].total : 1;
      bodyHtml = stats.itemRows.length
        ? stats.itemRows
            .map((r) => {
              const pct = Math.max(4, Math.round((r.total / maxVal) * 100));
              return `
                <div class="rank-row">
                  <div class="rank-row-top">
                    <span class="rank-row-name">${esc(r.name)}</span>
                    <div class="rank-row-stats">
                      <span class="rank-row-qty">${r.qty} adet</span>
                      <span style="color:var(--accent);">${formatTL(r.total)}</span>
                    </div>
                  </div>
                  <div class="rank-bar-track"><div class="rank-bar-fill" style="width:${pct}%"></div></div>
                </div>`;
            })
            .join('')
        : `<div class="empty-catalog"><strong>Henüz satılan ürün yok</strong><span>Ödeme alındığında ürün bazlı satış dağılımı oluşur.</span></div>`;
    } else if (eodTab === 'categories') {
      const maxCat = stats.catRows.length ? stats.catRows[0].total : 1;
      bodyHtml = stats.catRows.length
        ? stats.catRows
            .map((r) => {
              const pct = Math.max(4, Math.round((r.total / maxCat) * 100));
              return `
                <div class="rank-row">
                  <div class="rank-row-top">
                    <span class="rank-row-name">${esc(r.name)}</span>
                    <div class="rank-row-stats">
                      <span class="rank-row-qty">${r.qty} adet</span>
                      <span style="color:var(--accent);">${formatTL(r.total)}</span>
                    </div>
                  </div>
                  <div class="rank-bar-track"><div class="rank-bar-fill" style="width:${pct}%"></div></div>
                </div>`;
            })
            .join('')
        : `<div class="empty-catalog"><strong>Kategori verisi henüz yok</strong><span>Satış yapıldıkça kategori bazlı ciro burada görünür.</span></div>`;
    } else if (eodTab === 'monthly') {
      bodyHtml = monthBuckets.length
        ? monthBuckets
            .map(
              (m) => `
              <div class="month-bucket-row">
                <div>
                  <div class="month-bucket-title">${esc(m.label)}</div>
                  <div class="month-bucket-meta">
                    Nakit ${formatTL(m.cash)} &bull; Kart ${formatTL(m.card)} &bull; ${m.count} adisyon &bull; ${m.dayCount} gün (Ort. ${formatTL(m.dailyAvg)}/gün)
                  </div>
                </div>
                <div class="month-bucket-right">
                  <strong class="month-bucket-total">${formatTL(m.total)}</strong>
                  <button type="button" class="mini-pill-btn" data-month-bucket-csv="${esc(m.ym)}">CSV</button>
                </div>
              </div>`
            )
            .join('')
        : `<div class="empty-catalog"><strong>Henüz aylık satış kaydı yok</strong><span>Gün sonu kapatıldıkça aylık toplamlar burada birikir.</span></div>`;
    }

    // Archive days list (newest first)
    const daysIndexed = (state.days || []).map((d, idx) => ({ d, idx })).reverse();
    const archiveHtml = daysIndexed.length
      ? daysIndexed
          .map(({ d, idx }) => {
            const ds = computeSalesStats(d.sales);
            const delConf = eodDayDeleteConfirmIdx === idx;
            return `
              <div class="archive-day-card" data-day-detail="${idx}">
                <div class="archive-day-top">
                  <span class="archive-day-date">${esc(d.date)}</span>
                  <strong class="archive-day-total">${formatTL(ds.total)}</strong>
                </div>
                <div class="archive-day-meta">
                  <span>Nakit ${formatTL(ds.cash)} &bull; Kart ${formatTL(ds.card)}</span>
                  <span>${ds.count} adisyon</span>
                </div>
                ${d.note ? `<div class="archive-day-note">${esc(d.note)}</div>` : ''}
                <div style="display:flex;justify-content:flex-end;gap:6px;margin-top:2px;">
                  <button type="button" class="mini-pill-btn" data-day-csv="${idx}">CSV</button>
                  <button type="button" class="row-delete-btn ${delConf ? 'confirming' : ''}" data-day-delete="${idx}">
                    ${delConf ? 'Emin misin?' : 'Sil'}
                  </button>
                </div>
              </div>`;
          })
          .join('')
      : `<div class="ticket-empty" style="padding:20px 10px;">
           <p>Kapatılan gün yok</p>
           <small>Gün sonunda "Günü Kapat" dediğinizde kayıtlar burada arşivlenir.</small>
         </div>`;

    $('eodStage').innerHTML = `
      <div class="eod-main-panel">
        <div class="tables-toolbar">
          <div class="tables-title-block">
            <h2>Gün Sonu Raporu</h2>
            <small>Bugünün cirosu, Nakit/Kart dağılımı, ürün bazlı satışlar ve geçmiş gün arşivi.</small>
          </div>
          <div class="menu-header-actions">
            <button type="button" class="pill-btn" data-eod-csv ${!stats.count ? 'disabled style="opacity:.45;cursor:not-allowed;"' : ''}>
              Excel (CSV) İndir
            </button>
          </div>
        </div>

        <div class="eod-kpi-grid">
          <div class="eod-kpi-card primary">
            <span class="eod-kpi-label">Toplam Ciro</span>
            <strong class="eod-kpi-val">${formatTL(stats.total)}</strong>
            <span class="eod-kpi-sub">${stats.count} kapanan adisyon</span>
          </div>
          <div class="eod-kpi-card">
            <span class="eod-kpi-label">Nakit</span>
            <strong class="eod-kpi-val">${formatTL(stats.cash)}</strong>
            <span class="eod-kpi-sub">Pay: %${cashPct}</span>
          </div>
          <div class="eod-kpi-card">
            <span class="eod-kpi-label">Kart</span>
            <strong class="eod-kpi-val">${formatTL(stats.card)}</strong>
            <span class="eod-kpi-sub">Pay: %${cardPct}</span>
          </div>
          <div class="eod-kpi-card">
            <span class="eod-kpi-label">Ort. Adisyon</span>
            <strong class="eod-kpi-val">${formatTL(stats.avg)}</strong>
            <span class="eod-kpi-sub">${stats.itemRows.reduce((a, r) => a + r.qty, 0)} satılan ürün</span>
          </div>
        </div>

        <div class="split-bar-wrap">
          <div class="split-bar-labels">
            <span>Nakit %${cashPct} (${formatTL(stats.cash)})</span>
            <span>Kart %${cardPct} (${formatTL(stats.card)})</span>
          </div>
          <div class="split-bar-track">
            <div class="split-bar-cash" style="width:${cashPct}%"></div>
            <div class="split-bar-card" style="width:${cardPct}%"></div>
          </div>
        </div>

        ${monthlyBannerHtml}

        ${openAlertHtml}

        <div class="tables-controls">
          <div class="filter-tabs">
            <button type="button" class="filter-tab ${eodTab === 'sales' ? 'active' : ''}" data-eod-tab="sales">Adisyonlar (${stats.count})</button>
            <button type="button" class="filter-tab ${eodTab === 'items' ? 'active' : ''}" data-eod-tab="items">Satılan Ürünler (${stats.itemRows.length})</button>
            <button type="button" class="filter-tab ${eodTab === 'categories' ? 'active' : ''}" data-eod-tab="categories">Kategoriler (${stats.catRows.length})</button>
            ${
              monthlyStatus.unlocked
                ? `<button type="button" class="filter-tab ${eodTab === 'monthly' ? 'active' : ''}" data-eod-tab="monthly">Aylık Özet (${monthBuckets.length})</button>`
                : ''
            }
          </div>
          ${
            eodTab === 'sales'
              ? `<div class="filter-tabs">
                   <button type="button" class="filter-tab ${eodPayFilter === 'all' ? 'active' : ''}" data-eod-pay="all">Tümü</button>
                   <button type="button" class="filter-tab ${eodPayFilter === 'Nakit' ? 'active' : ''}" data-eod-pay="Nakit">Nakit</button>
                   <button type="button" class="filter-tab ${eodPayFilter === 'Kart' ? 'active' : ''}" data-eod-pay="Kart">Kart</button>
                 </div>`
              : ''
          }
        </div>

        <div class="eod-list">${bodyHtml}</div>
      </div>

      <aside class="eod-side-card">
        <div class="eod-close-box">
          <h3>Günü Kapat (Z-Raporu)</h3>
          <div class="eod-close-summary">
            <div><span>Nakit</span><strong>${formatTL(stats.cash)}</strong></div>
            <div><span>Kart</span><strong>${formatTL(stats.card)}</strong></div>
          </div>
          <input
            type="text"
            id="eodCloseNoteInput"
            class="form-input"
            value="${esc(eodCloseNote)}"
            placeholder="Opsiyonel gün sonu notu (ör. kasa sayımı tam)"
          >
          <button
            type="button"
            class="${eodCloseConfirm ? 'accent-action-btn' : 'primary-action-btn'}"
            style="margin-top:0;width:100%;"
            data-eod-close-day
            ${!stats.count ? 'disabled style="margin-top:0;width:100%;opacity:.42;cursor:not-allowed;"' : ''}
          >
            ${eodCloseConfirm ? 'Emin misin? Günü Kapatmak İçin Tekrar Dokun' : `Günü Kapat (${formatTL(stats.total)})`}
          </button>
        </div>

        <div class="eod-archive-wrap">
          <div class="eod-archive-head">
            <h3>Geçmiş Günler</h3>
            <span class="cat-total-badge">${(state.days || []).length}</span>
          </div>
          <div class="eod-archive-list">${archiveHtml}</div>
        </div>
      </aside>
    `;
  }

  function openSaleDetailModal(sale) {
    const timeStr = sale.closedAt
      ? new Date(sale.closedAt).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' })
      : '';
    openModal(`
      <div class="modal-head">
        <h3>Adisyon #${sale.ticketNo || ''} — Masa ${sale.table}</h3>
        <button type="button" class="modal-close" data-close-modal>×</button>
      </div>
      <div class="pay-summary">
        <div>
          <div style="font-weight:700;">${esc(sale.pay)} &bull; ${esc(sale.serviceType || 'Masada')}</div>
          <div style="font-size:12.5px;color:var(--ink-muted);">${timeStr}</div>
        </div>
        <strong>${formatTL(sale.total)}</strong>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${(sale.items || [])
          .map((i) => {
            const label = i.variant ? `${i.name} (${i.variant})` : i.name;
            return `
              <div class="detail-line">
                <div>
                  <div class="detail-line-name">${i.qty} × ${esc(label)}</div>
                  ${i.note ? `<div class="detail-line-note">Not: ${esc(i.note)}</div>` : ''}
                </div>
                <span class="detail-line-price">${formatTL(i.price * i.qty)}</span>
              </div>`;
          })
          .join('')}
      </div>
    `);
  }

  function openDayDetailModal(dayIdx) {
    const day = (state.days || [])[dayIdx];
    if (!day) return;
    const stats = computeSalesStats(day.sales);
    openModal(
      `
      <div class="modal-head">
        <h3>Gün Sonu Arşivi — ${esc(day.date)}</h3>
        <button type="button" class="modal-close" data-close-modal>×</button>
      </div>
      <div class="eod-kpi-grid" style="grid-template-columns:repeat(3,1fr);margin-bottom:12px;">
        <div class="eod-kpi-card primary">
          <span class="eod-kpi-label">Toplam</span>
          <strong class="eod-kpi-val">${formatTL(stats.total)}</strong>
          <span class="eod-kpi-sub">${stats.count} adisyon</span>
        </div>
        <div class="eod-kpi-card">
          <span class="eod-kpi-label">Nakit</span>
          <strong class="eod-kpi-val">${formatTL(stats.cash)}</strong>
        </div>
        <div class="eod-kpi-card">
          <span class="eod-kpi-label">Kart</span>
          <strong class="eod-kpi-val">${formatTL(stats.card)}</strong>
        </div>
      </div>
      ${day.note ? `<div class="archive-day-note" style="margin-bottom:12px;padding:8px 12px;font-size:13px;"><b>Not:</b> ${esc(day.note)}</div>` : ''}
      <h4 style="margin:10px 0 8px;">Satılan Ürünler</h4>
      <div style="display:flex;flex-direction:column;gap:6px;max-height:240px;overflow-y:auto;margin-bottom:14px;">
        ${stats.itemRows
          .map(
            (r) => `
            <div class="detail-line">
              <span class="detail-line-name">${esc(r.name)} (${r.qty} adet)</span>
              <span class="detail-line-price">${formatTL(r.total)}</span>
            </div>`
          )
          .join('')}
      </div>
      <button type="button" class="primary-action-btn" data-day-csv="${dayIdx}" style="margin-top:0;">
        Bu Günü Excel (CSV) Olarak İndir
      </button>
      `,
      true
    );
  }

  function closeBusinessDay() {
    if (!state.sales || !state.sales.length) return;
    if (!eodCloseConfirm) {
      eodCloseConfirm = true;
      renderEodStage();
      return;
    }
    const stats = computeSalesStats(state.sales);
    const dateLabel = new Date().toLocaleString('tr-TR', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });
    state.days = state.days || [];
    state.days.push({
      date: dateLabel,
      closedAt: new Date().toISOString(),
      note: eodCloseNote.trim(),
      sales: state.sales
    });
    state.sales = [];
    eodCloseNote = '';
    eodCloseConfirm = false;
    eodVoidConfirmIdx = null;
    persistState();
    renderEodStage();
    showToast(`Gün kapatıldı (${formatTL(stats.total)} arşivlendi).`);
  }

  // =========================================================================
  // AYARLAR EKRANI (SETTINGS STAGE: Genel & Veri + Fiş Yazıcısı & Şablon)
  // =========================================================================
  function renderSettingsStage() {
    const s = getSettings();
    const p = s.printer;
    const openCount = openTablesCount();
    const totalSalesToday = (state.sales || []).length;
    const archivedDays = (state.days || []).length;

    const topSubTabs = `
      <div class="tables-toolbar">
        <div class="tables-title-block">
          <h2>Uygulama Ayarları</h2>
          <small>${
            settingsTab === 'printer'
              ? 'Termal sipariş fişi yazıcısı bağlantısı, otomatik yazdırma ve canlı fiş tasarımı.'
              : 'İşletme bilgileri, masa sayısı, kasa tercihleri ve tam yedekleme yönetimi.'
          }</small>
        </div>
        <div class="filter-tabs">
          <button type="button" class="filter-tab ${settingsTab === 'general' ? 'active' : ''}" data-set-tab="general">Genel &amp; Veri</button>
          <button type="button" class="filter-tab ${settingsTab === 'printer' ? 'active' : ''}" data-set-tab="printer">Fiş Yazıcısı &amp; Şablon</button>
        </div>
      </div>`;

    if (settingsTab === 'printer') {
      const samplePayload = previewAsExtra
        ? {
            table: 5,
            ticketNo: 14,
            serviceType: 'Masada',
            tableNote: 'Cam kenarı',
            isExtra: true,
            items: [
              { name: 'Latte', variant: '', price: 187, qty: 1, note: 'Yulaf sütlü' },
              { name: 'Brownie', variant: '', price: 363, qty: 1, note: 'Sıcak servis' }
            ]
          }
        : {
            table: 5,
            ticketNo: 14,
            serviceType: 'Masada',
            tableNote: 'Cam kenarı',
            isExtra: false,
            items: [
              { name: 'Ahla', variant: '', price: 396, qty: 1, note: '' },
              { name: 'Latte', variant: '', price: 187, qty: 2, note: 'Az sütlü, ekstra sıcak' },
              { name: 'Kruvasan', variant: 'Meyveli & Çikolatalı', price: 418, qty: 1, note: '' }
            ]
          };

      const printerOptions = [
        `<option value="">Varsayılan Windows Yazıcısı</option>`,
        ...installedPrinters.map(
          (pr) =>
            `<option value="${esc(pr.name)}" ${p.printerName === pr.name ? 'selected' : ''}>${esc(pr.displayName)}${pr.isDefault ? ' (Varsayılan)' : ''}</option>`
        )
      ];
      if (p.printerName && !installedPrinters.some((pr) => pr.name === p.printerName)) {
        printerOptions.push(`<option value="${esc(p.printerName)}" selected>${esc(p.printerName)} (Kayıtlı)</option>`);
      }

      $('settingsStage').innerHTML = `
        <div class="settings-main-panel">
          ${topSubTabs}

          <div class="settings-scroll">
            <div class="settings-card">
              <div class="settings-card-head">
                <h3>Termal Fiş Yazıcısı Bağlantısı</h3>
                <small>USB, Ethernet (LAN) veya Bluetooth ile Windows'a kurulu tüm termal fiş yazıcıları desteklenir.</small>
              </div>

              <div class="printer-guide-box">
                <strong>Nasıl Bağlanır?</strong> Termal yazıcınızı bilgisayara takıp Windows sürücüsünü kurun; ardından aşağıdan <b>Yenile</b>'ye basıp yazıcınızı seçin ve <b>Test Fişi Yazdır</b> ile kontrol edin.
              </div>

              <div class="form-field">
                <label for="printerSelect">Windows Fiş Yazıcısı</label>
                <div style="display:flex;gap:8px;">
                  <select id="printerSelect" class="form-select" data-printer-select>${printerOptions.join('')}</select>
                  <button type="button" class="mini-pill-btn" style="white-space:nowrap;" data-printer-refresh>Yenile</button>
                </div>
              </div>

              <div class="setting-toggle-row">
                <div class="setting-toggle-info">
                  <strong>Kağıt Genişliği</strong>
                  <span>Standart kafe adisyon yazıcıları 80 mm, küçük cihazlar 58 mm kullanır.</span>
                </div>
                <div class="seg-switch">
                  <button type="button" class="seg-switch-btn ${Number(p.paperWidth) !== 58 ? 'active' : ''}" data-pnum="paperWidth" data-val="80">80 mm</button>
                  <button type="button" class="seg-switch-btn ${Number(p.paperWidth) === 58 ? 'active' : ''}" data-pnum="paperWidth" data-val="58">58 mm</button>
                </div>
              </div>

              <div class="setting-toggle-row">
                <div class="setting-toggle-info">
                  <strong>Baskı Alanı Genişliği (Sağ Kenar Ayarı)</strong>
                  <span>Sağ taraf kesiliyorsa azaltın (80 mm rulo için ideal: 62–68 mm, 58 mm için: 42–46 mm).</span>
                </div>
                <div class="mm-stepper">
                  <button type="button" class="qty-btn" data-pmm-delta="printWidthMm" data-delta="-2">−</button>
                  <span class="mm-stepper-val">${getEffectivePrintWidthMm(p)} mm</span>
                  <button type="button" class="qty-btn" data-pmm-delta="printWidthMm" data-delta="2">+</button>
                </div>
              </div>

              <div class="setting-toggle-row">
                <div class="setting-toggle-info">
                  <strong>Sol Kaydırma (Hizalama)</strong>
                  <span>Yazı sola çok yakınsa artırın, sağa kayıyorsa 0 mm yapın.</span>
                </div>
                <div class="mm-stepper">
                  <button type="button" class="qty-btn" data-pmm-delta="offsetLeftMm" data-delta="-1">−</button>
                  <span class="mm-stepper-val">${Math.max(0, Number(p.offsetLeftMm) || 0)} mm</span>
                  <button type="button" class="qty-btn" data-pmm-delta="offsetLeftMm" data-delta="1">+</button>
                </div>
              </div>

              <div class="setting-toggle-row">
                <div class="setting-toggle-info">
                  <strong>Koyu Termal Baskı (Silikliği Önle)</strong>
                  <span>Termal kafanın yazıları tam siyah ve kalın basması için yüksek kontrast uygular.</span>
                </div>
                <div class="seg-switch">
                  <button type="button" class="seg-switch-btn ${p.darkModePrint !== false ? 'active' : ''}" data-pbool="darkModePrint" data-val="true">Koyu Siyah</button>
                  <button type="button" class="seg-switch-btn ${p.darkModePrint === false ? 'active' : ''}" data-pbool="darkModePrint" data-val="false">Normal</button>
                </div>
              </div>

              <div class="setting-toggle-row">
                <div class="setting-toggle-info">
                  <strong>Kopya Sayısı</strong>
                  <span>Her sipariş yazdırıldığında kaç adet fiş çıkacağı.</span>
                </div>
                <div class="seg-switch">
                  <button type="button" class="seg-switch-btn ${Number(p.copies) !== 2 ? 'active' : ''}" data-pnum="copies" data-val="1">1 Kopya</button>
                  <button type="button" class="seg-switch-btn ${Number(p.copies) === 2 ? 'active' : ''}" data-pnum="copies" data-val="2">2 Kopya</button>
                </div>
              </div>
            </div>

            <div class="settings-card">
              <div class="settings-card-head">
                <h3>Otomatik Yazdırma Davranışı</h3>
                <small>Masaya sipariş girilip "Kaydet" butonuna basıldığında yazıcının davranışı.</small>
              </div>

              <div class="setting-toggle-row">
                <div class="setting-toggle-info">
                  <strong>Kaydet Deyince Otomatik Fiş Yazdır</strong>
                  <span>Sipariş kaydedildiği anda beklemeden mutfak/bar yazıcısına gönderir.</span>
                </div>
                <div class="seg-switch">
                  <button type="button" class="seg-switch-btn ${p.autoPrintOnSave ? 'active' : ''}" data-pbool="autoPrintOnSave" data-val="true">Açık</button>
                  <button type="button" class="seg-switch-btn ${!p.autoPrintOnSave ? 'active' : ''}" data-pbool="autoPrintOnSave" data-val="false">Manuel</button>
                </div>
              </div>

              <div class="setting-toggle-row">
                <div class="setting-toggle-info">
                  <strong>Ek Sipariş Modu</strong>
                  <span>Sonradan ürün eklendiğinde sadece yeni eklenenleri mi, tüm masayı mı yazdırsın?</span>
                </div>
                <div class="seg-switch">
                  <button type="button" class="seg-switch-btn ${p.onlyNewItems ? 'active' : ''}" data-pbool="onlyNewItems" data-val="true">Sadece Yeniler</button>
                  <button type="button" class="seg-switch-btn ${!p.onlyNewItems ? 'active' : ''}" data-pbool="onlyNewItems" data-val="false">Tüm Sipariş</button>
                </div>
              </div>
            </div>

            <div class="settings-card">
              <div class="settings-card-head">
                <h3>Fiş Şablonu &amp; Görünüm</h3>
                <small>Yaptığınız her değişiklik sağdaki canlı termal fiş önizlemesinde anında görünür.</small>
              </div>

              <div class="form-row-2">
                <div class="form-field">
                  <label for="pHeaderTitle">Fiş Başlığı</label>
                  <input type="text" id="pHeaderTitle" class="form-input" data-ptext="headerTitle" value="${esc(p.headerTitle)}" placeholder="SİPARİŞ FİŞİ">
                </div>
                <div class="form-field">
                  <label for="pFooterNote">Alt Not (Opsiyonel)</label>
                  <input type="text" id="pFooterNote" class="form-input" data-ptext="footerNote" value="${esc(p.footerNote)}" placeholder="Örn: Mutfak / Bar Hazırlık">
                </div>
              </div>

              <div class="setting-toggle-row">
                <div class="setting-toggle-info">
                  <strong>Üstte Logo ve Kafe Adı</strong>
                  <span>Fişin en üstünde amblem ve işletme adını gösterir.</span>
                </div>
                <div class="seg-switch">
                  <button type="button" class="seg-switch-btn ${p.showLogo ? 'active' : ''}" data-pbool="showLogo" data-val="true">Logo Açık</button>
                  <button type="button" class="seg-switch-btn ${!p.showLogo ? 'active' : ''}" data-pbool="showLogo" data-val="false">Gizli</button>
                </div>
              </div>

              <div class="setting-toggle-row">
                <div class="setting-toggle-info">
                  <strong>Sipariş Fişinde Fiyat Göster</strong>
                  <span>Mutfak hazırlık fişleri genelde fiyatsızdır; isterseniz açabilirsiniz.</span>
                </div>
                <div class="seg-switch">
                  <button type="button" class="seg-switch-btn ${!p.showPrices ? 'active' : ''}" data-pbool="showPrices" data-val="false">Gizli</button>
                  <button type="button" class="seg-switch-btn ${p.showPrices ? 'active' : ''}" data-pbool="showPrices" data-val="true">Göster</button>
                </div>
              </div>

              <div class="setting-toggle-row">
                <div class="setting-toggle-info">
                  <strong>Yazı Boyutu</strong>
                  <span>Mutfakta uzaktan rahat okumak için Büyük boyut seçilebilir.</span>
                </div>
                <div class="seg-switch">
                  <button type="button" class="seg-switch-btn ${p.fontSize !== 'large' ? 'active' : ''}" data-pstr="fontSize" data-val="normal">Normal</button>
                  <button type="button" class="seg-switch-btn ${p.fontSize === 'large' ? 'active' : ''}" data-pstr="fontSize" data-val="large">Büyük</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <aside class="settings-side-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <div class="settings-card-head">
              <h3>Canlı Fiş Önizleme</h3>
              <small>${p.paperWidth} mm kağıt &bull; ${getEffectivePrintWidthMm(p)} mm baskı alanı</small>
            </div>
            <div class="seg-switch">
              <button type="button" class="seg-switch-btn ${!previewAsExtra ? 'active' : ''}" data-preview-type="normal">İlk</button>
              <button type="button" class="seg-switch-btn ${previewAsExtra ? 'active' : ''}" data-preview-type="extra">Ek</button>
            </div>
          </div>

          <div class="receipt-preview-stage">
            <div class="receipt-paper-frame" style="width:${Math.round(getEffectivePrintWidthMm(p) * 3.78)}px;" id="liveReceiptPreview">
              ${buildOrderReceiptInnerHtml(samplePayload, p)}
            </div>
          </div>

          <button type="button" class="primary-action-btn" style="margin-top:0;" data-printer-test>
            Test Fişi Yazdır
          </button>
        </aside>
      `;
      return;
    }

    $('settingsStage').innerHTML = `
      <div class="settings-main-panel">
        ${topSubTabs}

        <div class="settings-scroll">
          <div class="settings-card">
            <div class="settings-card-head">
              <h3>İşletme &amp; Başlık</h3>
              <small>Üst çubukta ve pencere başlığında görünen marka adı.</small>
            </div>
            <div class="form-row-2">
              <div class="form-field">
                <label for="setBrandTitle">İşletme Adı</label>
                <input type="text" id="setBrandTitle" class="form-input" data-setting-text="brandTitle" value="${esc(s.brandTitle)}" placeholder="Örn: AHLA">
              </div>
              <div class="form-field">
                <label for="setBrandSub">Alt Başlık</label>
                <input type="text" id="setBrandSub" class="form-input" data-setting-text="brandSubtitle" value="${esc(s.brandSubtitle)}" placeholder="Örn: CHOCOLATE & BREW">
              </div>
            </div>
          </div>

          <div class="settings-card">
            <div class="settings-card-head">
              <h3>Masa &amp; Servis Ayarları</h3>
              <small>Kafedeki toplam masa sayısını ve yeni adisyon varsayılanlarını belirleyin.</small>
            </div>

            <div class="setting-toggle-row">
              <div class="setting-toggle-info">
                <strong>Toplam Masa Sayısı</strong>
                <span>Masalar ekranında ve masa seçicide gösterilecek masa adedi (1–200).</span>
              </div>
              <div style="display:flex;align-items:center;gap:8px;">
                <input type="number" id="setTableCount" min="1" max="200" class="form-input" style="width:90px;text-align:center;font-weight:700;" value="${getTableCount()}">
                <button type="button" class="mini-pill-btn" data-save-table-count>Uygula</button>
              </div>
            </div>

            <div class="setting-toggle-row">
              <div class="setting-toggle-info">
                <strong>Varsayılan Servis Tipi</strong>
                <span>Yeni açılan adisyonların başlangıç servis türü.</span>
              </div>
              <div class="seg-switch">
                <button type="button" class="seg-switch-btn ${s.defaultServiceType === 'Masada' ? 'active' : ''}" data-setting-val="defaultServiceType" data-val="Masada">Masada</button>
                <button type="button" class="seg-switch-btn ${s.defaultServiceType === 'Gel-Al' ? 'active' : ''}" data-setting-val="defaultServiceType" data-val="Gel-Al">Gel-Al</button>
              </div>
            </div>
          </div>

          <div class="settings-card">
            <div class="settings-card-head">
              <h3>Görünüm &amp; Kasa Tercihleri</h3>
              <small>Kasa hızı, kart düzeni ve ekran görünüm seçenekleri.</small>
            </div>

            <div class="setting-toggle-row">
              <div class="setting-toggle-info">
                <strong>Uygulama Teması</strong>
                <span>Karamel (Açık) veya Espresso (Koyu) renk teması.</span>
              </div>
              <div class="seg-switch">
                <button type="button" class="seg-switch-btn ${state.theme !== 'dark' ? 'active' : ''}" data-set-theme="light">Açık (Karamel)</button>
                <button type="button" class="seg-switch-btn ${state.theme === 'dark' ? 'active' : ''}" data-set-theme="dark">Koyu (Espresso)</button>
              </div>
            </div>

            <div class="setting-toggle-row">
              <div class="setting-toggle-info">
                <strong>Kasa Ürün Kartı Görünümü</strong>
                <span>Fotoğraflı standart kartlar veya daha fazla ürün sığdıran hızlı sade görünüm.</span>
              </div>
              <div class="seg-switch">
                <button type="button" class="seg-switch-btn ${!s.compactCards ? 'active' : ''}" data-setting-bool="compactCards" data-val="false">Fotoğraflı</button>
                <button type="button" class="seg-switch-btn ${s.compactCards ? 'active' : ''}" data-setting-bool="compactCards" data-val="true">Sade Hızlı</button>
              </div>
            </div>

            <div class="setting-toggle-row">
              <div class="setting-toggle-info">
                <strong>Ödeme Alırken Çift Dokunuş Onayı</strong>
                <span>Yanlışlıkla hesap kapatmayı önlemek için ikinci dokunuşta onay ister.</span>
              </div>
              <div class="seg-switch">
                <button type="button" class="seg-switch-btn ${s.confirmPayment ? 'active' : ''}" data-setting-bool="confirmPayment" data-val="true">Açık</button>
                <button type="button" class="seg-switch-btn ${!s.confirmPayment ? 'active' : ''}" data-setting-bool="confirmPayment" data-val="false">Tek Tık</button>
              </div>
            </div>

            <div class="setting-toggle-row">
              <div class="setting-toggle-info">
                <strong>Açılışta Tam Ekran Başlat</strong>
                <span>Uygulama açıldığında doğrudan tam ekran kasa moduna geçer.</span>
              </div>
              <div class="seg-switch">
                <button type="button" class="seg-switch-btn ${s.startFullscreen ? 'active' : ''}" data-setting-bool="startFullscreen" data-val="true">Açık</button>
                <button type="button" class="seg-switch-btn ${!s.startFullscreen ? 'active' : ''}" data-setting-bool="startFullscreen" data-val="false">Kapalı</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <aside class="settings-side-card">
        <div class="settings-card-head">
          <h3>Yerel Veri &amp; Yedekleme</h3>
          <small>Harici veritabanı olmadan tüm kayıtlar bu bilgisayarda saklanır.</small>
        </div>

        <div class="data-stats-grid">
          <div class="data-stat-tile"><span>Kayıtlı Ürün</span><strong>${getMenuItems().length}</strong></div>
          <div class="data-stat-tile"><span>Açık Masa</span><strong>${openCount}</strong></div>
          <div class="data-stat-tile"><span>Bugünkü Adisyon</span><strong>${totalSalesToday}</strong></div>
          <div class="data-stat-tile"><span>Arşivlenen Gün</span><strong>${archivedDays}</strong></div>
        </div>

        <div>
          <span style="display:block;font-size:11.5px;font-weight:700;color:var(--ink-muted);margin-bottom:5px;">Yerel Veri Dosyası</span>
          <div class="data-path-box">${esc(appInfo.dataPath || 'Yerel depolama')}</div>
        </div>

        <button type="button" class="secondary-action-btn" data-open-data-folder>Veri Klasörünü Aç</button>

        <div style="display:flex;flex-direction:column;gap:8px;padding-top:10px;border-top:1px solid var(--line);">
          <button type="button" class="primary-action-btn" style="margin-top:0;" data-backup-export>Tam Yedek Al (.json)</button>
          <button type="button" class="secondary-action-btn" data-backup-import>Yedekten Geri Yükle (.json)</button>
        </div>

        <div class="danger-zone-card">
          <h4>Sıfırlama İşlemleri</h4>
          <button type="button" class="danger-action-btn ${resetTodayConfirm ? 'confirming' : ''}" data-reset-today>
            ${resetTodayConfirm ? 'Emin misin? Tekrar dokun' : 'Açık Masaları ve Bugünün Satışlarını Temizle'}
          </button>
          <button type="button" class="danger-action-btn ${resetMenuConfirm ? 'confirming' : ''}" data-reset-menu>
            ${resetMenuConfirm ? 'Emin misin? Tekrar dokun' : 'Menüyü Varsayılana (97 Ürün) Sıfırla'}
          </button>
        </div>
      </aside>
    `;
  }

  function renderStageVisibility() {
    const isPos = activeNav === 'pos';
    const isTables = activeNav === 'tables';
    const isMenu = activeNav === 'menu';
    const isEod = activeNav === 'eod';
    const isSettings = activeNav === 'settings';
    $('mainStage').classList.toggle('hidden', !isPos);
    $('tablesStage').classList.toggle('hidden', !isTables);
    $('menuStage').classList.toggle('hidden', !isMenu);
    $('eodStage').classList.toggle('hidden', !isEod);
    $('settingsStage').classList.toggle('hidden', !isSettings);

    if (isTables) {
      renderTablesStage();
    } else if (isMenu) {
      renderMenuStage();
    } else if (isEod) {
      renderEodStage();
    } else if (isSettings) {
      renderSettingsStage();
    }
  }

  function renderAll() {
    renderNavRail();
    renderStageVisibility();
    if (activeNav === 'pos') {
      renderCategories();
      renderCatalog();
      renderTicket();
    }
    updateClock();
  }

  // =========================================================================
  // TICKET ACTIONS
  // =========================================================================
  function addProductToTicket(item, variantObj = null, note = '') {
    clearConfirm = false;
    const ticket = ensureActiveTicket();
    const price = variantObj ? variantObj.price : item.price;
    const variant = variantObj ? variantObj.label : '';
    const key = `${item.id}::${variant}`;

    const existing = ticket.items.find((x) => x.key === key);
    if (existing) {
      existing.qty += 1;
      if (note) existing.note = note;
    } else {
      ticket.items.push({
        key,
        id: item.id,
        name: item.name,
        variant,
        price,
        qty: 1,
        note
      });
    }

    persistState();
    renderNavRail();
    renderCatalog();
    renderTicket();
  }

  function changeItemQty(key, delta) {
    clearConfirm = false;
    const ticket = getActiveTicket();
    if (!ticket) return;
    const idx = ticket.items.findIndex((x) => x.key === key);
    if (idx === -1) return;

    ticket.items[idx].qty += delta;
    if (ticket.items[idx].qty <= 0) {
      ticket.items.splice(idx, 1);
      if (editingNoteKey === key) editingNoteKey = null;
    } else if ((Number(ticket.items[idx].printedQty) || 0) > ticket.items[idx].qty) {
      ticket.items[idx].printedQty = ticket.items[idx].qty;
    }

    if (ticket.items.length === 0) {
      delete state.tables[state.activeTable];
    }

    persistState();
    renderNavRail();
    renderCatalog();
    renderTicket();
  }

  function saveItemNote(key, value) {
    const ticket = getActiveTicket();
    if (ticket) {
      const target = ticket.items.find((x) => x.key === key);
      if (target) target.note = value.trim();
      persistState();
    }
    editingNoteKey = null;
    renderTicket();
  }

  function toggleServiceType() {
    const ticket = ensureActiveTicket();
    ticket.serviceType = ticket.serviceType === 'Masada' ? 'Gel-Al' : 'Masada';
    persistState();
    renderTicket();
  }

  function openTableInPos(tableNo) {
    state.activeTable = Number(tableNo);
    selectedTableInGrid = state.activeTable;
    activeNav = 'pos';
    clearConfirm = false;
    editingNoteKey = null;
    persistState();
    renderAll();
  }

  async function saveTableAndReturn() {
    const ticket = getActiveTicket();
    if (!ticket || !ticket.items || !ticket.items.length) return;
    const savedTable = state.activeTable;
    const total = ticketSum(ticket);
    const p = getPrinterSettings();

    let printMsg = '';
    if (p.autoPrintOnSave) {
      const hasPreviouslyPrinted = ticket.items.some((i) => (Number(i.printedQty) || 0) > 0);
      const unprinted = getUnprintedItems(ticket);
      const useDelta = p.onlyNewItems && hasPreviouslyPrinted;
      const itemsToPrint = useDelta ? unprinted : ticket.items;

      if (itemsToPrint.length > 0) {
        if (p.printerName) {
          const payload = {
            table: savedTable,
            ticketNo: ticket.ticketNo,
            serviceType: ticket.serviceType,
            tableNote: ticket.note || '',
            items: itemsToPrint,
            isExtra: useDelta
          };
          const res = await printOrderSlip(payload);
          if (res && res.ok) {
            ticket.items.forEach((i) => {
              i.printedQty = i.qty;
            });
            printMsg = useDelta ? ' • Ek sipariş fişi yazdırıldı' : ' • Sipariş fişi yazdırıldı';
          } else {
            printMsg = ' • Yazıcıya ulaşılamadı';
          }
        } else {
          // Mark printedQty even when printer isn't picked yet? No, keep unprinted so once printer is picked it's ready, and inform clearly
          printMsg = ' • Yazıcı seçilmedi (Ayarlar > Fiş Yazıcısı)';
        }
      }
    }

    selectedTableInGrid = savedTable;
    clearConfirm = false;
    editingNoteKey = null;
    persistState();
    activeNav = 'tables';
    renderAll();
    showToast(`Masa ${savedTable} kaydedildi (${formatTL(total)})${printMsg}`);
  }

  function moveOrMergeTable(fromTable, toTable) {
    if (fromTable === toTable) return;
    const src = state.tables[fromTable];
    if (!src || !src.items || !src.items.length) return;

    const dst = state.tables[toTable];
    if (!dst || !dst.items || !dst.items.length) {
      state.tables[toTable] = src;
      delete state.tables[fromTable];
      showToast(`Masa ${fromTable} → Masa ${toTable} taşındı.`);
    } else {
      // Merge items into destination table
      src.items.forEach((item) => {
        const existing = dst.items.find((x) => x.key === item.key && (x.note || '') === (item.note || ''));
        if (existing) {
          existing.qty += item.qty;
        } else {
          dst.items.push({ ...item });
        }
      });
      if (src.note && !dst.note) dst.note = src.note;
      delete state.tables[fromTable];
      showToast(`Masa ${fromTable}, Masa ${toTable} ile birleştirildi.`);
    }

    state.activeTable = toTable;
    selectedTableInGrid = toTable;
    persistState();
    closeModal();
    renderAll();
  }

  function openMoveTableModal(fromTable) {
    const count = getTableCount();
    let tiles = '';
    for (let i = 1; i <= count; i++) {
      if (i === fromTable) continue;
      const t = state.tables[i];
      const occupied = !!(t && t.items && t.items.length > 0);
      tiles += `
        <button type="button" class="table-tile ${occupied ? 'occupied' : ''}" data-move-from="${fromTable}" data-move-to="${i}">
          <span>${i}</span>
          <small>${occupied ? 'Birleştir' : 'Taşı'}</small>
        </button>`;
    }

    openModal(
      `
      <div class="modal-head">
        <h3>Masa ${fromTable} — Taşı veya Birleştir</h3>
        <button type="button" class="modal-close" data-close-modal>×</button>
      </div>
      <p style="margin:0 0 12px;font-size:13px;color:var(--ink-muted);">Boş bir masa seçerseniz adisyon taşınır; açık bir masa seçerseniz iki adisyon birleştirilir.</p>
      <div class="table-picker-grid">${tiles}</div>
      `,
      true
    );
  }

  function clearActiveTicket() {
    if (!clearConfirm) {
      clearConfirm = true;
      renderTicket();
      return;
    }
    clearConfirm = false;
    editingNoteKey = null;
    delete state.tables[state.activeTable];
    persistState();
    renderNavRail();
    renderCatalog();
    renderTicket();
    showToast(`Masa ${state.activeTable} adisyonu temizlendi.`);
  }

  // =========================================================================
  // MODALS
  // =========================================================================
  function openModal(html, wide = false) {
    const content = $('modalContent');
    content.className = 'modal-card' + (wide ? ' wide' : '');
    content.innerHTML = html;
    $('modalBackdrop').classList.remove('hidden');
  }

  function closeModal() {
    payConfirmMethod = null;
    $('modalBackdrop').classList.add('hidden');
    $('modalContent').innerHTML = '';
  }

  function openVariantOrDetailModal(item) {
    const imgHtml = item.img
      ? `<img class="detail-img" src="${esc(item.img)}" alt="${esc(item.name)}">`
      : '';
    if (item.variants && item.variants.length) {
      openModal(`
        <div class="modal-head">
          <h3>${esc(item.name)} — Seçenek</h3>
          <button type="button" class="modal-close" data-close-modal>×</button>
        </div>
        ${imgHtml}
        <p class="detail-desc">${esc(item.desc || '')}</p>
        ${item.kcal ? `<span class="detail-kcal">${esc(item.kcal)}</span>` : ''}
        <div class="variant-list">
          ${item.variants
            .map(
              (v, idx) => `
              <button type="button" class="variant-btn" data-pick-variant="${item.id}" data-variant-idx="${idx}">
                <span>${esc(v.label)}</span>
                <span>${formatTL(v.price)}</span>
              </button>`
            )
            .join('')}
        </div>
      `);
      return;
    }

    openModal(`
      <div class="modal-head">
        <h3>${esc(item.name)}</h3>
        <button type="button" class="modal-close" data-close-modal>×</button>
      </div>
      ${imgHtml}
      <p class="detail-desc">${esc(item.desc || '')}</p>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
        <span class="detail-kcal" style="margin:0;">${esc(item.kcal || '')}</span>
        <strong style="font-size:22px;color:var(--accent);">${formatTL(item.price)}</strong>
      </div>
      <input type="text" id="detailNoteInput" class="item-note-input" placeholder="Opsiyonel ürün notu (ör. az şekerli, buzsuz...)">
      <button type="button" class="primary-action-btn" data-detail-add="${item.id}">
        Adisyona Ekle — ${formatTL(item.price)}
      </button>
    `);
  }

  function openTablePickerModal() {
    const count = getTableCount();
    let tiles = '';
    for (let i = 1; i <= count; i++) {
      const t = state.tables[i];
      const occupied = t && t.items && t.items.length > 0;
      const selected = state.activeTable === i;
      tiles += `
        <button type="button" class="table-tile ${occupied ? 'occupied' : ''} ${selected ? 'selected' : ''}" data-select-table="${i}">
          <span>${i}</span>
          ${occupied ? `<small>${formatTL(ticketSum(t))}</small>` : `<small>Boş</small>`}
        </button>`;
    }

    openModal(
      `
      <div class="modal-head">
        <h3>Masa Seç (${openTablesCount()} açık masa)</h3>
        <button type="button" class="modal-close" data-close-modal>×</button>
      </div>
      <div class="table-picker-grid">${tiles}</div>
      `,
      true
    );
  }

  function openCheckoutModal() {
    const ticket = getActiveTicket();
    if (!ticket || !ticket.items.length) return;
    const total = ticketSum(ticket);

    openModal(`
      <div class="modal-head">
        <h3>Ödeme Al — Masa ${state.activeTable}</h3>
        <button type="button" class="modal-close" data-close-modal>×</button>
      </div>
      <div class="pay-summary">
        <div>
          <div style="font-weight:700;">Adisyon #${ticket.ticketNo} • ${ticket.serviceType}</div>
          <div style="font-size:13px;color:var(--ink-muted);">${ticketItemCount(ticket)} ürün</div>
        </div>
        <strong>${formatTL(total)}</strong>
      </div>
      <div class="pay-methods">
        <button type="button" class="pay-method-btn ${payConfirmMethod === 'Nakit' ? 'confirming' : ''}" data-pay-method="Nakit">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/></svg>
          <span>${payConfirmMethod === 'Nakit' ? 'Onaylamak için tekrar dokun' : 'Nakit Ödendi'}</span>
        </button>
        <button type="button" class="pay-method-btn ${payConfirmMethod === 'Kart' ? 'confirming' : ''}" data-pay-method="Kart">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
          <span>${payConfirmMethod === 'Kart' ? 'Onaylamak için tekrar dokun' : 'Kartla Ödendi'}</span>
        </button>
      </div>
    `);
  }

  function completePayment(method) {
    const ticket = getActiveTicket();
    if (!ticket || !ticket.items.length) return;

    if (getSettings().confirmPayment && payConfirmMethod !== method) {
      payConfirmMethod = method;
      openCheckoutModal();
      return;
    }

    const total = ticketSum(ticket);
    state.sales.push({
      ticketNo: ticket.ticketNo,
      table: state.activeTable,
      serviceType: ticket.serviceType,
      pay: method,
      total,
      items: ticket.items,
      closedAt: new Date().toISOString()
    });

    const paidTable = state.activeTable;
    delete state.tables[paidTable];
    payConfirmMethod = null;
    editingNoteKey = null;

    persistState();
    closeModal();
    renderAll();
    showToast(`Masa ${paidTable} kapatıldı (${method} • ${formatTL(total)})`);
  }

  // =========================================================================
  // EVENTS
  // =========================================================================
  function bindEvents() {
    // Theme toggle
    $('themeToggleBtn').addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      applyTheme();
      persistState();
      if (activeNav === 'settings') renderSettingsStage();
    });

    // Fullscreen toggle
    $('fullscreenBtn').addEventListener('click', () => {
      if (window.kasaAPI && window.kasaAPI.toggleFullscreen) {
        window.kasaAPI.toggleFullscreen();
      } else if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.();
      } else {
        document.exitFullscreen?.();
      }
    });

    // Search input
    const searchInput = $('searchInput');
    const clearBtn = $('searchClearBtn');
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      clearBtn.classList.toggle('hidden', !searchQuery);
      renderCatalog();
    });
    clearBtn.addEventListener('click', () => {
      searchQuery = '';
      searchInput.value = '';
      clearBtn.classList.add('hidden');
      renderCatalog();
      searchInput.focus();
    });

    // Ticket header & footer buttons
    $('backToTablesBtn').addEventListener('click', () => {
      selectedTableInGrid = state.activeTable;
      activeNav = 'tables';
      renderAll();
    });
    if ($('ticketPrintBtn')) {
      $('ticketPrintBtn').addEventListener('click', () => openReceiptPreviewModal(state.activeTable));
    }
    $('chipTableBtn').addEventListener('click', openTablePickerModal);
    $('chipServiceBtn').addEventListener('click', toggleServiceType);
    $('chipClearBtn').addEventListener('click', clearActiveTicket);
    $('saveTableBtn').addEventListener('click', saveTableAndReturn);
    $('checkoutBtn').addEventListener('click', () => {
      payConfirmMethod = null;
      openCheckoutModal();
    });

    // Global delegated clicks
    document.addEventListener('click', (e) => {
      // Close modal on backdrop or X click
      if (e.target.id === 'modalBackdrop' || e.target.closest('[data-close-modal]')) {
        closeModal();
        return;
      }

      // Back to POS from placeholder stage
      if (e.target.id === 'backToPosBtn') {
        activeNav = 'pos';
        renderAll();
        return;
      }

      // Nav rail
      const navBtn = e.target.closest('[data-nav]');
      if (navBtn) {
        activeNav = navBtn.dataset.nav;
        if (activeNav === 'tables') selectedTableInGrid = state.activeTable;
        renderAll();
        return;
      }

      // Tables filter tabs
      const tFilter = e.target.closest('[data-tfilter]');
      if (tFilter) {
        tablesFilter = tFilter.dataset.tfilter;
        renderTablesStage();
        return;
      }

      // Table card in Masalar grid:
      // Empty table -> open straight into Kasa for instant ordering
      // Occupied table -> select & preview on right panel
      const gridTile = e.target.closest('[data-grid-table]');
      if (gridTile) {
        const tableNo = Number(gridTile.dataset.gridTable);
        const isOccupied = gridTile.dataset.gridOccupied === '1';
        selectedTableInGrid = tableNo;
        if (!isOccupied) {
          openTableInPos(tableNo);
        } else {
          renderTablesStage();
        }
        return;
      }

      // Open selected table in POS
      const openPosBtn = e.target.closest('[data-open-in-pos]');
      if (openPosBtn) {
        openTableInPos(Number(openPosBtn.dataset.openInPos));
        return;
      }

      // Open Move/Merge modal
      const moveBtn = e.target.closest('[data-move-table]');
      if (moveBtn) {
        openMoveTableModal(Number(moveBtn.dataset.moveTable));
        return;
      }

      // Manual receipt preview from Masalar detail panel
      const prevRecBtn = e.target.closest('[data-preview-receipt]');
      if (prevRecBtn) {
        openReceiptPreviewModal(Number(prevRecBtn.dataset.previewReceipt));
        return;
      }

      // Toggle Full vs Delta inside Receipt Preview modal
      const manPrintMode = e.target.closest('[data-manual-print]');
      if (manPrintMode) {
        const tbl = Number(manPrintMode.dataset.manualPrint);
        const full = manPrintMode.dataset.printMode === 'full';
        openReceiptPreviewModal(tbl, full);
        return;
      }

      // Execute manual print from Receipt Preview modal
      const doPrintBtn = e.target.closest('[data-do-print-table]');
      if (doPrintBtn) {
        const tbl = Number(doPrintBtn.dataset.doPrintTable);
        const isDelta = doPrintBtn.dataset.printDelta === '1';
        const ticket = state.tables[tbl];
        if (!ticket || !ticket.items.length) return;
        const itemsToPrint = isDelta ? getUnprintedItems(ticket) : ticket.items;
        const payload = {
          table: tbl,
          ticketNo: ticket.ticketNo,
          serviceType: ticket.serviceType,
          tableNote: ticket.note || '',
          items: itemsToPrint,
          isExtra: isDelta
        };
        printOrderSlip(payload).then((res) => {
          if (res && res.ok) {
            ticket.items.forEach((i) => {
              i.printedQty = i.qty;
            });
            persistState();
            closeModal();
            renderAll();
            showToast(`Masa ${tbl} sipariş fişi yazdırıldı.`);
          } else {
            showToast('Yazdırma başarısız. Ayarlar > Fiş Yazıcısı bölümünü kontrol edin.');
          }
        });
        return;
      }

      // Execute Move/Merge target click
      const moveTarget = e.target.closest('[data-move-to]');
      if (moveTarget) {
        moveOrMergeTable(Number(moveTarget.dataset.moveFrom), Number(moveTarget.dataset.moveTo));
        return;
      }

      // Pay directly from Masalar detail panel
      const payTableBtn = e.target.closest('[data-pay-table]');
      if (payTableBtn) {
        state.activeTable = Number(payTableBtn.dataset.payTable);
        payConfirmMethod = null;
        openCheckoutModal();
        return;
      }

      // Category selection
      const catBtn = e.target.closest('[data-cat]');
      if (catBtn) {
        activeCategory = catBtn.dataset.cat;
        renderCategories();
        renderCatalog();
        $('productsGrid').scrollTop = 0;
        return;
      }

      // Product detail / variant button (must check before card click)
      const detailBtn = e.target.closest('[data-detail-id]');
      if (detailBtn) {
        const item = getMenuItems().find((x) => x.id === detailBtn.dataset.detailId);
        if (item && item.available !== false) openVariantOrDetailModal(item);
        return;
      }

      // Product card click -> instant add (or variant modal if variants exist)
      const card = e.target.closest('[data-add-id]');
      if (card) {
        const item = getMenuItems().find((x) => x.id === card.dataset.addId);
        if (!item) return;
        if (item.available === false) {
          showToast(`"${item.name}" şu an tükendi olarak işaretli.`);
          return;
        }
        if (item.variants && item.variants.length) {
          openVariantOrDetailModal(item);
        } else {
          addProductToTicket(item);
        }
        return;
      }

      // Variant pick inside modal
      const variantBtn = e.target.closest('[data-pick-variant]');
      if (variantBtn) {
        const item = getMenuItems().find((x) => x.id === variantBtn.dataset.pickVariant);
        const idx = Number(variantBtn.dataset.variantIdx);
        if (item && item.variants && item.variants[idx]) {
          addProductToTicket(item, item.variants[idx]);
          closeModal();
        }
        return;
      }

      // Add from detail modal
      const detailAddBtn = e.target.closest('[data-detail-add]');
      if (detailAddBtn) {
        const item = getMenuItems().find((x) => x.id === detailAddBtn.dataset.detailAdd);
        const noteEl = $('detailNoteInput');
        if (item) {
          addProductToTicket(item, null, noteEl ? noteEl.value.trim() : '');
          closeModal();
        }
        return;
      }

      // ================= MENU MANAGEMENT EVENTS =================
      const mCat = e.target.closest('[data-mcat]');
      if (mCat) {
        menuFilterCat = mCat.dataset.mcat;
        renderMenuStage();
        return;
      }

      const mStock = e.target.closest('[data-mstock]');
      if (mStock) {
        menuFilterStock = mStock.dataset.mstock;
        renderMenuStage();
        return;
      }

      const menuNewBtn = e.target.closest('[data-menu-new]');
      if (menuNewBtn) {
        menuDraft = createEmptyDraft();
        menuDeleteConfirmId = null;
        renderMenuStage();
        $('draftName')?.focus();
        return;
      }

      const stockToggle = e.target.closest('[data-menu-toggle-stock]');
      if (stockToggle) {
        const id = stockToggle.dataset.menuToggleStock;
        const item = getMenuItems().find((x) => x.id === id);
        if (item) {
          item.available = item.available === false;
          if (menuDraft && menuDraft.mode === 'edit' && menuDraft.id === id) {
            menuDraft.available = item.available;
          }
          persistState();
          renderMenuStage();
          showToast(`"${item.name}" → ${item.available ? 'Satışta' : 'Tükendi'}`);
        }
        return;
      }

      const delItemBtn = e.target.closest('[data-menu-delete]');
      if (delItemBtn) {
        const id = delItemBtn.dataset.menuDelete;
        if (menuDeleteConfirmId !== id) {
          menuDeleteConfirmId = id;
          renderMenuStage();
          return;
        }
        const items = getMenuItems();
        const idx = items.findIndex((x) => x.id === id);
        if (idx !== -1) {
          const [removed] = items.splice(idx, 1);
          state.menu = items;
          if (menuDraft && menuDraft.id === id) menuDraft = createEmptyDraft();
          menuDeleteConfirmId = null;
          persistState();
          renderMenuStage();
          showToast(`"${removed.name}" menüden silindi.`);
        }
        return;
      }

      const editRow = e.target.closest('[data-menu-edit]');
      if (editRow) {
        const item = getMenuItems().find((x) => x.id === editRow.dataset.menuEdit);
        if (item) {
          menuDraft = createDraftFromItem(item);
          menuDeleteConfirmId = null;
          renderMenuStage();
        }
        return;
      }

      const draftCatBtn = e.target.closest('[data-draft-cat]');
      if (draftCatBtn && menuDraft) {
        const cid = draftCatBtn.dataset.draftCat;
        const has = menuDraft.categories.includes(cid);
        if (has) {
          menuDraft.categories = menuDraft.categories.filter((x) => x !== cid);
        } else {
          menuDraft.categories.push(cid);
        }
        renderMenuStage();
        return;
      }

      if (e.target.closest('[data-draft-toggle-avail]') && menuDraft) {
        menuDraft.available = !menuDraft.available;
        renderMenuStage();
        return;
      }

      if (e.target.closest('[data-draft-vadd]') && menuDraft) {
        menuDraft.variants = menuDraft.variants || [];
        menuDraft.variants.push({ label: '', price: '' });
        renderMenuStage();
        return;
      }

      const vDelBtn = e.target.closest('[data-draft-vdel]');
      if (vDelBtn && menuDraft) {
        menuDraft.variants.splice(Number(vDelBtn.dataset.draftVdel), 1);
        renderMenuStage();
        return;
      }

      if (e.target.closest('[data-pick-photo]') && menuDraft) {
        if (window.kasaAPI && window.kasaAPI.pickImage) {
          window.kasaAPI.pickImage().then((res) => {
            if (res && !res.canceled && res.url) {
              menuDraft.img = res.url;
              renderMenuStage();
              showToast('Fotoğraf seçildi.');
            }
          });
        } else {
          showToast('Fotoğraf seçici sadece masaüstü uygulamasında çalışır.');
        }
        return;
      }

      if (e.target.closest('[data-clear-photo]') && menuDraft) {
        menuDraft.img = '';
        renderMenuStage();
        return;
      }

      if (e.target.closest('[data-draft-save]')) {
        saveMenuDraft();
        return;
      }

      // Category Manager Modal events
      if (e.target.closest('[data-open-cat-mgr]')) {
        catDeleteConfirmId = null;
        openCategoryManagerModal();
        return;
      }

      const pickCatIcon = e.target.closest('[data-pick-caticon]');
      if (pickCatIcon) {
        newCatIcon = pickCatIcon.dataset.pickCaticon;
        const typedName = $('newCatNameInput')?.value || '';
        openCategoryManagerModal();
        if ($('newCatNameInput')) $('newCatNameInput').value = typedName;
        return;
      }

      if (e.target.closest('[data-cat-add]')) {
        const name = ($('newCatNameInput')?.value || '').trim();
        if (!name) {
          showToast('Kategori adı girin.');
          return;
        }
        const cats = getCategories();
        const id = `${slugifyTR(name)}-${Date.now().toString(36).slice(-3)}`;
        cats.push({ id, name, icon: newCatIcon });
        state.categories = cats;
        persistState();
        openCategoryManagerModal();
        renderMenuStage();
        showToast(`"${name}" kategorisi eklendi.`);
        return;
      }

      const delCatBtn = e.target.closest('[data-cat-delete]');
      if (delCatBtn) {
        const cid = delCatBtn.dataset.catDelete;
        if (catDeleteConfirmId !== cid) {
          catDeleteConfirmId = cid;
          openCategoryManagerModal();
          return;
        }
        const cats = getCategories();
        const target = cats.find((c) => c.id === cid);
        state.categories = cats.filter((c) => c.id !== cid);
        // Remove deleted category tag from items cleanly
        state.menu = getMenuItems().map((item) => ({
          ...item,
          categories: (item.categories || []).filter((x) => x !== cid)
        }));
        if (menuDraft) {
          menuDraft.categories = menuDraft.categories.filter((x) => x !== cid);
        }
        catDeleteConfirmId = null;
        persistState();
        openCategoryManagerModal();
        renderMenuStage();
        showToast(`"${target ? target.name : cid}" kategorisi silindi.`);
        return;
      }

      // ================= EOD (GÜN SONU) EVENTS =================
      const eodTabBtn = e.target.closest('[data-eod-tab]');
      if (eodTabBtn) {
        eodTab = eodTabBtn.dataset.eodTab;
        eodVoidConfirmIdx = null;
        renderEodStage();
        return;
      }

      const eodPayBtn = e.target.closest('[data-eod-pay]');
      if (eodPayBtn) {
        eodPayFilter = eodPayBtn.dataset.eodPay;
        eodVoidConfirmIdx = null;
        renderEodStage();
        return;
      }

      const voidBtn = e.target.closest('[data-sale-void]');
      if (voidBtn) {
        const idx = Number(voidBtn.dataset.saleVoid);
        if (eodVoidConfirmIdx !== idx) {
          eodVoidConfirmIdx = idx;
          renderEodStage();
          return;
        }
        const [removed] = state.sales.splice(idx, 1);
        eodVoidConfirmIdx = null;
        eodCloseConfirm = false;
        persistState();
        renderEodStage();
        if (removed) showToast(`Masa ${removed.table} adisyonu iptal edildi (${formatTL(removed.total)}).`);
        return;
      }

      const saleRow = e.target.closest('[data-sale-detail]');
      if (saleRow) {
        const s = state.sales[Number(saleRow.dataset.saleDetail)];
        if (s) openSaleDetailModal(s);
        return;
      }

      if (e.target.closest('[data-eod-close-day]')) {
        closeBusinessDay();
        return;
      }

      if (e.target.closest('[data-eod-csv]')) {
        exportReportCsv('Bugün (Aktif Gün)', state.sales, eodCloseNote, 'gun-sonu-bugun');
        return;
      }

      if (e.target.closest('[data-eod-monthly-csv]')) {
        const last30 = computeLast30DaysStats();
        exportReportCsv('Son 30 Gün Aylık Toplam', last30.sales, `Toplam ${last30.daysIncluded} gün`, 'aylik-ciro-son-30-gun');
        return;
      }

      const monthCsvBtn = e.target.closest('[data-month-bucket-csv]');
      if (monthCsvBtn) {
        const ym = monthCsvBtn.dataset.monthBucketCsv;
        const bucket = computeMonthlyBuckets().find((b) => b.ym === ym);
        if (bucket) {
          exportReportCsv(`${bucket.label} Aylık Rapor`, bucket.sales, `Toplam ${bucket.dayCount} gün`, `aylik-ciro-${ym}`);
        }
        return;
      }

      const dayCsvBtn = e.target.closest('[data-day-csv]');
      if (dayCsvBtn) {
        const d = (state.days || [])[Number(dayCsvBtn.dataset.dayCsv)];
        if (d) exportReportCsv(d.date, d.sales, d.note || '', 'gun-sonu-arsiv');
        return;
      }

      const dayDelBtn = e.target.closest('[data-day-delete]');
      if (dayDelBtn) {
        const idx = Number(dayDelBtn.dataset.dayDelete);
        if (eodDayDeleteConfirmIdx !== idx) {
          eodDayDeleteConfirmIdx = idx;
          renderEodStage();
          return;
        }
        state.days.splice(idx, 1);
        eodDayDeleteConfirmIdx = null;
        persistState();
        renderEodStage();
        showToast('Arşiv günü silindi.');
        return;
      }

      const dayCard = e.target.closest('[data-day-detail]');
      if (dayCard) {
        openDayDetailModal(Number(dayCard.dataset.dayDetail));
        return;
      }

      // ================= SETTINGS EVENTS =================
      const setTabBtn = e.target.closest('[data-set-tab]');
      if (setTabBtn) {
        settingsTab = setTabBtn.dataset.setTab;
        if (settingsTab === 'printer') {
          refreshInstalledPrinters().then(() => renderSettingsStage());
        } else {
          renderSettingsStage();
        }
        return;
      }

      if (e.target.closest('[data-printer-refresh]')) {
        refreshInstalledPrinters().then((list) => {
          renderSettingsStage();
          showToast(`${list.length} yazıcı bulundu.`);
        });
        return;
      }

      const pBoolBtn = e.target.closest('[data-pbool]');
      if (pBoolBtn) {
        updatePrinterSetting({ [pBoolBtn.dataset.pbool]: pBoolBtn.dataset.val === 'true' });
        renderSettingsStage();
        return;
      }

      const pNumBtn = e.target.closest('[data-pnum]');
      if (pNumBtn) {
        const key = pNumBtn.dataset.pnum;
        const val = Number(pNumBtn.dataset.val);
        if (key === 'paperWidth') {
          updatePrinterSetting({ paperWidth: val, printWidthMm: val === 58 ? 44 : 64 });
        } else {
          updatePrinterSetting({ [key]: val });
        }
        renderSettingsStage();
        return;
      }

      const pMmBtn = e.target.closest('[data-pmm-delta]');
      if (pMmBtn) {
        const key = pMmBtn.dataset.pmmDelta;
        const delta = Number(pMmBtn.dataset.delta);
        const curP = getPrinterSettings();
        const paper = Number(curP.paperWidth) === 58 ? 58 : 80;
        if (key === 'printWidthMm') {
          const cur = getEffectivePrintWidthMm(curP);
          const next = Math.max(paper === 58 ? 36 : 52, Math.min(paper - 2, cur + delta));
          updatePrinterSetting({ printWidthMm: next });
        } else if (key === 'offsetLeftMm') {
          const cur = Math.max(0, Number(curP.offsetLeftMm) || 0);
          const next = Math.max(0, Math.min(12, cur + delta));
          updatePrinterSetting({ offsetLeftMm: next });
        }
        renderSettingsStage();
        return;
      }

      const pStrBtn = e.target.closest('[data-pstr]');
      if (pStrBtn) {
        updatePrinterSetting({ [pStrBtn.dataset.pstr]: pStrBtn.dataset.val });
        renderSettingsStage();
        return;
      }

      const prevTypeBtn = e.target.closest('[data-preview-type]');
      if (prevTypeBtn) {
        previewAsExtra = prevTypeBtn.dataset.previewType === 'extra';
        renderSettingsStage();
        return;
      }

      if (e.target.closest('[data-printer-test]')) {
        const testPayload = {
          table: 5,
          ticketNo: 1,
          serviceType: 'Masada',
          tableNote: 'Test Yazdırma',
          isExtra: previewAsExtra,
          items: [
            { name: 'Ahla', variant: '', price: 396, qty: 1, note: '' },
            { name: 'Latte', variant: '', price: 187, qty: 2, note: 'Az sütlü, sıcak' }
          ]
        };
        printOrderSlip(testPayload, { copies: 1 }).then((res) => {
          if (res && res.ok) showToast('Test fişi yazıcıya gönderildi!');
          else showToast('Yazdırılamadı: Yazıcının bağlı ve açık olduğundan emin olun.');
        });
        return;
      }

      const setThemeBtn = e.target.closest('[data-set-theme]');
      if (setThemeBtn) {
        state.theme = setThemeBtn.dataset.setTheme;
        applyTheme();
        persistState();
        renderSettingsStage();
        return;
      }

      const settingValBtn = e.target.closest('[data-setting-val]');
      if (settingValBtn) {
        state.settings = { ...getSettings(), [settingValBtn.dataset.settingVal]: settingValBtn.dataset.val };
        persistState();
        renderSettingsStage();
        showToast('Ayar güncellendi.');
        return;
      }

      const settingBoolBtn = e.target.closest('[data-setting-bool]');
      if (settingBoolBtn) {
        const key = settingBoolBtn.dataset.settingBool;
        const val = settingBoolBtn.dataset.val === 'true';
        state.settings = { ...getSettings(), [key]: val };
        persistState();
        if (key === 'startFullscreen' && window.kasaAPI && window.kasaAPI.setFullscreen) {
          window.kasaAPI.setFullscreen(val);
        }
        renderSettingsStage();
        showToast('Tercih kaydedildi.');
        return;
      }

      if (e.target.closest('[data-save-table-count]')) {
        const raw = Number($('setTableCount')?.value);
        if (!Number.isFinite(raw) || raw < 1 || raw > 200) {
          showToast('Masa sayısı 1 ile 200 arasında olmalıdır.');
          return;
        }
        const highestOccupied = Math.max(
          0,
          ...Object.keys(state.tables)
            .filter((k) => state.tables[k]?.items?.length > 0)
            .map(Number)
        );
        if (raw < highestOccupied) {
          showToast(`Masa ${highestOccupied} şu an açık! En az ${highestOccupied} masa olmalı.`);
          return;
        }
        state.settings = { ...getSettings(), tableCount: Math.round(raw) };
        if (state.activeTable > raw) state.activeTable = 1;
        persistState();
        renderSettingsStage();
        showToast(`Toplam masa sayısı ${Math.round(raw)} olarak güncellendi.`);
        return;
      }

      if (e.target.closest('[data-open-data-folder]')) {
        if (window.kasaAPI && window.kasaAPI.openDataFolder) {
          window.kasaAPI.openDataFolder();
        } else {
          showToast('Veri klasörü sadece masaüstü uygulamasında açılabilir.');
        }
        return;
      }

      if (e.target.closest('[data-backup-export]')) {
        const todaySlug = new Date().toISOString().slice(0, 10);
        const defaultName = `yazar-kasa-yedek-${todaySlug}.json`;
        if (window.kasaAPI && window.kasaAPI.exportBackup) {
          window.kasaAPI.exportBackup({ defaultName, data: state }).then((res) => {
            if (res && !res.canceled) showToast('Tam yedek dosyası kaydedildi.');
          });
        } else {
          const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = defaultName;
          a.click();
          URL.revokeObjectURL(url);
          showToast('Yedek indirildi.');
        }
        return;
      }

      if (e.target.closest('[data-backup-import]')) {
        if (window.kasaAPI && window.kasaAPI.importBackup) {
          window.kasaAPI.importBackup().then((res) => {
            if (!res || res.canceled) return;
            if (res.error) {
              showToast(res.error);
              return;
            }
            if (res.data && typeof res.data === 'object') {
              state = { ...structuredClone(DEFAULT_STATE), ...res.data };
              state.settings = { ...structuredClone(DEFAULT_SETTINGS), ...(state.settings || {}) };
              if (!Array.isArray(state.categories) || !state.categories.length) {
                state.categories = structuredClone(window.MENU_CATEGORIES);
              }
              if (!Array.isArray(state.menu)) {
                state.menu = structuredClone(window.DEFAULT_MENU_ITEMS).map((i) => ({ available: true, ...i }));
              }
              applyTheme();
              applyBranding();
              persistState();
              renderAll();
              showToast('Yedek başarıyla geri yüklendi.');
            }
          });
        } else {
          showToast('Yedek yükleme sadece masaüstü uygulamasında çalışır.');
        }
        return;
      }

      if (e.target.closest('[data-reset-today]')) {
        if (!resetTodayConfirm) {
          resetTodayConfirm = true;
          resetMenuConfirm = false;
          renderSettingsStage();
          return;
        }
        state.tables = {};
        state.sales = [];
        state.nextTicketNo = 1;
        resetTodayConfirm = false;
        persistState();
        renderAll();
        showToast('Açık masalar ve bugünün satışları temizlendi.');
        return;
      }

      if (e.target.closest('[data-reset-menu]')) {
        if (!resetMenuConfirm) {
          resetMenuConfirm = true;
          resetTodayConfirm = false;
          renderSettingsStage();
          return;
        }
        state.categories = structuredClone(window.MENU_CATEGORIES);
        state.menu = structuredClone(window.DEFAULT_MENU_ITEMS).map((i) => ({ available: true, ...i }));
        menuDraft = null;
        resetMenuConfirm = false;
        persistState();
        renderAll();
        showToast('Menü varsayılan 97 ürüne sıfırlandı.');
        return;
      }

      // Select table from table picker modal
      const tableTile = e.target.closest('[data-select-table]');
      if (tableTile) {
        state.activeTable = Number(tableTile.dataset.selectTable);
        clearConfirm = false;
        editingNoteKey = null;
        persistState();
        closeModal();
        renderAll();
        return;
      }

      // Payment method click
      const payBtn = e.target.closest('[data-pay-method]');
      if (payBtn) {
        completePayment(payBtn.dataset.payMethod);
        return;
      }

      // Ticket qty +/-
      const minusBtn = e.target.closest('[data-qty-minus]');
      if (minusBtn) {
        changeItemQty(minusBtn.dataset.qtyMinus, -1);
        return;
      }
      const plusBtn = e.target.closest('[data-qty-plus]');
      if (plusBtn) {
        changeItemQty(plusBtn.dataset.qtyPlus, 1);
        return;
      }

      // Open inline note editor
      const noteOpen = e.target.closest('[data-note-open]');
      if (noteOpen) {
        editingNoteKey = noteOpen.dataset.noteOpen;
        renderTicket();
        return;
      }
    });

    // Double-click any occupied table in Masalar grid to jump straight into Kasa
    document.addEventListener('dblclick', (e) => {
      const gridTile = e.target.closest('[data-grid-table]');
      if (gridTile) {
        openTableInPos(Number(gridTile.dataset.gridTable));
      }
    });

    // Tables search, Menu search, Menu editor draft fields & inline table note live updates
    document.addEventListener('input', (e) => {
      if (e.target.id === 'tablesSearchInput') {
        tablesSearch = e.target.value;
        const pos = e.target.selectionStart;
        renderTablesStage();
        const inp = $('tablesSearchInput');
        if (inp) {
          inp.focus();
          inp.setSelectionRange(pos, pos);
        }
      } else if (e.target.id === 'menuSearchInput') {
        menuSearch = e.target.value;
        const pos = e.target.selectionStart;
        renderMenuStage();
        const inp = $('menuSearchInput');
        if (inp) {
          inp.focus();
          inp.setSelectionRange(pos, pos);
        }
      } else if (e.target.matches('[data-draft-field]') && menuDraft) {
        menuDraft[e.target.dataset.draftField] = e.target.value;
      } else if (e.target.matches('[data-draft-vlabel]') && menuDraft) {
        const idx = Number(e.target.dataset.draftVlabel);
        if (menuDraft.variants[idx]) menuDraft.variants[idx].label = e.target.value;
      } else if (e.target.matches('[data-draft-vprice]') && menuDraft) {
        const idx = Number(e.target.dataset.draftVprice);
        if (menuDraft.variants[idx]) menuDraft.variants[idx].price = e.target.value;
      } else if (e.target.matches('[data-ptext]')) {
        updatePrinterSetting({ [e.target.dataset.ptext]: e.target.value });
        // Update live preview immediately without losing input focus
        const previewHost = $('liveReceiptPreview');
        if (previewHost) {
          const p = getPrinterSettings();
          const samplePayload = previewAsExtra
            ? {
                table: 5,
                ticketNo: 14,
                serviceType: 'Masada',
                tableNote: 'Cam kenarı',
                isExtra: true,
                items: [
                  { name: 'Latte', variant: '', price: 187, qty: 1, note: 'Yulaf sütlü' },
                  { name: 'Brownie', variant: '', price: 363, qty: 1, note: 'Sıcak servis' }
                ]
              }
            : {
                table: 5,
                ticketNo: 14,
                serviceType: 'Masada',
                tableNote: 'Cam kenarı',
                isExtra: false,
                items: [
                  { name: 'Ahla', variant: '', price: 396, qty: 1, note: '' },
                  { name: 'Latte', variant: '', price: 187, qty: 2, note: 'Az sütlü, ekstra sıcak' },
                  { name: 'Kruvasan', variant: 'Meyveli & Çikolatalı', price: 418, qty: 1, note: '' }
                ]
              };
          previewHost.innerHTML = buildOrderReceiptInnerHtml(samplePayload, p);
        }
      } else if (e.target.matches('[data-setting-text]')) {
        const key = e.target.dataset.settingText;
        state.settings = { ...getSettings(), [key]: e.target.value };
        applyBranding();
        persistState();
      } else if (e.target.id === 'eodCloseNoteInput') {
        eodCloseNote = e.target.value;
      } else if (e.target.matches('[data-table-note]')) {
        const tableNo = Number(e.target.dataset.tableNote);
        if (state.tables[tableNo]) {
          state.tables[tableNo].note = e.target.value;
          persistState();
          // Update only the tile note snippet without stealing input focus
          const card = document.querySelector(`[data-grid-table="${tableNo}"]`);
          if (card) {
            let noteEl = card.querySelector('.table-card-note');
            if (e.target.value.trim()) {
              if (!noteEl) {
                noteEl = document.createElement('div');
                noteEl.className = 'table-card-note';
                card.querySelector('.table-card-top').insertAdjacentElement('afterend', noteEl);
              }
              noteEl.textContent = e.target.value.trim();
            } else if (noteEl) {
              noteEl.remove();
            }
          }
        }
      }
    });

    // Printer dropdown selection change
    document.addEventListener('change', (e) => {
      if (e.target.matches('[data-printer-select]')) {
        updatePrinterSetting({ printerName: e.target.value });
        showToast(e.target.value ? `Yazıcı seçildi: ${e.target.value}` : 'Varsayılan Windows yazıcısı seçildi.');
      }
    });

    // Prevent native form submit reload in menu editor
    document.addEventListener('submit', (e) => {
      if (e.target.id === 'menuEditorForm') {
        e.preventDefault();
        saveMenuDraft();
      }
    });

    // Inline note input save on Enter / Blur / Escape
    document.addEventListener('keydown', (e) => {
      if (e.target.matches('[data-note-input]')) {
        if (e.key === 'Enter') {
          saveItemNote(e.target.dataset.noteInput, e.target.value);
        } else if (e.key === 'Escape') {
          editingNoteKey = null;
          renderTicket();
        }
      } else if (e.key === 'Escape' && !$('modalBackdrop').classList.contains('hidden')) {
        closeModal();
      }
    });

    document.addEventListener('focusout', (e) => {
      if (e.target.matches('[data-note-input]')) {
        saveItemNote(e.target.dataset.noteInput, e.target.value);
      }
    });
  }

  // =========================================================================
  // BOOTSTRAP
  // =========================================================================
  async function init() {
    await loadState();
    selectedTableInGrid = state.activeTable || 1;
    applyTheme();
    applyBranding();
    if (getSettings().startFullscreen && window.kasaAPI && window.kasaAPI.setFullscreen) {
      window.kasaAPI.setFullscreen(true);
    }
    bindEvents();
    renderAll();
    setInterval(() => {
      updateClock();
      if (activeNav === 'tables' && document.activeElement?.id !== 'tablesSearchInput' && !document.activeElement?.matches?.('[data-table-note]')) {
        renderTablesStage();
      }
    }, 15000);
  }

  init();
})();
