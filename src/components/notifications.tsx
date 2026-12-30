import { Ionicons } from '@expo/vector-icons';
import { Stack, router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Empty, PRIMARY, Screen, T, confirmAction } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import {
  dayLabel,
  timeAgo,
  useStore,
  type AppNotification,
  type NotifType,
} from '@/lib/store';

const META: Record<NotifType, { icon: keyof typeof Ionicons.glyphMap; color: string }> = {
  application: { icon: 'person-add', color: '#0B63F6' },
  status: { icon: 'flag', color: '#7C3AED' },
  job: { icon: 'briefcase', color: '#16A34A' },
  team: { icon: 'shield-half', color: '#EA580C' },
  task: { icon: 'videocam', color: '#B45309' },
  system: { icon: 'sparkles', color: '#0D9488' },
};

/** Bell icon with an unread badge. Opens the notifications screen for the current role. */
export function BellButton({ color }: { color?: string }) {
  const { unreadCount, user } = useStore();
  const theme = useTheme();
  const target =
    user?.role === 'seeker' ? '/seeker/notifications' : user?.role === 'company' || user?.role === 'hr' ? '/company/notifications' : '/hub/notifications';
  return (
    <Pressable onPress={() => router.push(target)} hitSlop={10} accessibilityLabel="Notifications">
      <Ionicons name="notifications-outline" size={26} color={color ?? theme.text} />
      {unreadCount > 0 ? (
        <View
          style={{
            position: 'absolute',
            top: -5,
            right: -6,
            minWidth: 18,
            height: 18,
            borderRadius: 9,
            paddingHorizontal: 4,
            backgroundColor: '#E11D48',
            borderWidth: 2,
            borderColor: theme.background,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <T size={10} bold color="#fff" style={{ lineHeight: 12 }}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </T>
        </View>
      ) : null}
    </Pressable>
  );
}

export function NotificationsScreen() {
  const { notifications, unreadCount, markRead, markAllRead, clearNotifications, isOwner, loading } = useStore();
  const theme = useTheme();

  const open = (n: AppNotification) => {
    markRead(n.id);
    const l = n.link;
    if (l.to === 'seeker-application')
      router.push({ pathname: '/seeker/application/[id]', params: { id: l.id } });
    else if (l.to === 'seeker-job') router.push({ pathname: '/seeker/job/[id]', params: { id: l.id } });
    else if (l.to === 'company-application')
      router.push({ pathname: '/company/application/[id]', params: { id: l.id } });
    else if (l.to === 'task') router.push({ pathname: '/hub/task/[id]', params: { id: l.id } });
    else if (l.to === 'team' && isOwner) router.push('/company/team');
  };

  const groups = (['Today', 'Yesterday', 'Earlier'] as const)
    .map((label) => ({ label, items: notifications.filter((n) => dayLabel(n.createdAt) === label) }))
    .filter((g) => g.items.length);

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () =>
            notifications.length ? (
              <View style={{ flexDirection: 'row', gap: 18, marginRight: 16 }}>
                <Pressable onPress={markAllRead} hitSlop={10} disabled={!unreadCount} accessibilityLabel="Mark all as read">
                  <Ionicons name="checkmark-done" size={24} color={unreadCount ? PRIMARY : theme.textSecondary} />
                </Pressable>
                <Pressable
                  onPress={() => confirmAction('Clear all notifications?', 'This removes every notification.', clearNotifications)}
                  hitSlop={10}
                  accessibilityLabel="Clear all">
                  <Ionicons name="trash-outline" size={22} color={theme.text} />
                </Pressable>
              </View>
            ) : null,
        }}
      />
      <Screen refreshable>
        {notifications.length === 0 ? (
          <Empty title="You're all caught up" loading={loading} skeleton="notification" hint="New activity will show up here." />
        ) : (
          <>
            {unreadCount > 0 ? (
              <T size={13} muted>
                {unreadCount} unread notification{unreadCount === 1 ? '' : 's'}
              </T>
            ) : null}
            {groups.map((g) => (
              <View key={g.label} style={{ gap: 8 }}>
                <T size={13} bold muted style={{ letterSpacing: 0.8 }}>
                  {g.label.toUpperCase()}
                </T>
                <View
                  style={{
                    borderRadius: 22,
                    overflow: 'hidden',
                    borderWidth: 1,
                    borderColor: theme.border,
                    backgroundColor: theme.card,
                  }}>
                  {g.items.map((n, i) => {
                    const m = META[n.type];
                    return (
                      <Pressable
                        key={n.id}
                        onPress={() => open(n)}
                        style={({ pressed }) => ({
                          flexDirection: 'row',
                          gap: 14,
                          padding: 14,
                          alignItems: 'flex-start',
                          borderBottomWidth: i < g.items.length - 1 ? 1 : 0,
                          borderBottomColor: theme.border,
                          backgroundColor: pressed || !n.read ? theme.backgroundElement : 'transparent',
                        })}>
                        <View
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: 15,
                            backgroundColor: m.color + '1F',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}>
                          <Ionicons name={m.icon} size={21} color={m.color} />
                        </View>
                        <View style={{ flex: 1, gap: 2 }}>
                          <T size={15} bold={!n.read} style={n.read ? { fontWeight: '600' } : undefined}>
                            {n.title}
                          </T>
                          <T size={13} muted>
                            {n.body}
                          </T>
                          <T size={12} color={n.read ? theme.textSecondary : PRIMARY} bold={!n.read}>
                            {timeAgo(n.createdAt)}
                          </T>
                        </View>
                        {!n.read ? (
                          <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: PRIMARY, marginTop: 6 }} />
                        ) : null}
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ))}
          </>
        )}
      </Screen>
    </>
  );
}
