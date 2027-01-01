import { Redirect, router } from 'expo-router';
import { ActivityIndicator, ScrollView, View } from 'react-native';

import { useSession } from '../multi/SessionContext';
import { Body, Button, Screen, Title } from '../ui/components';
import { colors } from '../ui/theme';

export default function Join() {
  const { mode, found, notice, join } = useSession();
  if (mode === 'guest') return <Redirect href="/lobby" />;
  if (mode !== 'browsing') return <Redirect href="/" />;

  return (
    <Screen footer={<Button label="Back" color={colors.plum} textColor={colors.paper} onPress={() => router.back()} />}>
      <Title style={{ textAlign: 'left' }}>Join a game</Title>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 12, paddingVertical: 20 }}>
        {notice && <Body style={{ color: colors.gold }}>{notice}</Body>}
        {found.map((peer) => (
          <Button key={peer.id} label={`${peer.name}'s game`} color={colors.paper} onPress={() => join(peer.id)} />
        ))}
        {found.length === 0 && (
          <View style={{ alignItems: 'center', gap: 16, paddingTop: 60 }}>
            <ActivityIndicator color={colors.gold} size="large" />
            <Body style={{ textAlign: 'center' }}>Looking for a host nearby. Keep Bluetooth and Wi-Fi turned on.</Body>
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}
