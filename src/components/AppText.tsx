import { StyleSheet, Text, type TextProps } from 'react-native';

import { fonts } from '../theme';
import { useTheme } from './ThemeProvider';

type Weight = keyof typeof fonts;

interface Props extends TextProps {
  weight?: Weight;
  size?: number;
  color?: string;
}

/** Text with the app font. React Native does not inherit fonts, so every label goes through here. */
export function AppText({ weight = 'regular', size = 15, color, style, ...rest }: Props) {
  const { colors } = useTheme();
  return (
    <Text
      {...rest}
      style={[styles.base, { fontFamily: fonts[weight], fontSize: size, color: color ?? colors.text }, style]}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    includeFontPadding: false,
  },
});
