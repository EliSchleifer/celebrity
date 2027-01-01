import { useEffect, useState } from 'react';
import { Animated, View } from 'react-native';

import type { Feedback } from '../game/useFeedback';
import { Title } from '../ui/components';
import { colors } from '../ui/theme';

const URGENT_SECONDS = 5;

/** The big number. Turns gold, pops and ticks for the last five seconds. */
export function Seconds({ left, size, feedback }: { left: number; size: number; feedback: Feedback }) {
  const seconds = Math.ceil(left / 1000);
  const urgent = seconds <= URGENT_SECONDS;
  const [pulse] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (!urgent || seconds === 0) return;
    feedback.tick();
    pulse.setValue(1.3);
    Animated.spring(pulse, { toValue: 1, friction: 4, useNativeDriver: true }).start();
  }, [urgent, seconds, pulse, feedback]);

  return (
    <View accessibilityRole="timer" accessibilityLabel={`${seconds} seconds left`}>
      <Animated.View style={{ transform: [{ scale: pulse }] }}>
        <Title size={size} style={urgent && { color: colors.gold }}>
          {seconds}
        </Title>
      </Animated.View>
    </View>
  );
}
