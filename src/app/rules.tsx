import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { ROUNDS } from '../game/engine.ts';
import { Body, Button, Screen, Title } from '../ui/components';
import { colors } from '../ui/theme';

export default function Rules() {
  return (
    <Screen footer={<Button label="Got it" onPress={() => router.back()} />}>
      <ScrollView contentContainerStyle={{ gap: 20, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <Title style={{ textAlign: 'left' }}>How to play</Title>
        <Body>
          Split into teams. One player gives clues while their own team guesses as many names as they can before time
          runs out. Then the phone goes to the next team.
        </Body>
        <Body>
          When the hat is empty, the round ends. The same names go back in for the next round, but the clues get harder:
        </Body>
        {ROUNDS.map((round, i) => (
          <View key={round.title} style={styles.round}>
            <Title size={24} style={{ textAlign: 'left', color: colors.gold }}>
              {i + 1}. {round.title}
            </Title>
            <Body>
              {round.rule} {round.detail}
            </Body>
          </View>
        ))}
        <Body>Every guessed name is one point. Take turns giving clues. Most points after three rounds wins.</Body>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  round: { backgroundColor: colors.plum, borderRadius: 16, padding: 18, gap: 6 },
});
