import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { Redirect, router, usePreventRemove } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';

import type { GameState } from '../game/engine.ts';
import { useFeedback } from '../game/useFeedback';
import { canAct, type Room } from '../multi/room.ts';
import { useSession } from '../multi/SessionContext';
import { LearnScreen } from '../screens/LearnScreen';
import { ReadyScreen } from '../screens/ReadyScreen';
import { ReviewScreen } from '../screens/ReviewScreen';
import { ScoreScreen } from '../screens/ScoreScreen';
import { TurnScreen } from '../screens/TurnScreen';
import { WatchScreen } from '../screens/WatchScreen';
import { Body, Button, Title } from '../ui/components';
import { colors } from '../ui/theme';

export default function GameRoute() {
  const { mode, room } = useSession();
  if (room?.game) return <Game room={room} game={room.game} />;
  // Guests go back to the lobby between games, or to the join screen if the host vanished.
  // A web reload lands here with nothing in memory and goes home.
  return <Redirect href={mode === 'guest' ? '/lobby' : mode === 'browsing' ? '/join' : '/'} />;
}

function Game({ room, game }: { room: Room; game: GameState }) {
  const { mode, me, clock, dispatch, sendClock } = useSession();
  const feedback = useFeedback();
  const [asking, setAsking] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const repeat = useRef<(() => void) | null>(null);

  const guest = mode === 'guest';
  const mine = canAct(room, me);
  const { phase } = game;

  // Not the useKeepAwake hook: it leaves a rejection unhandled if the lock was never granted.
  useEffect(() => {
    activateKeepAwakeAsync('game').catch(() => {});
    return () => {
      deactivateKeepAwake('game').catch(() => {});
    };
  }, []);

  // Covers the quit buttons and the Android back button.
  usePreventRemove(phase !== 'gameOver' && !leaving, (blocked) => {
    repeat.current = blocked.repeat;
    setAsking(true);
  });

  const quit = () => router.dismissTo('/');

  return (
    <>
      {phase === 'ready' && (
        <ReadyScreen game={game} mine={mine} onStart={() => dispatch({ type: 'startTurn' })} onQuit={quit} />
      )}
      {phase === 'turn' && mine && (
        <TurnScreen
          key={game.turn}
          game={game}
          dispatch={dispatch}
          feedback={feedback}
          onClock={sendClock}
          covered={asking}
          onQuit={quit}
        />
      )}
      {phase === 'review' && mine && <ReviewScreen game={game} dispatch={dispatch} />}
      {(phase === 'turn' || phase === 'review') && !mine && (
        <WatchScreen key={game.turn} game={game} clock={clock} feedback={feedback} />
      )}
      {phase === 'learn' && <LearnScreen game={game} onNext={guest ? null : () => dispatch({ type: 'nextRound' })} />}
      {(phase === 'roundEnd' || phase === 'gameOver') && (
        <ScoreScreen
          game={game}
          guest={guest}
          onNext={() => dispatch({ type: 'nextRound' })}
          onPlayAgain={() => router.replace('/setup')}
          onHome={quit}
        />
      )}

      <Modal
        visible={asking}
        transparent
        animationType="fade"
        supportedOrientations={['portrait', 'landscape']}
        onRequestClose={() => setAsking(false)}
      >
        <View style={styles.backdrop}>
          <View style={styles.dialog}>
            <Title size={30} style={{ color: colors.ink }}>
              {guest ? 'Leave this game?' : 'Quit this game?'}
            </Title>
            <Body style={{ color: colors.ink, textAlign: 'center' }}>
              {guest ? 'The others can keep playing.' : 'The scores will be lost.'}
            </Body>
            <Button label="Keep playing" onPress={() => setAsking(false)} />
            <Button
              label={guest ? 'Leave' : 'Quit'}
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
