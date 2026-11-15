// Reads the Excel report that xStation (XTB's web platform) exports: "Cash Operations" has every
// movement of money of the account (each buy or sell, deposits, dividends, taxes) and "Open
// Positions" what is held when the report was made, used to check the result.
// Pure: it takes the sheets and returns what to save, so it is tested with a real report.
//
// Each buy or sell becomes a trade (its "ID" is the source_ref, so importing again adds nothing).
// The rest of the money (deposits, withdrawals, dividends, withholding tax, fees, interest) only
// moves the free cash of the account: it is not spending nor income of a list.

import type { InstrumentInput } from '../db/investments';
import type { TradeSide } from '../db/types';
import { currencyDecimals } from '../lib/money';
import { type Cell, excelDateToMs, type Sheet } from './xlsx';

export interface XtbTrade {
  /** Id of the cash operation in the report. */
  source_ref: string;
  side: TradeSide;
  quantity_e6: number;
  price_e4: number;
  fee_minor: number;
  executed_at: number;
  instrument: InstrumentInput;
  /** XTB's "Position ID": several fills of one order share it. */
  position: string;
}

export interface XtbCashOperation {
  source_ref: string;
  /** As XTB names it: "Deposit", "Dividend", "Withholding tax"… */
  type: string;
  label: string;
  /** Positive brings money in, negative takes it out. Minor units of the account's currency. */
  amount_minor: number;
  at: number;
  symbol: string | null;
}

export interface XtbSkipped {
  source_ref: string;
  reason: string;
  description: string;
}

export interface XtbReport {
  accountNumber: string | null;
  trades: XtbTrade[];
  cash: XtbCashOperation[];
  skipped: XtbSkipped[];
  /** What XTB says is held, by provider symbol (×1e6), to compare with what the import leaves. */
  openPositions: Map<string, number>;
  /** When "Open Positions" was generated. */
  generatedAt: number | null;
}

/** XTB's market suffix → how Yahoo names the market, and the currency it trades in. */
const MARKETS: Record<string, { yahoo: string; currency: string }> = {
  US: { yahoo: '', currency: 'USD' },
  UK: { yahoo: '.L', currency: 'GBP' },
  DE: { yahoo: '.DE', currency: 'EUR' },
  FR: { yahoo: '.PA', currency: 'EUR' },
  NL: { yahoo: '.AS', currency: 'EUR' },
  ES: { yahoo: '.MC', currency: 'EUR' },
  IT: { yahoo: '.MI', currency: 'EUR' },
  BE: { yahoo: '.BR', currency: 'EUR' },
  PT: { yahoo: '.LS', currency: 'EUR' },
  FI: { yahoo: '.HE', currency: 'EUR' },
  IE: { yahoo: '.IR', currency: 'EUR' },
  PL: { yahoo: '.WA', currency: 'PLN' },
  CH: { yahoo: '.SW', currency: 'CHF' },
  DK: { yahoo: '.CO', currency: 'DKK' },
  SE: { yahoo: '.ST', currency: 'SEK' },
  NO: { yahoo: '.OL', currency: 'NOK' },
  CZ: { yahoo: '.PR', currency: 'CZK' },
};

/** "QQQ.US" → VOO-style symbol for the price services. */
export function xtbInstrument(ticker: string, name: string, accountCurrency: string): InstrumentInput {
  const clean = ticker.trim().toUpperCase();
  const dot = clean.lastIndexOf('.');
  const base = dot > 0 ? clean.slice(0, dot) : clean;
  const market = dot > 0 ? MARKETS[clean.slice(dot + 1)] : undefined;
  return {
    symbol: base,
    name: name.trim() || base,
    exchange: dot > 0 ? clean.slice(dot + 1) : '',
    currency: market?.currency ?? accountCurrency,
    provider_symbol: market ? `${base}${market.yahoo}` : base,
  };
}

/** "OPEN BUY 0.7253/1.7253 @ 15.83" → buy 0.7253 at 15.83 (a partial fill of an order of 1.7253). */
export function parseTradeComment(comment: string): { side: TradeSide; quantity: number; price: number } | null {
  const m = /\b(OPEN|CLOSE)\s+(BUY|SELL)\s+([\d.,]+)(?:\s*\/\s*[\d.,]+)?\s*@\s*([\d.,]+)/i.exec(comment);
  if (!m) return null;
  const num = (text: string) => Number(text.replace(/,/g, ''));
  const quantity = num(m[3]);
  const price = num(m[4]);
  if (!(quantity > 0) || !(price > 0)) return null;
  // Opening a long position is buying; closing it is selling. (Short positions are CFDs, not shares.)
  const opening = m[1].toUpperCase() === 'OPEN';
  const long = m[2].toUpperCase() === 'BUY';
  return { side: opening === long ? 'buy' : 'sell', quantity, price };
}

const text = (cell: Cell | undefined) => (cell === null || cell === undefined ? '' : String(cell).trim());

function toMs(cell: Cell | undefined): number | null {
  if (typeof cell === 'number' && cell > 20_000) return excelDateToMs(cell);
  // Some exports write the time as text: "2026-08-14 13:31:27" or "14.08.2026 13:31:27".
  const t = text(cell);
  let m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/.exec(t);
  if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] ?? 0));
  m = /^(\d{2})\.(\d{2})\.(\d{4})[ T](\d{2}):(\d{2})(?::(\d{2}))?/.exec(t);
  if (m) return Date.UTC(+m[3], +m[2] - 1, +m[1], +m[4], +m[5], +(m[6] ?? 0));
  return null;
}

function toNumber(cell: Cell | undefined): number | null {
  if (typeof cell === 'number') return cell;
  const n = Number(text(cell).replace(/,/g, ''));
  return text(cell) !== '' && Number.isFinite(n) ? n : null;
}

/** The table under the row whose cells include every one of `headers`, as objects by header. */
function table(sheet: Sheet | undefined, headers: string[]): Record<string, Cell>[] {
  if (!sheet) return [];
  const headerAt = sheet.findIndex((row) => headers.every((h) => row.some((c) => text(c).toLowerCase() === h.toLowerCase())));
  if (headerAt < 0) return [];
  const names = sheet[headerAt].map((c) => text(c).toLowerCase());
  const rows: Record<string, Cell>[] = [];
  for (const row of sheet.slice(headerAt + 1)) {
    if (!row || row.every((c) => c === null)) continue;
    const record: Record<string, Cell> = {};
    names.forEach((name, i) => {
      if (name) record[name] = row[i] ?? null;
    });
    rows.push(record);
  }
  return rows;
}

const CASH_LABEL: Record<string, string> = {
  deposit: 'Depósito',
  withdrawal: 'Retiro',
  dividend: 'Dividendo',
  'withholding tax': 'Retención de impuestos',
  'free-funds interest': 'Intereses',
  'free funds interest': 'Intereses',
  'free-funds interest tax': 'Impuesto sobre intereses',
  'sec fee': 'Comisión SEC',
  commission: 'Comisión',
  'close trade': 'Cierre',
  adjustment: 'Ajuste',
};

function sheetLike(sheets: Map<string, Sheet>, name: string): Sheet | undefined {
  for (const [key, sheet] of sheets) if (key.trim().toLowerCase() === name) return sheet;
  return undefined;
}

/** Reads the report. `accountCurrency` is the currency of the XTB account in the app (its cash is in it). */
export function parseXtbReport(sheets: Map<string, Sheet>, accountCurrency: string): XtbReport {
  const cashSheet = sheetLike(sheets, 'cash operations');
  if (!cashSheet) throw new Error('Este Excel no parece un reporte de XTB: le falta la hoja "Cash Operations". Expórtalo desde xStation en la web (Historial → Exportar).');
  const decimals = currencyDecimals(accountCurrency);
  const minor = (amount: number) => Math.round(amount * 10 ** decimals);

  const accountRow = cashSheet.find((row) => text(row[0]).toLowerCase() === 'account number');
  const report: XtbReport = { accountNumber: accountRow ? text(accountRow[1]) || null : null, trades: [], cash: [], skipped: [], openPositions: new Map(), generatedAt: null };

  const rows = table(cashSheet, ['type', 'time', 'amount', 'id']);
  const cancelled: { position: string; amount: number }[] = [];
  for (const r of rows) {
    const type = text(r.type);
    if (!type || type.toLowerCase() === 'total') continue;
    const id = text(r.id);
    const comment = text(r.comment);
    const amount = toNumber(r.amount);
    const at = toMs(r.time);
    const description = `${type}${text(r.ticker) ? ` ${text(r.ticker)}` : ''}${comment ? ` · ${comment}` : ''}`;
    if (!id || amount === null || at === null) {
      report.skipped.push({ source_ref: id, reason: 'Fila incompleta', description });
      continue;
    }
    if (/cancel/i.test(type) || /cancel/i.test(comment)) {
      report.skipped.push({ source_ref: id, reason: 'Cancelada', description });
      cancelled.push({ position: text(r['position id']), amount: Math.abs(amount) });
      continue;
    }
    const trade = parseTradeComment(comment);
    if (trade) {
      const ticker = text(r.ticker);
      if (!ticker) {
        report.skipped.push({ source_ref: id, reason: 'Sin símbolo', description });
        continue;
      }
      const instrument = xtbInstrument(ticker, text(r.instrument), accountCurrency);
      const quantity_e6 = Math.round(trade.quantity * 1e6);
      const price_e4 = Math.round(trade.price * 1e4);
      // What the cash moved minus quantity × price is the commission (zero on XTB's shares up to 100k €/month).
      const gross = Math.round((quantity_e6 * price_e4) / 1e10 * 10 ** decimals);
      const fee = trade.side === 'buy' ? minor(-amount) - gross : gross - minor(amount);
      report.trades.push({
        source_ref: id,
        side: trade.side,
        quantity_e6,
        price_e4,
        // Rounding of a cent either way is not a commission.
        fee_minor: fee > 1 ? fee : 0,
        executed_at: at,
        instrument,
        position: text(r['position id']),
      });
      continue;
    }
    report.cash.push({
      source_ref: id,
      type,
      label: CASH_LABEL[type.toLowerCase()] ?? type,
      amount_minor: minor(amount),
      at,
      symbol: text(r.ticker) || null,
    });
  }

  // A cancelled order may have left its original row: drop the trade of that position with the same amount.
  for (const c of cancelled) {
    const index = report.trades.findIndex((t) => t.position && t.position === c.position && Math.abs(Math.round((t.quantity_e6 * t.price_e4) / 1e10 * 100) - Math.round(c.amount * 100)) <= 1);
    if (index >= 0) {
      const [t] = report.trades.splice(index, 1);
      report.skipped.push({ source_ref: t.source_ref, reason: 'Cancelada', description: `${t.side === 'buy' ? 'Compra' : 'Venta'} de ${t.instrument.symbol}` });
    }
  }

  const openSheet = sheetLike(sheets, 'open positions');
  const generated = openSheet?.find((row) => /report generated/i.test(text(row[0])));
  report.generatedAt = generated ? toMs(generated[1]) : null;
  // Summary rows (the instrument name) have no "Type"; the position rows say BUY or SELL.
  for (const r of table(openSheet, ['ticker', 'type', 'volume'])) {
    const side = text(r.type).toUpperCase();
    const volume = toNumber(r.volume);
    if ((side !== 'BUY' && side !== 'SELL') || volume === null) continue;
    const symbol = xtbInstrument(text(r.ticker), '', accountCurrency).provider_symbol;
    report.openPositions.set(symbol, (report.openPositions.get(symbol) ?? 0) + Math.round(volume * 1e6) * (side === 'BUY' ? 1 : -1));
  }

  report.trades.sort((a, b) => a.executed_at - b.executed_at);
  report.cash.sort((a, b) => a.at - b.at);
  return report;
}
