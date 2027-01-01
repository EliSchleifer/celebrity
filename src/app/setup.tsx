import { router } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from 'react-native';

import { useStore } from '../data/store';
import { useSession } from '../multi/SessionContext';
import { Body, Button, Screen, Title } from '../ui/components';
import { colors, font, teamColors } from '../ui/theme';

export default function Setup() {
  const store = useStore();
  const session = useSession();
  const hosting = session.mode === 'host';
  const [saved] = useState(() => store.loadSettings());
  const [teamCount, setTeamCount] = useState(saved.teamCount);
  const [names, setNames] = useState(saved.teamNames);
  const [cards, setCards] = useState(saved.cards);
  const [shuffle, setShuffle] = useState(saved.shuffle);
  const [seconds, setSeconds] = useState(saved.seconds);

  const start = () => {
    const teamNames = names.map((n, i) => n.trim() || `Team ${i + 1}`);
    store.saveSettings({ ...saved, teamCount, teamNames, cards, seconds, shuffle });
    const teams = teamNames.slice(0, teamCount);
    session.setTeams(teams);
    if (hosting) return router.replace('/lobby');
    session.dispatch({ type: 'newGame', teams, seconds, shuffle, deck: store.drawDeck(cards) });
    router.replace('/game');
  };

  return (
    <Screen
      footer={
        <>
          <Button label={hosting ? 'Next' : 'Start'} onPress={start} />
          <Button label="Back" color={colors.plum} textColor={colors.paper} onPress={() => router.back()} />
        </>
      }
    >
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
          <Choice label="Seconds per turn" options={[30, 45, 60, 90]} value={seconds} onChange={setSeconds} />
          <Choice label="Names in the hat" options={[20, 30, 40]} value={cards} onChange={setCards} />
          <View style={styles.toggle}>
            <Body style={{ flex: 1, color: colors.mist }}>Shuffle when the turn passes</Body>
            <Switch
              accessibilityLabel="Shuffle when the turn passes"
              value={shuffle}
              onValueChange={setShuffle}
              trackColor={{ false: colors.plum, true: colors.yes }}
              thumbColor={colors.paper}
            />
          </View>
        </ScrollView>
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
              aria-checked={selected}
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
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 },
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
