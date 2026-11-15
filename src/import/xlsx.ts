// A small .xlsx reader: just enough for a broker's report (values of each cell, sheet by sheet).
// An .xlsx is a zip of XML files; fflate unzips it in plain JavaScript, so it works in Expo Go.
// Formulas, styles and merged cells are ignored: only the stored values are read.

import { strFromU8, unzipSync } from 'fflate';

export type Cell = string | number | null;
/** Rows of cells; an empty cell is null. Row and column positions are kept (A1 is [0][0]). */
export type Sheet = Cell[][];

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

function decodeXml(text: string): string {
  return text.replace(/&(#x[0-9a-fA-F]+|#\d+|\w+);/g, (whole, code: string) => {
    if (code.startsWith('#x')) return String.fromCodePoint(parseInt(code.slice(2), 16));
    if (code.startsWith('#')) return String.fromCodePoint(Number(code.slice(1)));
    return ENTITIES[code] ?? whole;
  });
}

const attr = (tag: string, name: string) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1] ?? null;

/** Text of a <si> or <is>: every <t> inside it, joined (rich text comes in several runs). */
function textOf(xml: string): string {
  let out = '';
  for (const m of xml.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>|<t(?:\s[^>]*)?\/>/g)) out += decodeXml(m[1] ?? '');
  return out;
}

/** "AB12" → column 27 (0-based). */
function columnIndex(ref: string): number {
  let n = 0;
  for (const ch of ref.replace(/\d+$/, '')) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1;
}

function parseSheet(xml: string, shared: string[]): Sheet {
  const rows: Sheet = [];
  for (const rowMatch of xml.matchAll(/<row\b([^>]*)>([\s\S]*?)<\/row>|<row\b([^>]*)\/>/g)) {
    const rowIndex = Number(attr(rowMatch[1] ?? rowMatch[3] ?? '', 'r') ?? rows.length + 1) - 1;
    const row: Cell[] = [];
    let next = 0;
    for (const cellMatch of (rowMatch[2] ?? '').matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const tag = cellMatch[1];
      const body = cellMatch[2] ?? '';
      const ref = attr(tag, 'r');
      const col = ref ? columnIndex(ref) : next;
      next = col + 1;
      const type = attr(tag, 't');
      const raw = /<v>([\s\S]*?)<\/v>/.exec(body)?.[1];
      let value: Cell = null;
      if (type === 's') value = raw === undefined ? null : shared[Number(raw)] ?? null;
      else if (type === 'inlineStr') value = textOf(/<is>([\s\S]*?)<\/is>/.exec(body)?.[1] ?? '');
      else if (type === 'str' || type === 'e') value = raw === undefined ? null : decodeXml(raw);
      else if (type === 'b') value = raw === undefined ? null : Number(raw);
      else if (raw !== undefined) value = Number(raw);
      while (row.length < col) row.push(null);
      row[col] = value === '' ? null : value;
    }
    while (rows.length < rowIndex) rows.push([]);
    rows[rowIndex] = row;
  }
  return rows;
}

/** Every sheet of the workbook by its name, in order. Throws if the file is not an .xlsx. */
export function readXlsx(bytes: Uint8Array): Map<string, Sheet> {
  let files: Record<string, Uint8Array>;
  try {
    files = unzipSync(bytes);
  } catch {
    throw new Error('El archivo no es un Excel (.xlsx).');
  }
  const read = (path: string) => (files[path] ? strFromU8(files[path]) : null);
  const workbook = read('xl/workbook.xml');
  if (!workbook) throw new Error('El archivo no es un Excel (.xlsx).');

  const shared = [...(read('xl/sharedStrings.xml') ?? '').matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => textOf(m[1]));
  const targets = new Map<string, string>();
  for (const m of (read('xl/_rels/workbook.xml.rels') ?? '').matchAll(/<Relationship\b([^>]*)\/?>/g)) {
    const id = attr(m[1], 'Id');
    const target = attr(m[1], 'Target');
    if (id && target) targets.set(id, target.startsWith('/') ? target.slice(1) : `xl/${target}`);
  }

  const sheets = new Map<string, Sheet>();
  for (const m of workbook.matchAll(/<sheet\b([^>]*)\/?>/g)) {
    const name = decodeXml(attr(m[1], 'name') ?? '');
    const target = targets.get(attr(m[1], 'r:id') ?? '');
    const xml = target ? read(target) : null;
    if (name && xml) sheets.set(name, parseSheet(xml, shared));
  }
  return sheets;
}

/** Excel stores dates as days since 1899-12-30. The report's times are UTC, so they are read as UTC. */
export function excelDateToMs(serial: number): number {
  return Math.round((serial - 25569) * 86_400_000);
}
