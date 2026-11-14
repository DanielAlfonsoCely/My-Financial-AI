import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { startOfDay } from '../lib/dates';
import { monthTitle } from '../lib/period';
import { colors } from '../theme';
import { useAccent } from './AccentProvider';
import { AppText } from './AppText';
import { IconButton } from './IconButton';

const WEEKDAYS = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'];

interface Props {
  /** First day of the month on screen. */
  month: Date;
  onMonthChange: (month: Date) => void;
  /** Local-midnight epoch ms of each day → is it painted as selected. */
  isSelected: (day: number) => boolean;
  onPick: (day: number) => void;
  /** Days after this one can't be picked (local midnight epoch ms). */
  maxDay?: number;
  /** Days that get a small dot (days with movements). */
  marked?: ReadonlySet<number>;
}

/** The app's month calendar (Monday first), shared by the range picker and the single-day picker. */
export function MonthGrid({ month, onMonthChange, isSelected, onPick, maxDay, marked }: Props) {
  const { accent, accentDeep } = useAccent();
  const today = startOfDay(new Date()).getTime();

  const cells = useMemo(() => {
    const year = month.getFullYear();
    const m = month.getMonth();
    // Monday-first offset: getDay() is 0 for Sunday.
    const lead = (new Date(year, m, 1).getDay() + 6) % 7;
    const days = new Date(year, m + 1, 0).getDate();
    return [
      ...Array.from({ length: lead }, () => null),
      ...Array.from({ length: days }, (_, i) => new Date(year, m, i + 1).getTime()),
    ];
  }, [month]);

  const nextMonth = new Date(month.getFullYear(), month.getMonth() + 1, 1).getTime();
  const canGoForward = maxDay === undefined || nextMonth <= maxDay;

  return (
    <View style={styles.wrap}>
      <View style={styles.titleRow}>
        <IconButton
          icon="chevron-left"
          label="Mes anterior"
          background={colors.chip}
          onPress={() => onMonthChange(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
        />
        <AppText weight="bold" size={16}>
          {monthTitle(month.getFullYear(), month.getMonth())}
        </AppText>
        <IconButton
          icon="chevron-right"
          label="Mes siguiente"
          background={colors.chip}
          color={canGoForward ? colors.text : colors.textFaint}
          disabled={!canGoForward}
          onPress={() => onMonthChange(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
        />
      </View>

      <View style={styles.grid}>
        {WEEKDAYS.map((d) => (
          <View key={d} style={styles.head}>
            <AppText weight="bold" size={11} color={colors.textMuted}>
              {d}
            </AppText>
          </View>
        ))}
        {cells.map((day, i) => {
          if (day === null) return <View key={`e${i}`} style={styles.cell} />;
          const selected = isSelected(day);
          const future = maxDay !== undefined && day > maxDay;
          const isToday = day === today;
          const dot = marked?.has(day);
          return (
            <Pressable
              key={day}
              style={styles.cell}
              onPress={() => onPick(day)}
              disabled={future}
              accessibilityRole="button"
              accessibilityState={{ selected, disabled: future }}
              accessibilityLabel={new Date(day).toLocaleDateString('es-CO', { day: 'numeric', month: 'long' })}
            >
              <View style={[styles.day, selected && { backgroundColor: accent }]}>
                <AppText
                  weight={selected || isToday ? 'bold' : 'semibold'}
                  size={16}
                  color={future ? colors.textFaint : isToday && !selected ? accentDeep : colors.text}
                >
                  {new Date(day).getDate()}
                </AppText>
                <View style={[styles.dot, dot && { backgroundColor: selected ? colors.text : accentDeep }]} />
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  head: {
    width: `${100 / 7}%`,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cell: {
    width: `${100 / 7}%`,
    height: 48,
    padding: 1,
  },
  day: {
    flex: 1,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingTop: 4,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
});
