import { Feather } from '@expo/vector-icons';
import { useSQLiteContext } from 'expo-sqlite';
import type { ComponentProps } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '../src/components/AppText';
import { ScreenHeader } from '../src/components/ScreenHeader';
import { setSetting } from '../src/db/repo';
import { type AccentName, accents, categoryPalette, radius, type ThemeName } from '../src/theme';
import { ACCENT_SETTING, makeStyles, THEME_SETTING, useTheme } from '../src/components/ThemeProvider';

const THEMES: { key: ThemeName; label: string; icon: ComponentProps<typeof Feather>['name'] }[] = [
  { key: 'system', label: 'Sistema', icon: 'smartphone' },
  { key: 'light', label: 'Claro', icon: 'sun' },
  { key: 'dark', label: 'Oscuro', icon: 'moon' },
];

const ACCENT_OPTIONS: { name: AccentName; label: string }[] = [
  { name: 'lila', label: 'Lila' },
  { name: 'azul', label: 'Azul' },
];

/** "Apariencia": the theme and the app color. Category colors are chosen on each category. */
export default function AppearanceScreen() {
  const current = useTheme();
  const { colors } = current;
  const styles = useStyles();
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 8 }]}>
      <ScreenHeader title="Apariencia" />
      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 24 }]}>
        <AppText weight="semibold" size={13} color={colors.textMuted}>
          Tema
        </AppText>
        <View style={styles.themes}>
          {THEMES.map((t) => {
            const selected = current.theme === t.key;
            return (
              <Pressable
                key={t.key}
                onPress={() => setSetting(db, THEME_SETTING, t.key)}
                style={[styles.theme, selected ? styles.selected : styles.idle]}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={t.label}
              >
                <Feather name={t.icon} size={16} color={colors.text} />
                <AppText weight="bold" size={14}>
                  {t.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        <AppText size={13} color={colors.textMuted} style={styles.note}>
          {current.theme === 'system'
            ? `Sigue al celular: ahora está en ${current.scheme === 'dark' ? 'oscuro' : 'claro'}.`
            : 'Se queda así aunque el celular cambie.'}
        </AppText>

        <AppText weight="semibold" size={13} color={colors.textMuted} style={styles.section}>
          Color de la app
        </AppText>
        <View style={styles.accents}>
          {ACCENT_OPTIONS.map((o) => {
            const selected = current.name === o.name;
            const a = accents[current.scheme][o.name];
            return (
              <Pressable
                key={o.name}
                onPress={() => setSetting(db, ACCENT_SETTING, o.name)}
                style={[styles.accentCard, selected ? styles.selected : styles.idle]}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={o.label}
              >
                <View style={styles.accentHead}>
                  <AppText weight="bold" size={16}>
                    {o.label}
                  </AppText>
                  {selected ? (
                    <View style={styles.check}>
                      <Feather name="check" size={14} color={colors.onText} />
                    </View>
                  ) : (
                    <View style={styles.checkSpace} />
                  )}
                </View>
                <View style={styles.sample}>
                  <View style={[styles.sampleButton, { backgroundColor: a.accent }]}>
                    <AppText weight="bold" size={13} color={colors.ink}>
                      Guardar
                    </AppText>
                  </View>
                  <View style={[styles.sampleDot, { backgroundColor: a.accentSoft }]} />
                </View>
              </Pressable>
            );
          })}
        </View>
        <AppText size={13} color={colors.textMuted} style={styles.note}>
          Pinta los botones, el micrófono y lo seleccionado. No toca tus categorías.
        </AppText>

        <AppText weight="semibold" size={13} color={colors.textMuted} style={styles.section}>
          Colores para tus categorías y presupuestos
        </AppText>
        <View style={styles.palette}>
          {categoryPalette.map((c) => (
            <View key={c} style={styles.swatchCell}>
              <View style={[styles.swatch, { backgroundColor: current.tone(c).fill }]} />
            </View>
          ))}
        </View>
        <AppText size={13} color={colors.textMuted} style={styles.note}>
          Eliges uno al crear o editar cada categoría. Son los 16 pastel que ya tiene la app.
        </AppText>
      </ScrollView>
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
    paddingTop: 8,
    gap: 10,
  },
  section: {
    paddingTop: 10,
  },
  note: {
    lineHeight: 18,
  },
  themes: {
    flexDirection: 'row',
    gap: 8,
  },
  theme: {
    flex: 1,
    height: 48,
    borderRadius: 16,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  selected: {
    borderWidth: 2,
    borderColor: colors.text,
  },
  idle: {
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  accents: {
    flexDirection: 'row',
    gap: 10,
  },
  accentCard: {
    flex: 1,
    borderRadius: 22,
    backgroundColor: colors.surface,
    padding: 14,
    gap: 12,
  },
  accentHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  check: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkSpace: {
    width: 22,
    height: 22,
  },
  sample: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sampleButton: {
    flex: 1,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sampleDot: {
    width: 38,
    height: 38,
    borderRadius: 19,
  },
  palette: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: 11,
  },
  swatchCell: {
    width: `${100 / 8}%`,
    aspectRatio: 1,
    padding: 5,
  },
  swatch: {
    flex: 1,
    borderRadius: 999,
  },
}));
