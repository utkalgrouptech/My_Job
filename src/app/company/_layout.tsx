import { Stack } from 'expo-router';

import { headerBack } from '@/components/back-button';
import { useTheme } from '@/hooks/use-theme';

export default function CompanyLayout() {
  const theme = useTheme();
  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerTitleAlign: 'center',
        headerTitleStyle: { fontWeight: '700', fontSize: 18 },
        headerStyle: { backgroundColor: theme.background },
        headerTintColor: theme.text,
        // Same arrow everywhere, and it still works when there is no history (e.g. from a notification).
        headerLeft: headerBack('/company'),
      }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="post" options={{ title: 'Post a Job' }} />
      <Stack.Screen name="job/[id]" options={{ title: 'Applications' }} />
      <Stack.Screen name="application/[id]" options={{ title: 'Candidate' }} />
      <Stack.Screen name="edit-profile" options={{ title: 'Edit Profile' }} />
      <Stack.Screen name="notifications" options={{ title: 'Notifications' }} />
      <Stack.Screen name="team" options={{ title: 'Team & Access' }} />
      <Stack.Screen name="change-password" options={{ title: 'Change Password' }} />
    </Stack>
  );
}
