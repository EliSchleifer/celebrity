import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { NAMES } from '../data/names';
import { drawDeck } from '../game/engine.ts';
import { useGame } from '../game/GameContext';
import { Body, Button, Screen, Title } from '../ui/components';
import { colors, font, teamColors } from '../ui/theme';

// Lives as long as the app process, so back-to-back games deal different names.
let recent = new Set<string>();

export default function Setup() {
  const { game, dispatch } = useGame();
  const [teamCount, setTeamCount] = useState(game?.teams.length ?? 2);
  const [names, setNames] = useState(() => teamColors.map((_, i) => game?.teams[i] ?? `Team ${i + 1}`));
  const [cards, setCards] = useState(game?.deck.length ?? 40);
  const [seconds, setSeconds] = useState(game?.seconds ?? 30);

  const start = () => {
    const deck = drawDeck(NAMES, cards, recent);
    const unseen = NAMES.filter((n) => !recent.has(n)).length;
    recent = unseen <= cards ? new Set(deck) : new Set([...recent, ...deck]);
    dispatch({
      type: 'newGame',
      teams: names.slice(0, teamCount).map((n, i) => n.trim() || `Team ${i + 1}`),
      seconds,
      deck,
    });
    router.replace('/game');
  };

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={{ gap: 28, paddingBottom: 24 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Title style={{ textAlign: 'left' }}>New game</Title>
          <Choice label="Teams" options={[2, 3, 4]} value={teamCount} onChange={setTeamCount} />
          <View style={{ gap: 10 }}>
            {names.slice(0, teamCount).map((name, i) => (
              <TextInput
                key={i}
                accessibilityLabel={`Name for team ${i + 1}`}
                value={name}
                onChangeText={(text) => setNames(names.map((n, j) => (j === i ? text : n)))}
                maxLength={16}
                selectTextOnFocus
                returnKeyType="done"
                style={[styles.input, { backgroundColor: teamColors[i] }]}
              />
            ))}
          </View>
          <Choice label="Seconds per turn" options={[30, 45, 60]} value={seconds} onChange={setSeconds} />
          <Choice label="Names in the hat" options={[20, 30, 40]} value={cards} onChange={setCards} />
        </ScrollView>
        <View style={{ gap: 12 }}>
          <Button label="Start" onPress={start} />
          <Button label="Back" color={colors.plum} textColor={colors.paper} onPress={() => router.back()} />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function Choice(props: { label: string; options: number[]; value: number; onChange: (value: number) => void }) {
  return (
    <View style={{ gap: 10 }}>
      <Body style={{ color: colors.mist }}>{props.label}</Body>
      <View style={styles.choices} accessibilityRole="radiogroup">
        {props.options.map((option) => {
          const selected = option === props.value;
          return (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityLabel={`${props.label}: ${option}`}
              accessibilityState={{ checked: selected }}
              onPress={() => props.onChange(option)}
              style={[styles.choice, selected && { backgroundColor: colors.paper }]}
            >
              <Title size={24} style={selected && { color: colors.ink }}>
                {option}
              </Title>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  choices: { flexDirection: 'row', gap: 10 },
  choice: {
    flex: 1,
    minHeight: 52,
    borderRadius: 14,
    backgroundColor: colors.plum,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: { minHeight: 54, borderRadius: 14, paddingHorizontal: 18, fontFamily: font, fontSize: 22, color: '#fff' },
});
