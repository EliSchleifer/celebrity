import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

import type { Action, GameState } from '../game/engine.ts';
import { Body, Button, Screen, Title, useLandscape } from '../ui/components';
import { colors, teamColors } from '../ui/theme';

/** Lets the table fix mis-taps and settle arguments before the points count. */
export function ReviewScreen({ game, dispatch }: { game: GameState; dispatch: (action: Action) => void }) {
  const landscape = useLandscape();
  const got = game.results.filter((r) => r.got).length;

  // Accept sits where Skip was, so ignore taps still coming in from the turn.
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setArmed(true), 800);
    return () => clearTimeout(id);
  }, []);

  return (
    <Screen
      color={teamColors[game.team]}
      footer={
        <Button
          label="Accept"
          color={colors.paper}
          disabled={!armed}
          style={!armed && { opacity: 0.5 }}
          onPress={() => dispatch({ type: 'acceptTurn' })}
        />
      }
    >
      <Title size={landscape ? 30 : 46}>
        {got} {got === 1 ? 'name' : 'names'} guessed
      </Title>
      <Body style={styles.hint}>Tap a name to change it. Missed names go back in the hat.</Body>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.list}>
        {game.results.map((result, index) => (
          <Pressable
            key={result.card.name}
            accessibilityRole="checkbox"
            accessibilityLabel={result.card.name}
            aria-checked={result.got}
            onPress={() => dispatch({ type: 'toggle', index })}
            style={[styles.row, !result.got && { opacity: 0.65 }]}
          >
            <Body style={styles.name}>{result.card.name}</Body>
            <Body style={{ color: result.got ? colors.yes : colors.no, fontWeight: '800' }}>
              {result.got ? '✓ Got it' : '✕ Missed'}
            </Body>
          </Pressable>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hint: { textAlign: 'center', color: '#fff', fontSize: 16, marginVertical: 12 },
  list: { gap: 8, paddingBottom: 16 },
  row: {
    minHeight: 50,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: colors.paper,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  name: { flex: 1, color: colors.ink, fontWeight: '600' },
});
