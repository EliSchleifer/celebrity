import { ScrollView, StyleSheet, View } from 'react-native';

import { ROUNDS, type GameState } from '../game/engine.ts';
import { Body, Button, Screen, Title } from '../ui/components';
import { colors, teamColors } from '../ui/theme';

type Props = {
  game: GameState;
  /** False on phones that aren't up next. */
  mine: boolean;
  onStart: () => void;
  onQuit: () => void;
};

/** Hand-over screen: no names are visible until the clue-giver taps start. */
export function ReadyScreen({ game, mine, onStart, onQuit }: Props) {
  const round = ROUNDS[game.round];
  return (
    <Screen
      color={teamColors[game.team]}
      footer={
        <>
          {mine ? (
            <Button label={`Start ${game.seconds} seconds`} color={colors.paper} onPress={onStart} />
          ) : (
            <Body style={styles.rule}>Waiting for their clue-giver to start.</Body>
          )}
          <Button label="Quit game" color="transparent" textColor="#fff" onPress={onQuit} />
        </>
      }
    >
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.main}>
          <Title size={22}>
            Round {game.round + 1} of {ROUNDS.length}
          </Title>
          <Title size={54}>{round.title}</Title>
          <Body style={styles.rule}>{round.rule}</Body>
          {game.roundFresh && <Body style={styles.rule}>{round.detail}</Body>}
        </View>
        <View style={styles.main}>
          <Body style={styles.rule}>{!mine ? 'Up next' : game.roundFresh ? 'Starting team' : 'Clue-giver from'}</Body>
          <Title size={44} numberOfLines={1} adjustsFontSizeToFit>
            {game.teams[game.team]}
          </Title>
          <Body style={styles.rule}>
            {game.hat.length} {game.hat.length === 1 ? 'name' : 'names'} in the hat
          </Body>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, justifyContent: 'space-evenly', gap: 20 },
  main: { alignItems: 'center', gap: 8 },
  rule: { color: '#fff', textAlign: 'center' },
});
