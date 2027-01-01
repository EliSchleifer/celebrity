import { Redirect, router, usePreventRemove } from 'expo-router';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect, useRef, useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';

import type { GameState } from '../game/engine.ts';
import { useGame } from '../game/GameContext';
import { useFeedback } from '../game/useFeedback';
import { LearnScreen } from '../screens/LearnScreen';
import { ReadyScreen } from '../screens/ReadyScreen';
import { ReviewScreen } from '../screens/ReviewScreen';
import { ScoreScreen } from '../screens/ScoreScreen';
import { TurnScreen } from '../screens/TurnScreen';
import { Body, Button, Title } from '../ui/components';
import { colors } from '../ui/theme';

export default function GameRoute() {
  const { game } = useGame();
  // A web reload or deep link lands here with no game in memory.
  return game ? <Game game={game} /> : <Redirect href="/" />;
}

function Game({ game }: { game: GameState }) {
  const { dispatch } = useGame();
  const feedback = useFeedback();
  const [asking, setAsking] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const repeat = useRef<(() => void) | null>(null);

  // Not the useKeepAwake hook: it leaves a rejection unhandled if the lock was never granted.
  useEffect(() => {
    activateKeepAwakeAsync('game').catch(() => {});
    return () => {
      deactivateKeepAwake('game').catch(() => {});
    };
  }, []);

  // Covers the quit button, the Android back button and the iOS back swipe.
  usePreventRemove(game.phase !== 'gameOver' && !leaving, (blocked) => {
    repeat.current = blocked.repeat;
    setAsking(true);
  });

  const quit = () => router.back();

  return (
    <>
      {game.phase === 'ready' && <ReadyScreen game={game} onStart={() => dispatch({ type: 'startTurn' })} onQuit={quit} />}
      {game.phase === 'turn' && <TurnScreen game={game} dispatch={dispatch} feedback={feedback} covered={asking} />}
      {game.phase === 'review' && <ReviewScreen game={game} dispatch={dispatch} />}
      {game.phase === 'learn' && <LearnScreen game={game} onNext={() => dispatch({ type: 'nextRound' })} />}
      {(game.phase === 'roundEnd' || game.phase === 'gameOver') && (
        <ScoreScreen
          game={game}
          onNext={() => dispatch({ type: 'nextRound' })}
          onPlayAgain={() => router.replace('/setup')}
          onHome={() => router.back()}
        />
      )}

      <Modal visible={asking} transparent animationType="fade" onRequestClose={() => setAsking(false)}>
        <View style={styles.backdrop}>
          <View style={styles.dialog}>
            <Title size={30} style={{ color: colors.ink }}>
              Quit this game?
            </Title>
            <Body style={{ color: colors.ink, textAlign: 'center' }}>The scores will be lost.</Body>
            <Button label="Keep playing" onPress={() => setAsking(false)} />
            <Button
              label="Quit"
              color={colors.no}
              textColor="#fff"
              onPress={() => {
                setAsking(false);
                setLeaving(true);
                repeat.current?.();
              }}
            />
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: '#000A', justifyContent: 'center', alignItems: 'center', padding: 24 },
  dialog: { backgroundColor: colors.paper, borderRadius: 24, padding: 24, gap: 14, width: '100%', maxWidth: 400 },
});
