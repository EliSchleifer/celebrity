import { LilitaOne_400Regular, useFonts } from '@expo-google-fonts/lilita-one';
import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';

import { migrate } from '../data/db.ts';
import { GameProvider } from '../game/GameContext';
import { colors } from '../ui/theme';

export default function RootLayout() {
  const [loaded, error] = useFonts({ LilitaOne_400Regular });
  if (!loaded && !error) return null;

  return (
    <SQLiteProvider databaseName="celebrity.db" onInit={migrate}>
      <GameProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.night } }} />
      </GameProvider>
    </SQLiteProvider>
  );
}
