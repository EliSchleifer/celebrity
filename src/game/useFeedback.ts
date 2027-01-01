import { setAudioModeAsync, useAudioPlayer, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useEffect, useMemo } from 'react';
import { Platform } from 'react-native';

function play(player: AudioPlayer) {
  player.seekTo(0);
  player.play();
}

function buzz(run: () => Promise<void>) {
  if (Platform.OS !== 'web') run().catch(() => {});
}

/** Sound plus vibration for each game event. Sounds respect the silent switch. */
export function useFeedback() {
  const correct = useAudioPlayer(require('../../assets/sounds/correct.wav'));
  const skip = useAudioPlayer(require('../../assets/sounds/skip.wav'));
  const tick = useAudioPlayer(require('../../assets/sounds/tick.wav'));
  const buzzer = useAudioPlayer(require('../../assets/sounds/buzzer.wav'));

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => {});
  }, []);

  return useMemo(
    () => ({
      correct() {
        play(correct);
        buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));
      },
      skip() {
        play(skip);
        buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
      },
      tick() {
        play(tick);
        buzz(() => Haptics.selectionAsync());
      },
      timeUp() {
        play(buzzer);
        buzz(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error));
      },
    }),
    [correct, skip, tick, buzzer],
  );
}

export type Feedback = ReturnType<typeof useFeedback>;
