import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, TextInput } from 'react-native';

import { useStore } from '../data/store';
import { useSession } from '../multi/SessionContext';
import { Body, Button, Screen, Title } from '../ui/components';
import { colors, font, teamColors } from '../ui/theme';

export default function Nearby() {
  const store = useStore();
  const { leave, host, browse } = useSession();
  const [name, setName] = useState(() => store.loadSettings().playerName);
  const trimmed = name.trim();
  useFocusEffect(useCallback(() => leave(), [leave]));

  const go = (start: (name: string) => void, to: '/setup' | '/join') => {
    store.saveSettings({ ...store.loadSettings(), playerName: trimmed });
    start(trimmed);
    router.push(to);
  };

  return (
    <Screen
      footer={
        <>
          <Button
            label="Host a game"
            disabled={!trimmed}
            style={!trimmed && { opacity: 0.4 }}
            onPress={() => go(host, '/setup')}
          />
          <Button
            label="Join a game"
            color={teamColors[1]}
            textColor="#fff"
            disabled={!trimmed}
            style={!trimmed && { opacity: 0.4 }}
            onPress={() => go(browse, '/join')}
          />
          <Button label="Back" color={colors.plum} textColor={colors.paper} onPress={() => router.back()} />
        </>
      }
    >
      <ScrollView contentContainerStyle={{ gap: 20 }} keyboardShouldPersistTaps="handled">
        <Title style={{ textAlign: 'left' }}>Several phones</Title>
        <Body>
          One phone hosts and the others join. The clue-giver sees the cards while every other phone shows the
          countdown.
        </Body>
        <TextInput
          accessibilityLabel="Your name"
          placeholder="Your name"
          placeholderTextColor={colors.mist}
          value={name}
          onChangeText={setName}
          maxLength={16}
          autoCorrect={false}
          returnKeyType="done"
          style={styles.input}
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 58,
    borderRadius: 14,
    paddingHorizontal: 18,
    fontFamily: font,
    fontSize: 24,
    color: colors.paper,
    backgroundColor: colors.plum,
  },
});
