import { LilitaOne_400Regular, useFonts } from '@expo-google-fonts/lilita-one';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { GameProvider } from '../game/GameContext';
import { colors } from '../ui/theme';

export default function RootLayout() {
  const [loaded, error] = useFonts({ LilitaOne_400Regular });
  if (!loaded && !error) return null;

  return (
    <GameProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.night } }} />
    </GameProvider>
  );
}
