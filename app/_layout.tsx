import { BricolageGrotesque_700Bold } from '@expo-google-fonts/bricolage-grotesque';
import { Figtree_400Regular, Figtree_600SemiBold, Figtree_700Bold, useFonts } from '@expo-google-fonts/figtree';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { migrateDatabase } from '../src/db/migrations';
import { ConfirmHost } from '../src/components/ConfirmHost';
import { ToastHost } from '../src/components/ToastHost';
import { useCheckpointOnBackground } from '../src/hooks/useCheckpointOnBackground';
import { LockProvider } from '../src/security/LockProvider';
import { ThemeProvider, useTheme } from '../src/components/ThemeProvider';

SplashScreen.preventAutoHideAsync();

const DATABASE_NAME = 'finanzas.db';

/** Lives inside SQLiteProvider only to reach the database. Renders nothing. */
function DatabaseCare() {
  useCheckpointOnBackground();
  return null;
}

/** Everything that paints with the theme: lives inside ThemeProvider. */
function AppShell() {
  const { colors, scheme } = useTheme();
  return (
    <>
    <DatabaseCare />
    <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="onboarding" options={{ animation: 'fade', gestureEnabled: false }} />
      <Stack.Screen name="transaction" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      <Stack.Screen name="voice" options={{ presentation: 'modal', animation: 'fade' }} />
      <Stack.Screen name="chat" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      <Stack.Screen name="settings" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      <Stack.Screen name="category" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      <Stack.Screen name="budget" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      <Stack.Screen name="list-edit" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      <Stack.Screen name="account" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      <Stack.Screen name="account-group" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      <Stack.Screen name="trade" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      <Stack.Screen name="investments" />
      <Stack.Screen name="xtb-import" />
      <Stack.Screen name="prices" />
      <Stack.Screen name="security" />
      <Stack.Screen name="categories" />
      <Stack.Screen name="budgets" />
      <Stack.Screen name="tags" />
      <Stack.Screen name="recurring" />
      <Stack.Screen name="lists" />
      <Stack.Screen name="ai-rules" />
      <Stack.Screen name="ai" />
      <Stack.Screen name="dev" />
      <Stack.Screen name="appearance" />
    </Stack>
    <ConfirmHost />
    <ToastHost />
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Figtree_400Regular,
    Figtree_600SemiBold,
    Figtree_700Bold,
    BricolageGrotesque_700Bold,
  });
  const fontsReady = fontsLoaded || !!fontError;
  const [lockReady, setLockReady] = useState(false);
  const onLockReady = useCallback(() => setLockReady(true), []);

  // Keep the splash until we know whether to show the lock, so the data never flashes.
  useEffect(() => {
    if (fontsReady && lockReady) SplashScreen.hideAsync();
  }, [fontsReady, lockReady]);

  if (!fontsReady) return null;

  return (
    <SafeAreaProvider>
      <LockProvider onReady={onLockReady}>
        <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDatabase}>
          <ThemeProvider>
            <AppShell />
          </ThemeProvider>
        </SQLiteProvider>
      </LockProvider>
    </SafeAreaProvider>
  );
}
