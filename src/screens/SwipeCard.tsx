import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, PanResponder, StyleSheet, useWindowDimensions, View, type ViewStyle } from 'react-native';

import { Title } from '../ui/components';
import { colors } from '../ui/theme';

export type Direction = 'right' | 'left';

const COMMIT_DISTANCE = 90;
/** Finger speed, in points per millisecond, that counts as a flick. */
const COMMIT_SPEED = 0.5;

// Springs run in JavaScript, not the native driver: each finger move retargets them, and only
// the JavaScript ones carry their speed over from one target to the next.
/** Holds the card to the finger, a touch behind it, as if it had weight. */
const GRIP = { stiffness: 520, damping: 34, mass: 1, useNativeDriver: false };
/** Trails further behind. The gap to GRIP is how hard the card is being dragged. */
const DRAG = { stiffness: 150, damping: 22, mass: 1, useNativeDriver: false };
/** Lets go with a wobble. */
const RELEASE = { stiffness: 260, damping: 15, mass: 1, useNativeDriver: false };

type Props = {
  name: string;
  /** Cards still in the hat, printed in the corners. */
  count: number;
  /** Only the top card can be dragged. */
  active: boolean;
  /** Set once the card has been played: it flies off in that direction. */
  leaving: Direction | null;
  canSkip: boolean;
  /** For screen readers, which swipe to move around and can't swipe the card itself. */
  skipLabel: string;
  onSwipe: (direction: Direction) => void;
  onGone: () => void;
};

/** One card on the deck. It hangs from the finger, leans into the pull, and leaves as fast as it's flicked. */
export function SwipeCard(props: Props) {
  const { name, count, active, leaving, canSkip, skipLabel, onSwipe } = props;
  const { width, height } = useWindowDimensions();
  const [x] = useState(() => new Animated.Value(0));
  const [y] = useState(() => new Animated.Value(0));
  const [trail] = useState(() => new Animated.Value(0));
  // 1 when held near the top, -1 near the bottom: pulling below the middle turns the card the other way.
  const [grab] = useState(() => new Animated.Value(1));
  const [lift] = useState(() => new Animated.Value(active ? 1 : 0));
  const latest = useRef(props);
  const size = useRef(1);
  const release = useRef({ dx: 0, dy: 0, vx: 0, vy: 0 });

  useEffect(() => {
    latest.current = props;
  });

  // The next card rises as the one above it goes.
  useEffect(() => {
    if (active) Animated.spring(lift, { toValue: 1, friction: 6, tension: 120, useNativeDriver: false }).start();
  }, [active, lift]);

  useEffect(() => {
    if (!leaving) return;
    const sign = leaving === 'right' ? 1 : -1;
    const { dx, dy, vx, vy } = release.current;
    const distance = width + 160;
    const speed = Math.max(Math.abs(vx), 1.6);
    const duration = Math.min(420, Math.max(160, (distance - Math.abs(dx)) / speed));
    Animated.parallel([
      Animated.timing(x, { toValue: sign * distance, duration, easing: Easing.linear, useNativeDriver: false }),
      Animated.timing(trail, {
        toValue: sign * (distance - 130),
        duration,
        easing: Easing.linear,
        useNativeDriver: false,
      }),
      // Carries on up or down the way it was thrown, then gravity takes it.
      Animated.timing(y, {
        toValue: dy + vy * duration + 90,
        duration,
        easing: Easing.in(Easing.quad),
        useNativeDriver: false,
      }),
    ]).start(() => latest.current.onGone());
  }, [leaving, width, x, y, trail]);

  // The handlers below read refs during gestures, never while rendering.
  // eslint-disable-next-line react-hooks/refs
  const [pan] = useState(() => {
    const usable = () => latest.current.active && !latest.current.leaving;
    const follow = (dx: number, dy: number) => {
      Animated.spring(x, { toValue: dx, ...GRIP }).start();
      Animated.spring(y, { toValue: dy, ...GRIP }).start();
      Animated.spring(trail, { toValue: dx, ...DRAG }).start();
    };
    const settle = () => {
      [x, y, trail].forEach((value) => Animated.spring(value, { toValue: 0, ...RELEASE }).start());
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: usable,
      onMoveShouldSetPanResponder: usable,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: ({ nativeEvent }) => {
        grab.setValue(1 - 2 * Math.min(1, Math.max(0, nativeEvent.locationY / size.current)));
      },
      onPanResponderMove: (_, { dx, dy }) => {
        if (!usable()) return;
        // The last card can't be skipped, so it only strains to the left.
        const stuck = dx < 0 && !latest.current.canSkip;
        follow(stuck ? dx / 6 : dx, dy * 0.6);
      },
      onPanResponderRelease: (_, { dx, dy, vx, vy }) => {
        if (!usable()) return;
        const direction = dx > 0 ? 'right' : 'left';
        const flicked = Math.abs(vx) > COMMIT_SPEED && Math.abs(dx) > 20 && Math.sign(vx) === Math.sign(dx);
        // Dragged out and then pulled back is a change of mind.
        const returning = Math.abs(vx) > COMMIT_SPEED && Math.sign(vx) !== Math.sign(dx);
        const played = flicked || (Math.abs(dx) > COMMIT_DISTANCE && !returning);
        if (played && (direction === 'right' || latest.current.canSkip)) {
          release.current = { dx, dy: dy * 0.6, vx, vy };
          latest.current.onSwipe(direction);
        } else settle();
      },
      onPanResponderTerminate: () => {
        if (usable()) settle();
      },
    });
  });

  const degrees = (value: Animated.AnimatedNode, span: number, max: number) =>
    (value as Animated.AnimatedInterpolation<number>).interpolate({
      inputRange: [-span, span],
      outputRange: [`${-max}deg`, `${max}deg`],
      extrapolate: 'clamp',
    });
  const pull = Animated.subtract(x, trail);
  const stamp = (toward: 1 | -1) =>
    Animated.multiply(x, toward).interpolate({ inputRange: [15, 100], outputRange: [0, 1], extrapolate: 'clamp' });

  return (
    <Animated.View
      {...pan.panHandlers}
      testID={active ? 'top-card' : undefined}
      onLayout={({ nativeEvent }) => {
        size.current = nativeEvent.layout.height || 1;
      }}
      accessible={active}
      accessibilityLabel={name}
      accessibilityActions={[
        { name: 'gotIt', label: 'Got it' },
        ...(canSkip ? [{ name: 'skip', label: skipLabel }] : []),
      ]}
      onAccessibilityAction={({ nativeEvent }) => onSwipe(nativeEvent.actionName === 'skip' ? 'left' : 'right')}
      aria-hidden={!active}
      style={[
        StyleSheet.absoluteFill,
        styles.card,
        {
          pointerEvents: active ? 'auto' : 'none',
          transform: [
            { perspective: 1000 },
            { translateX: x },
            { translateY: y },
            // Turns around the finger as it travels, plus an extra lean while it's being pulled.
            { rotateZ: degrees(Animated.multiply(x, grab), width, 30) },
            { rotateZ: degrees(Animated.multiply(pull, grab), 120, 12) },
            // The edge being pulled lifts off the deck.
            { rotateY: degrees(Animated.multiply(pull, -1), 120, 32) },
            { scale: lift.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1] }) },
          ],
        },
        noScroll,
      ]}
    >
      <View style={[styles.face, { pointerEvents: 'none' }]}>
        <Title size={18} style={[styles.corner, styles.topLeft]}>
          {count}
        </Title>
        <Title
          size={(name.length > 16 ? 36 : 46) * (height < 420 ? 0.8 : 1)}
          style={{ color: colors.ink }}
          numberOfLines={3}
          adjustsFontSizeToFit
        >
          {name}
        </Title>
        <Title size={18} style={[styles.corner, styles.bottomRight]}>
          {count}
        </Title>
      </View>
      <Animated.View style={[styles.stamp, styles.yes, { opacity: stamp(1) }]}>
        <Title size={30}>Got it!</Title>
      </Animated.View>
      <Animated.View style={[styles.stamp, styles.no, { opacity: stamp(-1) }]}>
        <Title size={30}>Skip</Title>
      </Animated.View>
    </Animated.View>
  );
}

// Browser only: stops the page from scrolling under the card.
const noScroll = (process.env.EXPO_OS === 'web' ? { touchAction: 'none' } : null) as ViewStyle | null;

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    backgroundColor: colors.paper,
    padding: 10,
    boxShadow: '0px 4px 14px rgba(0, 0, 0, 0.28)',
    userSelect: 'none',
  },
  face: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 3,
    borderColor: colors.gold,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  corner: { position: 'absolute', color: colors.plum },
  topLeft: { top: 10, left: 14 },
  bottomRight: { bottom: 10, right: 14, transform: [{ rotate: '180deg' }] },
  stamp: {
    position: 'absolute',
    top: 26,
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: 12,
    pointerEvents: 'none',
  },
  yes: { left: 26, backgroundColor: colors.yes, transform: [{ rotate: '-10deg' }] },
  no: { right: 26, backgroundColor: colors.no, transform: [{ rotate: '10deg' }] },
});
