import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { startOfDay } from '../../lib/dates';
import { rangeLabel } from '../../lib/period';
import { AppText } from '../AppText';
import { MonthGrid } from '../MonthGrid';
import { PillButton } from '../PillButton';
import { Sheet } from '../Sheet';
import { useTheme } from '../ThemeProvider';

interface Props {
  visible: boolean;
  onClose: () => void;
  /** Range in [start, end) epoch ms. */
  onApply: (start: number, end: number) => void;
}

/** Calendar to pick a custom range: first tap = start, second tap = end. */
export function RangeSheet({ visible, onClose, onApply }: Props) {
  const { colors } = useTheme();
  const today = startOfDay(new Date());
  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [first, setFirst] = useState<number | null>(null);
  const [last, setLast] = useState<number | null>(null);

  useEffect(() => {
    if (!visible) return;
    setFirst(null);
    setLast(null);
    setCursor(new Date(today.getFullYear(), today.getMonth(), 1));
    // Reset only when opening.
  }, [visible]);

  const tap = (day: number) => {
    if (first === null || last !== null) {
      setFirst(day);
      setLast(null);
    } else if (day < first) {
      setLast(first);
      setFirst(day);
    } else {
      setLast(day);
    }
  };

  const inRange = (day: number) => {
    if (first === null) return false;
    const end = last ?? first;
    return day >= first && day <= end;
  };

  // DST-safe "next day": build it from the calendar date instead of adding 24 h.
  const endExclusive = (day: number) => {
    const d = new Date(day);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
  };

  const apply = () => {
    if (first === null) return;
    onApply(first, endExclusive(last ?? first));
  };

  const footer =
    first === null ? 'Toca una fecha para comenzar tu rango' : rangeLabel(first, endExclusive(last ?? first));

  return (
    <Sheet visible={visible} onClose={onClose} closeOnLeft>
      <View style={styles.body}>
        <MonthGrid month={cursor} onMonthChange={setCursor} isSelected={inRange} onPick={tap} />

        <AppText weight={first === null ? 'regular' : 'bold'} size={13} color={first === null ? colors.textMuted : colors.text} style={styles.footer}>
          {footer}
        </AppText>

        <PillButton label="Aplicar" icon="check" large wide onPress={apply} disabled={first === null} />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: 16,
    gap: 8,
  },
  footer: {
    textAlign: 'center',
    paddingVertical: 6,
  },
});
