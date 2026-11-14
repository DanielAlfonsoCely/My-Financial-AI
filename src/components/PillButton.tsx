import { Feather } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { ActivityIndicator, Pressable, type StyleProp, StyleSheet, type ViewStyle } from 'react-native';

import { radius } from '../theme';
import { AppText } from './AppText';
import { useTheme } from './ThemeProvider';

type Variant = 'primary' | 'secondary' | 'danger';

interface Props {
  label: string;
  onPress: () => void;
  /** Feather icon before the label; `null` for none. */
  icon?: ComponentProps<typeof Feather>['name'] | null;
  disabled?: boolean;
  busy?: boolean;
  /** primary: app color with Tinta text. secondary: gray chip. danger: red with white text. */
  variant?: Variant;
  /** Grows to fill its row (sheet buttons) instead of hugging the label. */
  wide?: boolean;
  /** Taller button for the main action at the bottom of a sheet ("Guardar", "Listo"). */
  large?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

/** The app's button. The main one is the pastel app color with Tinta text (white would not be readable). */
export function PillButton({
  label,
  onPress,
  icon = 'arrow-right',
  disabled,
  busy,
  variant = 'primary',
  wide,
  large,
  style,
  accessibilityLabel,
}: Props) {
  const { colors, accent } = useTheme();
  const off = disabled || busy;
  const background = off
    ? colors.chip
    : variant === 'primary'
      ? accent
      : variant === 'danger'
        ? colors.danger
        : colors.chip;
  const ink = off ? colors.textFaint : variant === 'danger' ? colors.onText : variant === 'primary' ? colors.ink : colors.text;

  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      style={({ pressed }) => [
        styles.button,
        large && styles.large,
        wide && styles.wide,
        { backgroundColor: background },
        pressed && styles.pressed,
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!off, busy: !!busy }}
    >
      {busy ? (
        <ActivityIndicator color={variant === 'primary' ? colors.ink : colors.text} />
      ) : (
        <>
          {icon && <Feather name={icon} size={large ? 18 : 16} color={ink} />}
          <AppText weight="bold" size={large ? 17 : 15} color={ink}>
            {label}
          </AppText>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 20,
    height: 48,
    borderRadius: radius.md,
  },
  large: {
    height: 56,
  },
  wide: {
    flex: 1,
    alignSelf: 'stretch',
  },
  pressed: {
    opacity: 0.8,
  },
});
