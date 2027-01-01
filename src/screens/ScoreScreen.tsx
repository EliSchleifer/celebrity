import { ScrollView, StyleSheet, View } from 'react-native';

import { leaders, ROUNDS, totalScore, type GameState } from '../game/engine.ts';
import { Body, Button, Screen, Title } from '../ui/components';
import { colors, teamColors } from '../ui/theme';

type Props = { game: GameState; guest: boolean; onNext: () => void; onPlayAgain: () => void; onHome: () => void };

export function ScoreScreen({ game, guest, onNext, onPlayAgain, onHome }: Props) {
  const over = game.phase === 'gameOver';
  const best = leaders(game);
  const lastRound = game.round === ROUNDS.length - 1;
  const heading = !over
    ? `Round ${game.round + 1} done`
    : best.length > 1
      ? "It's a tie!"
      : `${game.teams[best[0]]} wins!`;

  return (
    <Screen
      footer={
        over ? (
          <View style={{ gap: 12 }}>
            {guest ? (
              <Body style={styles.wait}>Stay here if the host starts another game.</Body>
            ) : (
              <Button label="Play again" onPress={onPlayAgain} />
            )}
            <Button label="Home" color={colors.plum} textColor={colors.paper} onPress={onHome} />
          </View>
        ) : guest ? (
          <Body style={styles.wait}>Waiting for the host.</Body>
        ) : (
          <Button
            label={game.round === 0 ? "See who's who" : lastRound ? 'See the winner' : 'Next round'}
            onPress={onNext}
          />
        )
      }
    >
      <ScrollView contentContainerStyle={styles.main}>
        <Title size={46}>{heading}</Title>
        {game.teams.map((team, t) => (
          <View key={t} style={[styles.team, { backgroundColor: teamColors[t] }, best.includes(t) && styles.best]}>
            <View style={{ flex: 1, gap: 4 }}>
              <Title size={26} style={{ textAlign: 'left' }} numberOfLines={1}>
                {team}
              </Title>
              <Body style={styles.rounds}>
                {ROUNDS.slice(0, game.round + 1)
                  .map((_, r) => `R${r + 1}: ${game.scores[t][r]}`)
                  .join('   ')}
              </Body>
            </View>
            <Title size={54}>{totalScore(game, t)}</Title>
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  main: { flexGrow: 1, justifyContent: 'center', gap: 16, paddingVertical: 16 },
  team: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 20,
    padding: 20,
    borderWidth: 4,
    borderColor: 'transparent',
  },
  best: { borderColor: colors.gold },
  wait: { textAlign: 'center', color: colors.mist },
  rounds: { color: '#fff', fontSize: 16 },
});
