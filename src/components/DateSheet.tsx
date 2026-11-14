import { useEffect, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { startOfDay } from '../lib/dates';
import { fonts, radius } from '../theme';
import { AppText } from './AppText';
import { MonthGrid } from './MonthGrid';
import { PillButton } from './PillButton';
import { Sheet } from './Sheet';
import { makeStyles, useTheme } from './ThemeProvider';

interface Props {
  visible: boolean;
  onClose: () => void;
  value: Date;
  /** The chosen day (and time when `withTime`). The caller keeps whatever time it needs otherwise. */
  onPick: (date: Date) => void;
  title?: string;
  /** Also ask for the hour and minute (orders on the broker). Movements only have a day. */
  withTime?: boolean;
  /** Days that get a dot, by month. Called when the visible month changes. */
  loadMarked?: (monthStart: Date) => Promise<ReadonlySet<number>>;
}

const DAY_MS = 86_400_000;
const two = (n: number) => String(n).padStart(2, '0');
const digits = (text: string) => text.replace(/\D/g, '').slice(0, 2);

/** The app's own day picker (no native dialog): Hoy / Ayer shortcuts, a month grid, nothing in the future. */
export function DateSheet({ visible, onClose, title = '¿Qué día fue?', ...rest }: Props) {
  return (
    <Sheet visible={visible} onClose={onClose} title={title}>
      {/* Mounted only while open, so every opening starts from the current value. */}
      {visible && <DatePicker onClose={onClose} {...rest} />}
    </Sheet>
  );
}

function DatePicker({ onClose, value, onPick, withTime, loadMarked }: Omit<Props, 'visible' | 'title'>) {
  const styles = useStyles();
  const { colors, accentDeep } = useTheme();
  const today = startOfDay(new Date()).getTime();
  const [day, setDay] = useState(() => startOfDay(value).getTime());
  const [month, setMonth] = useState(() => new Date(value.getFullYear(), value.getMonth(), 1));
  const [hour, setHour] = useState(() => two(value.getHours()));
  const [minute, setMinute] = useState(() => two(value.getMinutes()));
  const [marked, setMarked] = useState<ReadonlySet<number>>(new Set());

  useEffect(() => {
    if (!loadMarked) return;
    let alive = true;
    loadMarked(month)
      .then((days) => alive && setMarked(days))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [month, loadMarked]);

  const yesterday = startOfDay(new Date(today - DAY_MS / 2)).getTime();
  const jump = (target: number) => {
    setDay(target);
    const d = new Date(target);
    setMonth(new Date(d.getFullYear(), d.getMonth(), 1));
  };

  const h = Number(hour);
  const m = Number(minute);
  const timeOk = !withTime || (hour !== '' && minute !== '' && h <= 23 && m <= 59);

  const done = () => {
    if (!timeOk) return;
    const d = new Date(day);
    if (withTime) d.setHours(h, m, 0, 0);
    onPick(d);
    onClose();
  };

  const shortcut = (label: string, target: number) => {
    const active = day === target;
    return (
      <Pressable
        onPress={() => jump(target)}
        style={[styles.shortcut, { backgroundColor: active ? colors.text : colors.chip }]}
        accessibilityRole="button"
        accessibilityState={{ selected: active }}
      >
        <AppText weight={active ? 'bold' : 'semibold'} size={14} color={active ? colors.onText : colors.text}>
          {label}
        </AppText>
      </Pressable>
    );
  };

  return (
    <View style={styles.body}>
        <View style={styles.shortcuts}>
          {shortcut('Hoy', today)}
          {shortcut('Ayer', yesterday)}
        </View>

        <MonthGrid month={month} onMonthChange={setMonth} isSelected={(d) => d === day} onPick={setDay} maxDay={today} marked={marked} />

        {loadMarked && (
          <View style={styles.legend}>
            <View style={[styles.legendDot, { backgroundColor: accentDeep }]} />
            <AppText size={13} color={colors.textMuted}>
              Días con movimientos
            </AppText>
          </View>
        )}

        {withTime && (
          <View style={styles.timeRow}>
            <AppText weight="semibold" size={14} color={colors.textMuted} style={styles.flex}>
              Hora de la orden
            </AppText>
            <TextInput
              value={hour}
              onChangeText={(t) => setHour(digits(t))}
              keyboardType="number-pad"
              maxLength={2}
              selectTextOnFocus
              style={[styles.timeInput, { borderColor: h > 23 ? colors.danger : colors.border }]}
              accessibilityLabel="Hora (0 a 23)"
            />
            <AppText weight="bold" size={18}>
              :
            </AppText>
            <TextInput
              value={minute}
              onChangeText={(t) => setMinute(digits(t))}
              keyboardType="number-pad"
              maxLength={2}
              selectTextOnFocus
              style={[styles.timeInput, { borderColor: m > 59 ? colors.danger : colors.border }]}
              accessibilityLabel="Minutos"
            />
          </View>
        )}

        <PillButton label="Listo" icon={null} large wide onPress={done} disabled={!timeOk} />
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  body: {
    paddingHorizontal: 16,
    gap: 12,
  },
  shortcuts: {
    flexDirection: 'row',
    gap: 6,
  },
  shortcut: {
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  flex: {
    flex: 1,
  },
  timeInput: {
    width: 56,
    height: 48,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    backgroundColor: colors.surface,
    textAlign: 'center',
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.text,
  },
}));
