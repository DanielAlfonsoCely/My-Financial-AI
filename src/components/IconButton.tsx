import { Feather } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from './ThemeProvider';


interface Props {
  icon: ComponentProps<typeof Feather>['name'];
  onPress: () => void;
  label: string;
  size?: number;
  color?: string;
  background?: string;
  diameter?: number;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
}

export function IconButton({
  icon,
  onPress,
  label,
  size = 20,
  color,
  background = 'transparent',
  diameter = 40,
  style,
  disabled,
}: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      disabled={disabled}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [
        styles.base,
        { width: diameter, height: diameter, borderRadius: diameter / 2, backgroundColor: background },
        pressed && styles.pressed,
        style,
      ]}
    >
      <Feather name={icon} size={size} color={color ?? colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
});
