import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';

import { useSession } from '../multi/SessionContext';
import { Body, Button, Screen, Title } from '../ui/components';
import { colors, teamColors } from '../ui/theme';

export default function Home() {
  const { leave, available } = useSession();
  // Back home means any shared game is over.
  useFocusEffect(useCallback(() => leave(), [leave]));

  return (
    <Screen
      footer={
        <>
          <Button label="Play" onPress={() => router.push('/setup')} />
          {available && (
            <Button
              label="Play on several phones"
              color={teamColors[1]}
              textColor="#fff"
              onPress={() => router.push('/nearby')}
            />
          )}
          <Button
            label="How to play"
            color={colors.plum}
            textColor={colors.paper}
            onPress={() => router.push('/rules')}
          />
        </>
      }
    >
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
  middle: {
    position: 'absolute',
    backgroundColor: teamColors[0],
    transform: [{ rotate: '-8deg' }, { translateY: -22 }],
  },
  front: { backgroundColor: colors.paper, transform: [{ rotate: '-2deg' }] },
  tagline: { marginTop: 56, textAlign: 'center', color: colors.mist },
});
