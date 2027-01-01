import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type PressableProps,
  type StyleProp,
  type TextProps,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, font } from './theme';

export function useLandscape() {
  const { width, height } = useWindowDimensions();
  return width > height;
}

/**
 * Page frame. `footer` holds the buttons: under the content in portrait, beside it in landscape.
 * Only styles change on rotation, so nothing on screen loses its state.
 */
export function Screen({
  children,
  footer,
  color = colors.night,
}: {
  children: ReactNode;
  footer?: ReactNode;
  color?: string;
}) {
  const landscape = useLandscape();
  return (
    <View style={[styles.screen, { backgroundColor: color }]}>
      <SafeAreaView style={[styles.safe, landscape && styles.safeLandscape]}>
        <View style={styles.content}>{children}</View>
        {footer && <View style={[styles.footer, landscape && styles.footerLandscape]}>{footer}</View>}
      </SafeAreaView>
    </View>
  );
}

/** Display face: headings, names, numbers. */
export function Title({ size = 40, style, ...props }: TextProps & { size?: number }) {
  return (
    <Text
      maxFontSizeMultiplier={1.2}
      {...props}
      style={[styles.title, { fontSize: size, lineHeight: size * 1.15 }, style]}
    />
  );
}

export function Body({ style, ...props }: TextProps) {
  return <Text maxFontSizeMultiplier={1.5} {...props} style={[styles.body, style]} />;
}

export function Button({
  label,
  color = colors.gold,
  textColor = colors.ink,
  style,
  ...props
}: Omit<PressableProps, 'style' | 'children'> & {
  label: string;
  color?: string;
  textColor?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      {...props}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: color, transform: [{ scale: pressed ? 0.97 : 1 }] },
        style,
      ]}
    >
      <Title size={24} style={{ color: textColor }} numberOfLines={1}>
        {label}
      </Title>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  safe: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center', padding: 24, gap: 16 },
  safeLandscape: { flexDirection: 'row', maxWidth: 1000, paddingVertical: 12, gap: 28 },
  content: { flex: 1 },
  footer: { gap: 12 },
  footerLandscape: { width: 250, justifyContent: 'center' },
  title: { fontFamily: font, color: colors.paper, textAlign: 'center' },
  body: { fontSize: 18, lineHeight: 26, color: colors.paper },
  button: {
    minHeight: 60,
    paddingHorizontal: 28,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
