import { Feather } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '../src/components/AppText';
import { PillButton } from '../src/components/PillButton';
import { ScreenHeader } from '../src/components/ScreenHeader';
import { makeStyles, useTheme } from '../src/components/ThemeProvider';
import { Toggle } from '../src/components/Toggle';
import { importXtbReport, planXtbImport, type XtbImportPlan } from '../src/db/investments';
import { getAccount } from '../src/db/repo';
import type { AccountWithBalance } from '../src/db/types';
import { parseXtbReport, type XtbReport } from '../src/import/xtb';
import { readXlsx } from '../src/import/xlsx';
import { dayLabel } from '../src/lib/dates';
import { DEFAULT_CURRENCY, formatMoney } from '../src/lib/money';
import { showToast } from '../src/lib/toast';
import { radius } from '../src/theme';

const errorText = (error: unknown) => (error instanceof Error ? error.message : String(error));

/**
 * Import the Excel that xStation (web) exports: the buys and sells become trades and, if wanted,
 * deposits, dividends and taxes move the free cash. Shows what will happen before writing anything.
 */
export default function XtbImportScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const { accountId } = useLocalSearchParams<{ accountId: string }>();
  const [loaded, setLoaded] = useState<{ account: AccountWithBalance; report: XtbReport; plan: XtbImportPlan; name: string } | null>(null);
  const [includeCash, setIncludeCash] = useState(true);
  const [busy, setBusy] = useState(false);

  const pick = async () => {
    if (!accountId) return;
    const result = await DocumentPicker.getDocumentAsync({
      type: ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-excel', '*/*'],
      copyToCacheDirectory: true,
    });
    if (result.canceled) return;
    setBusy(true);
    try {
      const account = await getAccount(db, accountId);
      if (!account) throw new Error('Esa cuenta ya no existe.');
      const bytes = new Uint8Array(await new File(result.assets[0].uri).arrayBuffer());
      const report = parseXtbReport(readXlsx(bytes), account.currency);
      if (report.trades.length === 0 && report.cash.length === 0) throw new Error('El reporte no trae operaciones ni movimientos de plata.');
      const plan = await planXtbImport(db, accountId, report);
      setLoaded({ account, report, plan, name: result.assets[0].name });
      // A deposit that seems already written by hand: better not to count it twice.
      setIncludeCash(plan.lookalikes.length === 0);
    } catch (error) {
      showToast({ kind: 'error', title: 'No se pudo leer el archivo', subtitle: errorText(error) });
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    if (!loaded || !accountId) return;
    setBusy(true);
    try {
      const result = await importXtbReport(db, accountId, loaded.report, { includeCash });
      showToast({
        kind: 'success',
        emoji: '📈',
        title: result.added > 0 ? `${result.added} operación${result.added === 1 ? '' : 'es'} importada${result.added === 1 ? '' : 's'}` : 'Nada nuevo que importar',
        subtitle: result.mismatches.length > 0
          ? `Ojo: no cuadra con XTB en ${result.mismatches.map((m) => m.symbol).join(', ')}. Revisa si hay compras anotadas a mano.`
          : 'Las posiciones cuadran con las de XTB.',
      });
      router.back();
    } catch (error) {
      setBusy(false);
      showToast({ kind: 'error', title: 'No se pudo importar', subtitle: errorText(error) });
    }
  };

  const currency = loaded?.account.currency ?? DEFAULT_CURRENCY;
  const money = (minor: number) => `${minor < 0 ? '−' : ''}${formatMoney(Math.abs(minor), currency)}${currency === DEFAULT_CURRENCY ? '' : ` ${currency}`}`;
  const plan = loaded?.plan;
  const buys = plan?.newTrades.filter((t) => t.side === 'buy').length ?? 0;
  const sells = (plan?.newTrades.length ?? 0) - buys;

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 8 }]}>
      <ScreenHeader title="Importar de XTB" subtitle={loaded ? loaded.account.name : 'El Excel de xStation'} />
      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 32 }]}>
        {!loaded && (
          <>
            <View style={styles.card}>
              <AppText weight="bold" size={15}>
                Cómo sacar el Excel
              </AppText>
              <AppText size={14} color={colors.textMuted} style={styles.lines}>
                1. Entra a xStation desde el navegador (la app del celular no exporta las posiciones abiertas).{'\n'}
                2. Abre el historial de la cuenta, elige desde cuándo y toca Exportar.{'\n'}
                3. Pásate el archivo .xlsx al celular y elígelo aquí.
              </AppText>
            </View>
            <AppText size={13} color={colors.textMuted} style={styles.lines}>
              Cada compra y venta queda como operación. Importar el mismo reporte otra vez no repite nada. El archivo no sale del celular.
            </AppText>
            <PillButton label="Elegir el Excel" icon="file-plus" onPress={pick} busy={busy} wide />
          </>
        )}

        {loaded && plan && (
          <>
            <View style={styles.card}>
              <AppText size={13} color={colors.textMuted}>
                {loaded.name}
                {loaded.report.accountNumber ? ` · cuenta ${loaded.report.accountNumber}` : ''}
              </AppText>
              <Row label="Compras nuevas" value={String(buys)} />
              {sells > 0 && <Row label="Ventas nuevas" value={String(sells)} />}
              {plan.knownTrades > 0 && <Row label="Ya estaban en la app" value={String(plan.knownTrades)} />}
              {loaded.report.skipped.length > 0 && <Row label="No se importan (canceladas o incompletas)" value={String(loaded.report.skipped.length)} />}
            </View>

            {plan.newTrades.length > 0 && (
              <View style={styles.card}>
                {plan.newTrades.map((t) => (
                  <View key={t.source_ref} style={styles.trade}>
                    <AppText weight="bold" size={14} style={styles.flex}>
                      {t.side === 'buy' ? 'Compra' : 'Venta'} {t.instrument.symbol}
                    </AppText>
                    <AppText size={13} color={colors.textMuted}>
                      {(t.quantity_e6 / 1e6).toLocaleString('es-CO', { maximumFractionDigits: 6 })} × {(t.price_e4 / 1e4).toLocaleString('es-CO', { minimumFractionDigits: 2 })} · {dayLabel(new Date(t.executed_at)).toLowerCase()}
                    </AppText>
                  </View>
                ))}
              </View>
            )}

            {loaded.report.skipped.length > 0 && (
              <View style={styles.card}>
                {loaded.report.skipped.map((s, i) => (
                  <AppText key={`${s.source_ref}-${i}`} size={13} color={colors.textMuted}>
                    {s.reason}: {s.description}
                  </AppText>
                ))}
              </View>
            )}

            {plan.newCash.length > 0 && (
              <View style={styles.card}>
                <View style={styles.toggleRow}>
                  <View style={styles.flex}>
                    <AppText weight="bold" size={15}>
                      Sumar la plata al saldo libre
                    </AppText>
                    <AppText size={13} color={colors.textMuted}>
                      Depósitos, dividendos e impuestos. No cuentan como gasto ni ingreso.
                    </AppText>
                  </View>
                  <Toggle value={includeCash} onValueChange={setIncludeCash} accessibilityLabel="Sumar la plata al saldo libre" />
                </View>
                {plan.newCash.map((c) => (
                  <Row key={c.source_ref} label={`${c.label}${c.symbol ? ` ${c.symbol.split('.')[0]}` : ''} · ${dayLabel(new Date(c.at)).toLowerCase()}`} value={money(c.amount_minor)} />
                ))}
                {plan.lookalikes.length > 0 && (
                  <View style={styles.warning}>
                    <Feather name="alert-triangle" size={15} color={colors.expense} />
                    <AppText size={13} color={colors.text} style={styles.flex}>
                      Ya hay un movimiento parecido en la cuenta ({plan.lookalikes.map((l) => `${l.title} ${money(l.amount)}`).join(', ')}). Si es el mismo depósito, déjalo apagado o borra ese movimiento antes, para no contarlo dos veces.
                    </AppText>
                  </View>
                )}
              </View>
            )}

            <View style={styles.card}>
              <Row label="Saldo libre hoy" value={money(plan.cashNow)} />
              <Row label="Saldo libre después" value={money(includeCash ? plan.cashAfter : plan.cashAfterWithoutCash)} strong />
              <AppText size={12} color={colors.textMuted}>
                Debería ser lo que XTB muestra como saldo libre. Si no, después puedes cuadrarlo en los datos de la cuenta.
              </AppText>
            </View>

            <PillButton label={plan.newTrades.length === 0 && (!includeCash || plan.newCash.length === 0) ? 'Nada nuevo' : 'Importar'} icon="download" onPress={save} busy={busy} disabled={plan.newTrades.length === 0 && (!includeCash || plan.newCash.length === 0)} wide />
            <PillButton label="Elegir otro archivo" icon={null} variant="secondary" onPress={pick} disabled={busy} wide />
          </>
        )}
      </ScrollView>
    </View>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <AppText size={14} color={strong ? colors.text : colors.textMuted} weight={strong ? 'bold' : 'regular'} style={styles.flex}>
        {label}
      </AppText>
      <AppText size={14} weight="bold">
        {value}
      </AppText>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 12,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: 16,
    gap: 8,
  },
  lines: {
    lineHeight: 21,
  },
  flex: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  trade: {
    gap: 2,
    paddingVertical: 4,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingBottom: 4,
  },
  warning: {
    flexDirection: 'row',
    gap: 8,
    padding: 12,
    borderRadius: radius.sm,
    backgroundColor: colors.expenseSoft,
  },
}));
