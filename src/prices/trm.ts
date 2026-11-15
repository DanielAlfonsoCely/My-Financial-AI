// The official TRM (Tasa Representativa del Mercado): the one the Superintendencia Financiera certifies
// every business day and the Banco de la República publishes. It comes from the government's open data
// portal (datos.gov.co, dataset 32sa-8pi3), with no key. The request asks only for the latest row: it
// carries nothing about the user.
//
// Yahoo's "COP=X" is the market price of the moment, not the TRM: on 14 nov 2026 Yahoo said 3.302,49
// while the TRM in force was 3.316,70. That is why Yahoo is only the fallback.

import { getJson, PriceError } from './types';

export const TRM_URL = 'https://www.datos.gov.co/resource/32sa-8pi3.json?$order=vigenciadesde%20DESC&$limit=1';

export interface Trm {
  /** COP per USD ×1e4. */
  rate_e4: number;
  /** 'YYYY-MM-DD': first and last day it is in force (a Friday's TRM covers the weekend). */
  validFrom: string;
  validUntil: string;
}

export function parseTrm(body: unknown): Trm {
  const row = Array.isArray(body) ? (body[0] as Record<string, unknown> | undefined) : undefined;
  const value = Number(row?.valor);
  const from = typeof row?.vigenciadesde === 'string' ? row.vigenciadesde.slice(0, 10) : '';
  const until = typeof row?.vigenciahasta === 'string' ? row.vigenciahasta.slice(0, 10) : from;
  if (!Number.isFinite(value) || value <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(from)) {
    throw new PriceError('La TRM llegó en un formato inesperado.', 'format');
  }
  return { rate_e4: Math.round(value * 10_000), validFrom: from, validUntil: until };
}

export async function fetchTrm(): Promise<Trm> {
  return parseTrm(await getJson(TRM_URL));
}

/** The day the rate is saved under: today while it is in force, so it is the newest one; otherwise its first day. */
export function trmDay(trm: Trm, today: string): string {
  return today >= trm.validFrom && today <= trm.validUntil ? today : trm.validFrom;
}
