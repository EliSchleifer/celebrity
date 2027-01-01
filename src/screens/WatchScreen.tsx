import { useEffect, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { ROUNDS, type GameState } from '../game/engine.ts';
import type { Feedback } from '../game/useFeedback';
import type { Clock } from '../multi/protocol.ts';
import { Body, Title } from '../ui/components';
import { colors, teamColors } from '../ui/theme';
import { Seconds } from './Seconds';
import { TimerBackdrop } from './TimerBackdrop';

/** Counts down from the clue-giver's last clock message. */
function useFollowedClock(game: GameState, clock: Clock | null) {
  const current = clock?.turn === game.turn ? clock : null;
  const [left, setLeft] = useState(current?.left ?? game.seconds * 1000);

  useEffect(() => {
    if (!current) return;
    const endsAt = Date.now() + current.left;
    const update = () => setLeft(current.paused ? current.left : Math.max(0, endsAt - Date.now()));
    update();
    if (current.paused) return;
    const id = setInterval(update, 50);
    return () => clearInterval(id);
  }, [current]);

  return { left, paused: current?.paused ?? false };
}

/** What every phone except the clue-giver's shows: the countdown, and never the card. */
export function WatchScreen({ game, clock, feedback }: { game: GameState; clock: Clock | null; feedback: Feedback }) {
  const { height, width } = useWindowDimensions();
  const { left, paused } = useFollowedClock(game, clock);
  const turnOver = game.phase === 'review';
  const timesUp = game.outOfTime || (left === 0 && !turnOver);
  const team = game.teams[game.team];
  const got = game.results.filter((r) => r.got).length;

  useEffect(() => {
    if (timesUp) feedback.timeUp();
  }, [timesUp, feedback]);

  if (timesUp || turnOver) {
    return (
      <TimerBackdrop color={teamColors[game.team]} share={0}>
        <View style={styles.main}>
          <Title size={76} style={{ color: colors.gold }}>
            {timesUp ? 'Time is up!' : 'Hat is empty!'}
          </Title>
          <Body style={styles.center}>{timesUp && !turnOver ? 'Shout it!' : `${team} are checking their cards.`}</Body>
        </View>
      </TimerBackdrop>
    );
  }

  return (
    <TimerBackdrop color={teamColors[game.team]} share={left / (game.seconds * 1000)}>
      <Title size={26} numberOfLines={1}>
        {team}
      </Title>
      <Body style={styles.center}>{ROUNDS[game.round].title}</Body>
      <View style={styles.main}>
        <Seconds
          left={left}
          size={Math.min(300, height * (width > height ? 0.5 : 0.34), width * 0.62)}
          feedback={feedback}
        />
        {paused && <Title size={34}>Paused</Title>}
      </View>
      <Body style={styles.center}>
        {got} guessed, {game.hat.length} left in the hat
      </Body>
    </TimerBackdrop>
  );
}

const styles = StyleSheet.create({
  main: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  center: { textAlign: 'center', color: '#fff' },
});
