import { Stack } from 'expo-router';

import { headerBack } from '@/components/back-button';
import { useTheme } from '@/hooks/use-theme';

/** Screens shared by all four roles: experts, tasks, points and the profile screens of the newer roles. */
export default function HubLayout() {
  const theme = useTheme();
  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerTitleAlign: 'center',
        headerTitleStyle: { fontWeight: '700', fontSize: 18 },
        headerStyle: { backgroundColor: theme.background },
        headerTintColor: theme.text,
        headerLeft: headerBack('/'),
      }}>
      <Stack.Screen name="people" options={{ title: 'Find People' }} />
      <Stack.Screen name="person/[id]" options={{ title: 'Profile' }} />
      <Stack.Screen name="new-task" options={{ title: 'Request an Expert' }} />
      <Stack.Screen name="task/[id]" options={{ title: 'Session' }} />
      <Stack.Screen name="wallet" options={{ title: 'Points & Payouts' }} />
      <Stack.Screen name="edit-profile" options={{ title: 'Edit Profile' }} />
      <Stack.Screen name="change-password" options={{ title: 'Change Password' }} />
      <Stack.Screen name="notifications" options={{ title: 'Notifications' }} />
    </Stack>
  );
}
