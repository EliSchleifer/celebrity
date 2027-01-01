import { FlatList, StyleSheet, View } from 'react-native';

import type { GameState } from '../game/engine.ts';
import { Body, Button, Screen, Title } from '../ui/components';
import { colors } from '../ui/theme';

/** Shown once, after round one, so nobody plays the harder rounds blind. `onNext` is null on guest phones. */
export function LearnScreen({ game, onNext }: { game: GameState; onNext: (() => void) | null }) {
  const cards = [...game.deck].sort((a, b) => a.name.localeCompare(b.name));
  return (
    <Screen
      footer={
        onNext ? (
          <Button label="On to round 2" onPress={onNext} />
        ) : (
          <Body style={styles.hint}>The host starts round 2.</Body>
        )
      }
    >
      <Title>{"Who's who"}</Title>
      <Body style={styles.hint}>Read these together. The same {cards.length} names come back in round 2.</Body>
      <FlatList
        data={cards}
        keyExtractor={(card) => card.name}
        style={{ flex: 1 }}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Title size={22} style={styles.name}>
              {item.name}
            </Title>
            <Body style={styles.description}>{item.description}</Body>
          </View>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hint: { textAlign: 'center', color: colors.mist, marginVertical: 12 },
  list: { gap: 10, paddingBottom: 16 },
  card: { backgroundColor: colors.paper, borderRadius: 14, padding: 16, gap: 4 },
  name: { color: colors.ink, textAlign: 'left' },
  description: { color: colors.ink, fontSize: 17, lineHeight: 24 },
});
