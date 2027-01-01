import { LilitaOne_400Regular, useFonts } from '@expo-google-fonts/lilita-one';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { StoreProvider } from '../data/store';
import { SessionProvider } from '../multi/SessionContext';
import { colors } from '../ui/theme';

export default function RootLayout() {
  const [loaded, error] = useFonts({ LilitaOne_400Regular });
  if (!loaded && !error) return null;

  return (
    <StoreProvider>
      <SessionProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.night } }}>
          {/* Swiping a card right from the edge must not count as "go back". */}
          <Stack.Screen name="game" options={{ gestureEnabled: false }} />
        </Stack>
      </SessionProvider>
    </StoreProvider>
  );
}
