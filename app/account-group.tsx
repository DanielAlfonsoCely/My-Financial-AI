import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '../src/components/AppText';
import { ScreenHeader } from '../src/components/ScreenHeader';
import { createAccountGroup, deleteAccountGroup, listAccountGroups, moveAccountGroup, updateAccountGroup } from '../src/db/repo';
import { useKeyboardInset } from '../src/hooks/useKeyboardInset';
import { categoryPalette, fonts, radius } from '../src/theme';
import { lastEmoji } from '../src/lib/text';
import { showToast } from '../src/lib/toast';
import { confirm } from '../src/lib/confirm';
import { makeStyles, useTheme } from '../src/components/ThemeProvider';

/** Create, rename, recolor, reorder or delete a group of accounts ("Efectivo", "Bancos"). */
export default function AccountGroupScreen() {
  const styles = useStyles();
  const { colors, accent, tone } = useTheme();
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const keyboard = useKeyboardInset();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editingId = typeof id === 'string' && id ? id : null;
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('');
  // null = the panel picks one by the group's position.
  const [color, setColor] = useState<string | null>(null);

  useEffect(() => {
    if (!editingId) return;
    listAccountGroups(db).then((groups) => {
      const group = groups.find((g) => g.id === editingId);
      if (group) {
        setName(group.name);
        setEmoji(group.emoji);
        setColor(group.color ?? null);
      }
    });
  }, [db, editingId]);

  const save = async () => {
    try {
      if (editingId) await updateAccountGroup(db, editingId, name, emoji, color);
      else await createAccountGroup(db, name, emoji, color);
      router.back();
    } catch (error) {
      showToast({ kind: 'error', title: 'No se pudo guardar', subtitle: error instanceof Error ? error.message : String(error) });
    }
  };

  const remove = () => {
    if (!editingId) return;
    void confirm({ title: `Eliminar "${name}"`, message: 'Sus cuentas no se borran: quedan sin grupo.', confirmLabel: 'Eliminar', destructive: true }).then(async (ok) => {
      if (!ok) return;
      try {
        await deleteAccountGroup(db, editingId);
        router.back();
      } catch (error) {
        showToast({ kind: 'error', title: 'No se pudo eliminar', subtitle: error instanceof Error ? error.message : String(error) });
      }
    });
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 8 }]} onLayout={keyboard.onLayout}>
      <ScreenHeader title={editingId ? 'Editar grupo' : 'Nuevo grupo'} subtitle="Para ver juntas las cuentas que van juntas: Efectivo, Bancos…" />
      <View style={styles.body}>
        <View style={styles.nameRow}>
          <View style={[styles.tile, color ? { backgroundColor: tone(color).fill } : null]}>
            <TextInput
              value={emoji}
              onChangeText={(text) => setEmoji(lastEmoji(text))}
              placeholder="🗂️"
              style={styles.emoji}
              accessibilityLabel="Emoji del grupo"
            />
          </View>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Nombre del grupo"
            placeholderTextColor={colors.textFaint}
            autoFocus={!editingId}
            maxLength={30}
            onSubmitEditing={save}
            style={styles.name}
          />
        </View>

        <View style={styles.colorBlock}>
          <AppText weight="semibold" size={12} color={colors.textMuted}>
            Color
          </AppText>
          <View style={styles.swatches}>
            <Pressable
              onPress={() => setColor(null)}
              style={[styles.swatch, styles.autoSwatch, color === null && styles.swatchActive]}
              accessibilityLabel="Color automático"
              accessibilityState={{ selected: color === null }}
            >
              <AppText weight="bold" size={10} color={colors.textMuted}>
                Auto
              </AppText>
            </Pressable>
            {categoryPalette.map((c) => (
              <Pressable
                key={c}
                onPress={() => setColor(c)}
                style={[styles.swatch, { backgroundColor: tone(c).fill }, c === color && styles.swatchActive]}
                accessibilityLabel={`Color ${c}`}
                accessibilityState={{ selected: c === color }}
              />
            ))}
          </View>
        </View>

        {editingId && (
          <View style={styles.actions}>
            <Pressable style={styles.action} onPress={() => moveAccountGroup(db, editingId, -1)}>
              <Feather name="arrow-up" size={16} color={colors.text} />
              <AppText weight="bold" size={14}>
                Subir
              </AppText>
            </Pressable>
            <Pressable style={styles.action} onPress={() => moveAccountGroup(db, editingId, 1)}>
              <Feather name="arrow-down" size={16} color={colors.text} />
              <AppText weight="bold" size={14}>
                Bajar
              </AppText>
            </Pressable>
            <Pressable style={styles.action} onPress={remove}>
              <Feather name="trash-2" size={16} color={colors.danger} />
              <AppText weight="bold" size={14} color={colors.danger}>
                Eliminar
              </AppText>
            </Pressable>
          </View>
        )}
      </View>

      <View style={[styles.bottom, { paddingBottom: keyboard.inset > 0 ? 12 : insets.bottom + 12 }]}>
        <Pressable onPress={save} disabled={!name.trim()} style={[styles.saveButton, { backgroundColor: accent }, !name.trim() && styles.disabled]}>
          <Feather name="check" size={20} color={colors.ink} />
          <AppText weight="bold" size={17} color={colors.ink}>
            Guardar
          </AppText>
        </Pressable>
      </View>
      <View style={{ height: keyboard.inset }} />
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  body: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    gap: 24,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  tile: {
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    backgroundColor: colors.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 30,
    textAlign: 'center',
    padding: 0,
    minWidth: 48,
    color: colors.text,
  },
  name: {
    flex: 1,
    fontFamily: fonts.extrabold,
    fontSize: 26,
    color: colors.text,
    padding: 0,
    includeFontPadding: false,
  },
  colorBlock: {
    gap: 8,
  },
  swatches: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  swatch: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  autoSwatch: {
    backgroundColor: colors.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchActive: {
    borderColor: colors.text,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.chip,
  },
  bottom: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  saveButton: {
    height: 56,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  disabled: {
    opacity: 0.35,
  },
}));
