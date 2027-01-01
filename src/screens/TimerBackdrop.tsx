import type { ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { Screen } from '../ui/components';
import { colors } from '../ui/theme';

/** The team's colour drains down the screen as time runs out. `share` is the time left, 0 to 1. */
export function TimerBackdrop({ color, share, children }: { color: string; share: number; children: ReactNode }) {
  const { height } = useWindowDimensions();
  return (
    <View style={styles.root}>
      <View
        style={[StyleSheet.absoluteFill, { backgroundColor: color, transform: [{ translateY: height * (1 - share) }] }]}
      />
      <Screen color="transparent">{children}</Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.night, overflow: 'hidden' },
});
