import { useEffect, useRef, useState, type Dispatch } from 'react';
import { Animated, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { ROUNDS, type Action, type GameState } from '../game/engine.ts';
import { useCountdown } from '../game/useCountdown';
import type { useFeedback } from '../game/useFeedback';
import { Body, Button, Screen, Title } from '../ui/components';
import { colors, teamColors } from '../ui/theme';

const URGENT_SECONDS = 5;

type Props = {
  game: GameState;
  dispatch: Dispatch<Action>;
  feedback: ReturnType<typeof useFeedback>;
  /** True while the quit dialog is open. */
  covered: boolean;
};

export function TurnScreen({ game, dispatch, feedback, covered }: Props) {
  const { height } = useWindowDimensions();
  const penalty = ROUNDS[game.round].skipPenalty;
  const { left, paused, setPaused, penalize } = useCountdown(game.seconds, () => {
    feedback.timeUp();
    dispatch({ type: 'timeUp' });
  });
  const secondsLeft = Math.ceil(left / 1000);
  const urgent = secondsLeft <= URGENT_SECONDS;
  const { name } = game.hat[0];
  const canSkip = game.hat.length > 1;

  useEffect(() => {
    if (covered) setPaused(true);
  }, [covered, setPaused]);

  // Number pops once a second at the end.
  const [pulse] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (!urgent || secondsLeft === 0) return;
    feedback.tick();
    pulse.setValue(1.3);
    Animated.spring(pulse, { toValue: 1, friction: 4, useNativeDriver: true }).start();
  }, [urgent, secondsLeft, pulse, feedback]);

  // Each new card drops in.
  const [drop] = useState(() => new Animated.Value(0));
  const shown = useRef<string | null>(null);
  useEffect(() => {
    if (shown.current === name) return;
    shown.current = name;
    drop.setValue(0);
    Animated.spring(drop, { toValue: 1, friction: 7, tension: 140, useNativeDriver: true }).start();
  }, [name, drop]);

  const correct = () => {
    feedback.correct();
    dispatch({ type: 'correct' });
  };
  const skip = () => {
    feedback.skip();
    dispatch({ type: 'skip' });
    if (penalty) penalize(penalty);
  };

  return (
    <View style={styles.root}>
      {/* The team's colour drains down the screen as time runs out. */}
      <View
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: teamColors[game.team],
            transform: [{ translateY: height * (1 - left / (game.seconds * 1000)) }],
          },
        ]}
      />
      <Screen color="transparent">
        <View style={styles.top}>
          <Title size={20} numberOfLines={1} style={styles.label}>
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
            <Body>{secondsLeft} seconds left</Body>
            <Button label="Resume" color={colors.paper} onPress={() => setPaused(false)} style={{ alignSelf: 'stretch' }} />
          </View>
        ) : (
          <>
            <View style={styles.timer} accessibilityRole="timer" accessibilityLabel={`${secondsLeft} seconds left`}>
              <Animated.View style={{ transform: [{ scale: pulse }] }}>
                <Title size={Math.min(150, height * 0.18)} style={urgent && { color: colors.gold }}>
                  {secondsLeft}
                </Title>
              </Animated.View>
            </View>

            <Animated.View
              style={[
                styles.card,
                {
                  opacity: drop.interpolate({ inputRange: [0, 0.4], outputRange: [0, 1], extrapolate: 'clamp' }),
                  transform: [
                    { translateY: drop.interpolate({ inputRange: [0, 1], outputRange: [-24, 0] }) },
                    { rotate: '-1.5deg' },
                  ],
                },
              ]}
            >
              <Title size={name.length > 16 ? 32 : 42} style={{ color: colors.ink }} numberOfLines={2} adjustsFontSizeToFit>
                {name}
              </Title>
            </Animated.View>
            <Body style={styles.count}>{game.hat.length} left in the hat</Body>

            <View style={styles.controls}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Got it"
                onPress={correct}
                style={({ pressed }) => [styles.yes, pressed && styles.pressed]}
              >
                <View style={styles.check} />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={penalty ? `Skip, costs ${penalty} seconds` : 'Skip'}
                disabled={!canSkip}
                onPress={skip}
                style={({ pressed }) => [styles.no, pressed && styles.pressed, !canSkip && { opacity: 0.4 }]}
              >
                <Title size={22}>{penalty ? `Skip  −${penalty}s` : 'Skip'}</Title>
              </Pressable>
            </View>
          </>
        )}
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.night, overflow: 'hidden' },
  top: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { color: '#fff' },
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
  timer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  card: {
    minHeight: 130,
    borderRadius: 18,
    backgroundColor: colors.paper,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  count: { textAlign: 'center', marginTop: 16, color: '#fff' },
  controls: { flex: 1.6, alignItems: 'center', justifyContent: 'flex-end', gap: 20 },
  yes: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 5,
    borderColor: '#fff',
    backgroundColor: colors.yes,
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: {
    width: 38,
    height: 72,
    marginTop: -18,
    borderColor: '#fff',
    borderRightWidth: 14,
    borderBottomWidth: 14,
    borderRadius: 4,
    transform: [{ rotate: '42deg' }],
  },
  no: {
    minWidth: 150,
    minHeight: 56,
    paddingHorizontal: 24,
    borderRadius: 28,
    backgroundColor: colors.no,
    borderWidth: 3,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { transform: [{ scale: 0.94 }] },
});
