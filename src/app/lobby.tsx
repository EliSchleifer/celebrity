import { Redirect, router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { useStore } from '../data/store';
import { useSession } from '../multi/SessionContext';
import { Body, Button, Screen, Title } from '../ui/components';
import { colors, teamColors } from '../ui/theme';

/** Every phone picks the team it plays for; the host starts when all have. */
export default function Lobby() {
  const store = useStore();
  const { mode, me, room, notice, pickTeam, dispatch } = useSession();
  if (mode === 'browsing') return <Redirect href="/join" />;
  if (mode === 'solo' || !room) return <Redirect href="/" />;
  if (room.game) return <Redirect href="/game" />;

  const hosting = mode === 'host';
  const undecided = room.players.filter((p) => p.team === null);
  const ready = undecided.length === 0;

  const start = () => {
    const { cards, seconds, shuffle } = store.loadSettings();
    dispatch({ type: 'newGame', teams: room.teams, seconds, shuffle, deck: store.drawDeck(cards) });
  };

  return (
    <Screen
      footer={
        <>
          {hosting ? (
            <Button label="Start game" disabled={!ready} style={!ready && { opacity: 0.4 }} onPress={start} />
          ) : (
            <Body style={styles.note}>The host starts the game when everyone has a team.</Body>
          )}
          <Button label="Leave" color={colors.plum} textColor={colors.paper} onPress={() => router.dismissTo('/')} />
        </>
      }
    >
      <Title>Pick your team</Title>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 12, paddingVertical: 20 }}>
        {room.teams.map((team, t) => {
          const members = room.players.filter((p) => p.team === t);
          const mine = members.some((p) => p.id === me);
          return (
            <Pressable
              key={t}
              accessibilityRole="radio"
              accessibilityLabel={`Join ${team}`}
              aria-checked={mine}
              onPress={() => pickTeam(t)}
              style={[styles.team, { backgroundColor: teamColors[t] }, mine && { borderColor: colors.gold }]}
            >
              <Title size={30} style={{ textAlign: 'left' }} numberOfLines={1}>
                {team}
              </Title>
              <Body style={{ color: '#fff' }}>
                {members.map((p) => (p.id === me ? `${p.name} (you)` : p.name)).join(', ') || 'No phones yet'}
              </Body>
            </Pressable>
          );
        })}
        {undecided.length > 0 && (
          <Body style={styles.note}>Still choosing: {undecided.map((p) => p.name).join(', ')}</Body>
        )}
        {hosting && room.players.length === 1 && (
          <Body style={styles.note}>On the other phones, tap “Play on several phones”, then “Join a game”.</Body>
        )}
        {notice && <Body style={{ color: colors.gold }}>{notice}</Body>}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  team: { borderRadius: 20, padding: 20, gap: 4, borderWidth: 4, borderColor: 'transparent' },
  note: { textAlign: 'center', color: colors.mist },
});
