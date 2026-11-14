import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';

import { colors } from '../theme';
import { useAccent } from './AccentProvider';

interface Props {
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
}

const TRACK_W = 52;
const KNOB = 24;
const PAD = 3;

/** The app's own switch (instead of Android's): app-color track, Tinta knob. */
export function Toggle({ value, onValueChange, disabled, accessibilityLabel }: Props) {
  const { accent } = useAccent();
  const [pos] = useState(() => new Animated.Value(value ? 1 : 0));

  useEffect(() => {
    Animated.timing(pos, { toValue: value ? 1 : 0, duration: 160, useNativeDriver: true }).start();
  }, [value, pos]);

  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      disabled={disabled}
      hitSlop={8}
      style={[styles.hit, disabled && styles.disabled]}
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled: !!disabled }}
      accessibilityLabel={accessibilityLabel}
    >
      <Animated.View style={[styles.track, { backgroundColor: value ? accent : colors.border }]}>
        <Animated.View
          style={[
            styles.knob,
            { backgroundColor: value ? colors.text : colors.surface },
            { transform: [{ translateX: pos.interpolate({ inputRange: [0, 1], outputRange: [0, TRACK_W - KNOB - PAD * 2] }) }] },
          ]}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hit: {
    width: TRACK_W,
    height: 44,
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.4,
  },
  track: {
    width: TRACK_W,
    height: 30,
    borderRadius: 15,
    padding: PAD,
  },
  knob: {
    width: KNOB,
    height: KNOB,
    borderRadius: KNOB / 2,
  },
});
