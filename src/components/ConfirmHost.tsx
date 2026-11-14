import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { onConfirmRequest, type ConfirmRequest } from '../lib/confirm';
import { AppText } from './AppText';
import { PillButton } from './PillButton';
import { Sheet } from './Sheet';
import { useTheme } from './ThemeProvider';

type Pending = ConfirmRequest & { resolve: (ok: boolean) => void };

/** Draws the requests of confirm() and notice() one at a time. Mounted once in the root layout. */
export function ConfirmHost() {
  const { colors } = useTheme();
  const [current, setCurrent] = useState<Pending | null>(null);
  const queue = useRef<Pending[]>([]);

  useEffect(
    () =>
      onConfirmRequest((request) => {
        setCurrent((shown) => {
          if (shown) {
            queue.current.push(request);
            return shown;
          }
          return request;
        });
      }),
    [],
  );

  const answer = (ok: boolean) => {
    if (!current) return;
    current.resolve(ok);
    setCurrent(queue.current.shift() ?? null);
  };

  return (
    <Sheet visible={!!current} onClose={() => answer(false)} title={current?.title}>
      {current && (
        <View style={styles.body}>
          {current.message ? (
            <AppText size={15} color={colors.textMuted} style={styles.message}>
              {current.message}
            </AppText>
          ) : null}
          <View style={styles.buttons}>
            {current.cancelLabel && (
              <PillButton label={current.cancelLabel} variant="secondary" icon={null} wide onPress={() => answer(false)} />
            )}
            <PillButton
              label={current.confirmLabel}
              variant={current.destructive ? 'danger' : 'primary'}
              icon={null}
              wide
              onPress={() => answer(true)}
            />
          </View>
        </View>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: 20,
    gap: 20,
  },
  message: {
    lineHeight: 21,
  },
  buttons: {
    flexDirection: 'row',
    gap: 10,
  },
});
