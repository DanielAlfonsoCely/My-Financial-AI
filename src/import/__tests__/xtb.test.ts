import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { getPortfolio, importXtbReport, planXtbImport } from '../../db/investments';
import { migrateDatabase } from '../../db/migrations';
import { createAccount, createTransaction, getAccount } from '../../db/repo';
import { count, openTestDatabase } from '../../test/sqlite';
import { parseTradeComment, parseXtbReport, xtbInstrument } from '../xtb';
import { excelDateToMs, readXlsx, type Sheet } from '../xlsx';

// A real report exported from xStation (web), with the account number and the card payment ids removed.
const fixture = () => readXlsx(new Uint8Array(readFileSync(join(__dirname, '../__fixtures__/xtb-report.xlsx'))));

describe('lector de Excel', () => {
  test('lee las hojas del reporte con sus textos, números y fechas', () => {
    const sheets = fixture();
    expect([...sheets.keys()]).toEqual(['Closed Positions', 'Cash Operations', 'Open Positions']);
    const cash = sheets.get('Cash Operations')!;
    expect(cash[0]).toEqual(['Account number', '00000000']);
    expect(cash[4]).toEqual(['Type', 'Instrument', 'Ticker', 'Category', 'Time', 'Amount', 'ID', 'Comment', 'Product', 'Position ID']);
    expect(cash[5].slice(0, 3)).toEqual(['Withholding tax', 'QQQ Trust Series 1', 'QQQ.US']);
    expect(cash[5][5]).toBe(-0.05);
    expect(new Date(excelDateToMs(cash[5][4] as number)).toISOString()).toBe('2026-10-08T08:12:29.838Z');
  });

  test('un archivo que no es Excel se explica', () => {
    expect(() => readXlsx(new TextEncoder().encode('fecha,monto\n1,2'))).toThrow('no es un Excel');
  });
});

describe('reporte de XTB', () => {
  test('cada compra es una operación con su cantidad, precio e id; el resto es plata del saldo libre', () => {
    const report = parseXtbReport(fixture(), 'USD');
    expect(report.accountNumber).toBe('00000000');
    expect(report.trades).toHaveLength(8);
    expect(report.trades.every((t) => t.side === 'buy' && t.fee_minor === 0)).toBe(true);
    const qqq = report.trades.find((t) => t.instrument.symbol === 'QQQ')!;
    expect(qqq).toMatchObject({ source_ref: '1394733024', quantity_e6: 208_200, price_e4: 7_233_000, position: '2749722147' });
    expect(qqq.instrument).toEqual({ symbol: 'QQQ', name: 'QQQ Trust Series 1', exchange: 'US', currency: 'USD', provider_symbol: 'QQQ' });
    expect(new Date(qqq.executed_at).toISOString()).toBe('2026-08-11T13:30:01.383Z');
    // NU was filled in two parts: two lots of one position.
    expect(report.trades.filter((t) => t.instrument.symbol === 'NU').map((t) => t.quantity_e6)).toEqual([725_300, 1_000_000]);

    expect(report.cash.map((c) => [c.label, c.amount_minor])).toEqual([
      ['Depósito', 30_000],
      ['Dividendo', 4],
      ['Retención de impuestos', -1],
      ['Dividendo', 16],
      ['Retención de impuestos', -5],
    ]);
    expect(report.skipped).toEqual([]);
    expect(report.openPositions.get('NU')).toBe(1_725_300);
    expect(report.openPositions.size).toBe(7);
  });

  test('una orden cancelada no se importa, ni la fila original de esa posición', () => {
    const header = ['Type', 'Instrument', 'Ticker', 'Category', 'Time', 'Amount', 'ID', 'Comment', 'Product', 'Position ID'];
    const sheet: Sheet = [
      ['Account number', '1'],
      [],
      [],
      [],
      header,
      ['Stock purchase', 'Apple', 'AAPL.US', 'STOCK', 46300.5, -20, '10', 'OPEN BUY 0.1 @ 200.00', 'My Trades', '77'],
      ['Stock purchase', 'Apple', 'AAPL.US', 'STOCK', 46300.6, 20, '11', 'Order cancelled', 'My Trades', '77'],
      ['Stock purchase', 'Apple', 'AAPL.US', 'STOCK', 46301.5, -10, '12', 'OPEN BUY 0.05 @ 200.00', 'My Trades', '78'],
    ];
    const report = parseXtbReport(new Map([['Cash Operations', sheet]]), 'USD');
    expect(report.trades.map((t) => t.source_ref)).toEqual(['12']);
    expect(report.skipped.map((s) => [s.source_ref, s.reason])).toEqual([['11', 'Cancelada'], ['10', 'Cancelada']]);
  });

  test('ventas, comisiones y mercados de fuera de EE. UU.', () => {
    expect(parseTradeComment('CLOSE BUY 0.5/2 @ 101.50')).toEqual({ side: 'sell', quantity: 0.5, price: 101.5 });
    expect(parseTradeComment('OPEN BUY 1,000 @ 1,234.50')).toEqual({ side: 'buy', quantity: 1000, price: 1234.5 });
    expect(parseTradeComment('Card deposit')).toBeNull();
    expect(xtbInstrument('SAP.DE', 'SAP', 'USD')).toMatchObject({ symbol: 'SAP', currency: 'EUR', provider_symbol: 'SAP.DE' });
    expect(xtbInstrument('VOD.UK', 'Vodafone', 'USD')).toMatchObject({ provider_symbol: 'VOD.L' });
  });

  test('un Excel que no es de XTB lo dice', () => {
    expect(() => parseXtbReport(new Map([['Hoja1', []]]), 'USD')).toThrow('Cash Operations');
  });
});

describe('importar a la cuenta de XTB', () => {
  async function setup() {
    const db = openTestDatabase();
    await migrateDatabase(db);
    const xtb = await createAccount(db, { name: 'XTB', emoji: '📈', color: '#fff', type: 'broker', currency: 'USD', group_id: null });
    return { db, xtb, report: parseXtbReport(fixture(), 'USD') };
  }

  test('deja las posiciones del reporte y el saldo libre que da XTB; importar otra vez no suma nada', async () => {
    const { db, xtb, report } = await setup();
    const plan = await planXtbImport(db, xtb, report);
    expect(plan).toMatchObject({ knownTrades: 0, newCashMinor: 30_014, cashNow: 0, cashAfter: 226, lookalikes: [] });
    expect(plan.newTrades).toHaveLength(8);

    const result = await importXtbReport(db, xtb, report, { includeCash: true });
    expect(result).toEqual({ added: 8, known: 0, cashAdded: 5, mismatches: [] });
    // The report's "Total" of cash operations: 2,26 USD free.
    expect((await getAccount(db, xtb))?.balance).toBe(226);
    const portfolio = (await getPortfolio(db, xtb))!;
    expect(portfolio.holdings.find((h) => h.instrument.symbol === 'NU')?.quantity_e6).toBe(1_725_300);
    // Nothing is spending or income of a list.
    expect(await count(db, 'transactions')).toBe(0);

    expect(await importXtbReport(db, xtb, report, { includeCash: true })).toEqual({ added: 0, known: 8, cashAdded: 0, mismatches: [] });
    expect((await getAccount(db, xtb))?.balance).toBe(226);
    expect((await planXtbImport(db, xtb, report)).newCash).toEqual([]);
  });

  test('sin la plata del reporte solo entran las operaciones; un depósito ya anotado a mano se señala', async () => {
    const { db, xtb, report } = await setup();
    await createTransaction(db, 'list-personal', {
      kind: 'income', amount: 30_000, currency: 'USD', category_id: null, account_id: xtb, title: 'Depósito', occurred_at: Date.UTC(2026, 7, 10, 15),
    });
    const plan = await planXtbImport(db, xtb, report);
    expect(plan.lookalikes).toHaveLength(1);
    expect(plan.cashAfterWithoutCash).toBe(30_000 - 29_788);

    await importXtbReport(db, xtb, report, { includeCash: false });
    expect((await getAccount(db, xtb))?.balance).toBe(30_000 - 29_788);
  });

  test('si en la app había otra compra, el resultado no cuadra con XTB y lo dice', async () => {
    const { db, xtb, report } = await setup();
    const extra = { ...report, trades: [...report.trades, { ...report.trades[0], source_ref: 'manual-1' }] };
    const result = await importXtbReport(db, xtb, extra, { includeCash: true });
    expect(result.mismatches).toHaveLength(1);
    expect(result.mismatches[0].symbol).toBe(report.trades[0].instrument.provider_symbol);
  });
});
