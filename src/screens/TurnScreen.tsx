import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { ROUNDS, type Action, type Card, type GameState } from '../game/engine.ts';
import { useCountdown } from '../game/useCountdown';
import type { Feedback } from '../game/useFeedback';
import type { Clock } from '../multi/protocol.ts';
import { Body, Button, Title, useLandscape } from '../ui/components';
import { colors, teamColors } from '../ui/theme';
import { Seconds } from './Seconds';
import { SwipeCard, type Direction } from './SwipeCard';
import { TimerBackdrop } from './TimerBackdrop';

type Props = {
  game: GameState;
  dispatch: (action: Action) => void;
  feedback: Feedback;
  onClock: (clock: Clock) => void;
  /** True while the quit dialog is open. */
  covered: boolean;
  onQuit: () => void;
};

type Played = { id: number; card: Card; count: number; direction: Direction };

/** Identifies the card on top: it changes with every accepted swipe. */
const topKey = (game: GameState) => `${game.results.length}:${game.hat[0].name}`;

export function TurnScreen({ game, dispatch, feedback, onClock, covered, onQuit }: Props) {
  const { height } = useWindowDimensions();
  const landscape = useLandscape();
  const penalty = ROUNDS[game.round].skipPenalty;
  const { left, paused, setPaused, penalize } = useCountdown(game.seconds, {
    onDone: () => {
      feedback.timeUp();
      dispatch({ type: 'timeUp' });
    },
    onChange: (ms, isPaused) => onClock({ turn: game.turn, left: ms, paused: isPaused }),
  });

  useEffect(() => {
    if (covered) setPaused(true);
  }, [covered, setPaused]);

  // Cards get a running number so each stays the same view from under the deck to off the screen.
  const [topId, setTopId] = useState(0);
  const [played, setPlayed] = useState<Played[]>([]);
  const [playedKey, setPlayedKey] = useState<string | null>(null);

  // A guest phone waits a moment for the host to confirm a swipe; show the next card meanwhile.
  const waiting = playedKey === topKey(game);
  const stack = waiting ? game.hat.slice(1) : game.hat;
  const canSkip = game.hat.length > 1;

  const swipe = (direction: Direction) => {
    if (waiting || (direction === 'left' && !canSkip)) return;
    const card = game.hat[0];
    setPlayed([...played, { id: topId, card, count: game.hat.length, direction }]);
    setPlayedKey(topKey(game));
    setTopId(topId + 1);
    if (direction === 'right') {
      feedback.correct();
      dispatch({ type: 'correct', name: card.name });
    } else {
      feedback.skip();
      dispatch({ type: 'skip', name: card.name });
      if (penalty) penalize(penalty);
    }
  };

  // Bottom to top: next card, top card, then cards still flying off.
  const cards = [
    ...stack
      .slice(0, 2)
      .map((card, i) => ({ id: topId + i, card, count: stack.length - i, direction: null }))
      .reverse(),
    ...played,
  ];

  return (
    <TimerBackdrop color={teamColors[game.team]} share={left / (game.seconds * 1000)}>
      <View style={styles.top}>
        <Title size={20} numberOfLines={1}>
          {ROUNDS[game.round].title}
        </Title>
        {!paused && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Pause"
            hitSlop={12}
            onPress={() => setPaused(true)}
            style={styles.pause}
          >
            <View style={styles.bar} />
            <View style={styles.bar} />
          </Pressable>
        )}
      </View>

      {paused ? (
        <View style={styles.paused}>
          <Title size={48}>Paused</Title>
          <Body>{Math.ceil(left / 1000)} seconds left</Body>
          <Button
            label="Resume"
            color={colors.paper}
            onPress={() => setPaused(false)}
            style={{ alignSelf: 'stretch' }}
          />
          <Button label="Quit game" color="transparent" textColor="#fff" onPress={onQuit} />
        </View>
      ) : (
        <View style={[styles.table, landscape && styles.tableLandscape]}>
          <View style={styles.timer}>
            <Seconds
              left={left}
              size={landscape ? Math.min(190, height * 0.45) : Math.min(140, height * 0.16)}
              feedback={feedback}
            />
          </View>

          <View style={[styles.play, landscape && styles.playLandscape]}>
            <View style={styles.deck}>
              {/* Edges of the cards further down, thinning out as the hat empties. */}
              {[3, 2, 1].map(
                (depth) =>
                  stack.length > depth * 2 && (
                    <View
                      key={`edge${depth}`}
                      style={[
                        StyleSheet.absoluteFill,
                        styles.edge,
                        { transform: [{ translateY: depth * 6 }, { scaleX: 1 - depth * 0.025 }] },
                      ]}
                    />
                  ),
              )}
              {cards.map(({ id, card, count, direction }) => (
                <SwipeCard
                  key={id}
                  name={card.name}
                  count={count}
                  active={id === topId && !waiting}
                  leaving={direction}
                  canSkip={canSkip}
                  skipLabel={penalty ? `Skip, costs ${penalty} seconds` : 'Skip'}
                  onSwipe={swipe}
                  onGone={() => setPlayed((all) => all.filter((p) => p.id !== id))}
                />
              ))}
            </View>
            <View style={styles.hints}>
              <Body style={[styles.hint, !canSkip && { opacity: 0.4 }]}>
                ← {penalty ? `Skip, −${penalty}s` : 'Skip'}
              </Body>
              <Body style={styles.hint}>Got it →</Body>
            </View>
          </View>
        </View>
      )}
    </TimerBackdrop>
  );
}

const styles = StyleSheet.create({
  top: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pause: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#0004',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  bar: { width: 5, height: 16, borderRadius: 2, backgroundColor: '#fff' },
  paused: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20 },
  table: { flex: 1 },
  tableLandscape: { flexDirection: 'row', gap: 24 },
  timer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  play: { flex: 3, gap: 34 },
  playLandscape: { flex: 1.4, gap: 24 },
  deck: { flex: 1, maxHeight: 480, width: '100%', maxWidth: 420, alignSelf: 'center' },
  edge: {
    borderRadius: 22,
    backgroundColor: '#EBDDC3',
    borderWidth: 1,
    borderColor: '#CDB991',
  },
  hints: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', maxWidth: 420, alignSelf: 'center' },
  hint: { color: '#fff', fontWeight: '600' },
});
