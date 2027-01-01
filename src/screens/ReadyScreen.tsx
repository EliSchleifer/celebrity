import { StyleSheet, View } from 'react-native';

import { ROUNDS, type GameState } from '../game/engine.ts';
import { Body, Button, Screen, Title } from '../ui/components';
import { colors, teamColors } from '../ui/theme';

/** Hand-over screen: no names are visible until the clue-giver taps start. */
export function ReadyScreen({ game, onStart, onQuit }: { game: GameState; onStart: () => void; onQuit: () => void }) {
  const round = ROUNDS[game.round];
  return (
    <Screen color={teamColors[game.team]}>
      <View style={styles.main}>
        <Title size={22}>
          Round {game.round + 1} of {ROUNDS.length}
        </Title>
        <Title size={54}>{round.title}</Title>
        <Body style={styles.rule}>{round.rule}</Body>
        {game.roundFresh && <Body style={styles.rule}>{round.detail}</Body>}
      </View>
      <View style={styles.main}>
        <Body style={styles.rule}>{game.roundFresh ? 'Starting team' : 'Pass the phone to'}</Body>
        <Title size={44} numberOfLines={1} adjustsFontSizeToFit>
          {game.teams[game.team]}
        </Title>
        <Body style={styles.rule}>
          {game.hat.length} {game.hat.length === 1 ? 'name' : 'names'} in the hat
        </Body>
      </View>
      <View style={{ gap: 12 }}>
        <Button label={`Start ${game.seconds} seconds`} color={colors.paper} onPress={onStart} />
        <Button label="Quit game" color="transparent" textColor="#fff" onPress={onQuit} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  main: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 8 },
  rule: { color: '#fff', textAlign: 'center' },
});
