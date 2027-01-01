import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Body, Button, Screen, Title } from '../ui/components';
import { colors, teamColors } from '../ui/theme';

export default function Home() {
  return (
    <Screen>
      <View style={styles.hero}>
        <View style={[styles.slip, styles.back]} />
        <View style={[styles.slip, styles.middle]} />
        <View style={[styles.slip, styles.front]}>
          <Title size={50} style={{ color: colors.ink }} numberOfLines={1} adjustsFontSizeToFit>
            Celebrity
          </Title>
        </View>
        <Body style={styles.tagline}>One phone, a few friends, a hat full of names.</Body>
      </View>
      <View style={{ gap: 12 }}>
        <Button label="Play" onPress={() => router.push('/setup')} />
        <Button
          label="How to play"
          color={colors.plum}
          textColor={colors.paper}
          onPress={() => router.push('/rules')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  slip: {
    width: '100%',
    maxWidth: 320,
    height: 140,
    borderRadius: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  back: { position: 'absolute', backgroundColor: teamColors[1], transform: [{ rotate: '9deg' }, { translateY: -32 }] },
  middle: { position: 'absolute', backgroundColor: teamColors[0], transform: [{ rotate: '-8deg' }, { translateY: -22 }] },
  front: { backgroundColor: colors.paper, transform: [{ rotate: '-2deg' }] },
  tagline: { marginTop: 56, textAlign: 'center', color: colors.mist },
});
