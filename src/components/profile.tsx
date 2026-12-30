import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { Avatar, Button, ErrorText, IconField, PRIMARY, RED, Screen, T } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { notify } from '@/lib/dialog';
import { imageUrl, isImageUrl } from '@/lib/images';
import { useStore } from '@/lib/store';
import { showToast } from '@/lib/toast';

type IconName = keyof typeof Ionicons.glyphMap;

/** Custom in-app message modal (see lib/dialog). Re-exported here for existing imports. */
export { notify };

/** Gradient banner with the avatar overlapping its bottom edge, then name + details. */
export function ProfileBanner({
  name,
  photo,
  subtitle,
  location,
  onEdit,
  editLabel = 'Edit Profile',
  backTo,
  cover,
  title = 'My Profile',
}: {
  name: string;
  photo?: string;
  subtitle: string;
  location: string;
  onEdit: () => void;
  editLabel?: string;
  /** Shows a back arrow that goes to this screen (e.g. Home). */
  backTo?: Href;
  /** Uploaded cover photo URL, shown instead of the plain gradient. */
  cover?: string;
  title?: string;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ marginHorizontal: -16 }}>
      <LinearGradient
        colors={['#0A55F0', '#2E8CFF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          height: 150 + insets.top,
          paddingTop: insets.top + 14,
          paddingHorizontal: 20,
          borderBottomLeftRadius: 34,
          borderBottomRightRadius: 34,
          overflow: 'hidden',
        }}>
        {cover && isImageUrl(cover) ? (
          <>
            <Image source={{ uri: imageUrl(cover, { width: 1200, height: 450 }) }} contentFit="cover" style={StyleSheet.absoluteFill} />
            {/* darken the top so the title stays readable */}
            <LinearGradient colors={['rgba(0,0,0,0.45)', 'rgba(0,0,0,0)']} style={StyleSheet.absoluteFill} />
          </>
        ) : (
          <>
            {/* soft decorative circles */}
            <View style={{ position: 'absolute', right: -40, top: -30, width: 170, height: 170, borderRadius: 85, backgroundColor: 'rgba(255,255,255,0.12)' }} />
            <View style={{ position: 'absolute', left: -50, bottom: -70, width: 160, height: 160, borderRadius: 80, backgroundColor: 'rgba(255,255,255,0.10)' }} />
          </>
        )}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          {backTo ? <BackButton fallback={backTo} home color="#fff" style={{ paddingLeft: 0 }} /> : null}
          <T size={20} bold color="#fff">
            {title}
          </T>
        </View>
      </LinearGradient>

      <View style={{ alignItems: 'center', marginTop: -54, paddingHorizontal: 20 }}>
        <View
          style={{
            width: 108,
            height: 108,
            borderRadius: 54,
            backgroundColor: '#fff',
            padding: 4,
            shadowColor: '#0B63F6',
            shadowOpacity: 0.25,
            shadowRadius: 14,
            shadowOffset: { width: 0, height: 6 },
            elevation: 6,
          }}>
          {photo ? (
            <Avatar name={name} photo={photo} size={100} round />
          ) : (
            <LinearGradient
              colors={['#E3EDFF', '#C8DBFF']}
              style={{ flex: 1, borderRadius: 50, alignItems: 'center', justifyContent: 'center' }}>
              <T size={40} bold color={PRIMARY}>
                {(name.trim()[0] ?? '?').toUpperCase()}
              </T>
            </LinearGradient>
          )}
          <Pressable
            onPress={onEdit}
            hitSlop={8}
            style={{
              position: 'absolute',
              right: 0,
              bottom: 2,
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: PRIMARY,
              borderWidth: 3,
              borderColor: '#fff',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Ionicons name="pencil" size={14} color="#fff" />
          </Pressable>
        </View>

        <T size={26} bold style={{ marginTop: 10, textAlign: 'center' }}>
          {name}
        </T>
        {subtitle ? (
          <T size={15} muted style={{ textAlign: 'center', marginTop: 2 }}>
            {subtitle}
          </T>
        ) : null}
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 12, alignItems: 'center' }}>
          {location ? (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
                backgroundColor: theme.backgroundElement,
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 16,
              }}>
              <Ionicons name="location" size={13} color={PRIMARY} />
              <T size={12} bold color="#1D3A8A">
                {location}
              </T>
            </View>
          ) : null}
          <Pressable
            onPress={onEdit}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
              paddingHorizontal: 14,
              paddingVertical: 6,
              borderRadius: 16,
              borderWidth: 1.5,
              borderColor: PRIMARY,
            }}>
            <Ionicons name="create-outline" size={14} color={PRIMARY} />
            <T size={12} bold color={PRIMARY}>
              {editLabel}
            </T>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const STAT_ICONS: IconName[] = ['paper-plane', 'chatbubbles', 'trophy', 'bookmark'];
const STAT_COLORS = ['#0B63F6', '#7C3AED', '#16A34A', '#EA580C'];

/** Floating stat card. Pass up to 4 stats. */
export function StatRow({ stats, icons = STAT_ICONS }: { stats: { label: string; value: number }[]; icons?: IconName[] }) {
  const theme = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: theme.card,
        borderRadius: 22,
        paddingVertical: 16,
        borderWidth: 1,
        borderColor: theme.border,
        shadowColor: '#0B63F6',
        shadowOpacity: 0.12,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
      }}>
      {stats.map((s, i) => (
        <View key={s.label} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
          <View
            style={{
              width: 34,
              height: 34,
              borderRadius: 12,
              backgroundColor: STAT_COLORS[i % 4] + '1A',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Ionicons name={icons[i % icons.length]} size={17} color={STAT_COLORS[i % 4]} />
          </View>
          <T size={20} bold>
            {s.value}
          </T>
          <T size={11} muted numberOfLines={1}>
            {s.label}
          </T>
        </View>
      ))}
    </View>
  );
}

export function ProgressCard({
  percent,
  missing,
  onPress,
}: {
  percent: number;
  missing: string[];
  onPress: () => void;
}) {
  if (percent >= 100) return null;
  return (
    <Pressable onPress={onPress}>
      <LinearGradient
        colors={['#0A55F0', '#2E8CFF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ borderRadius: 22, padding: 16, gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View
            style={{
              width: 48,
              height: 48,
              borderRadius: 24,
              backgroundColor: 'rgba(255,255,255,0.2)',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <T size={15} bold color="#fff">
              {percent}%
            </T>
          </View>
          <View style={{ flex: 1 }}>
            <T size={16} bold color="#fff">
              Complete your profile
            </T>
            <T size={12} color="#DCE8FF">
              Profiles with more details get noticed faster
            </T>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#fff" />
        </View>
        <View style={{ height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.25)' }}>
          <View style={{ width: `${percent}%`, height: 8, borderRadius: 4, backgroundColor: '#fff' }} />
        </View>
        <T size={12} color="#fff">
          Add {missing.slice(0, 3).join(', ')}
          {missing.length > 3 ? ` +${missing.length - 3} more` : ''}
        </T>
      </LinearGradient>
    </Pressable>
  );
}

/** Section card with an icon tile, title and optional edit shortcut. */
export function InfoCard({
  title,
  icon,
  color = PRIMARY,
  onEdit,
  children,
  empty,
}: {
  title: string;
  icon: IconName;
  color?: string;
  onEdit?: () => void;
  children?: ReactNode;
  empty?: string;
}) {
  const theme = useTheme();
  return (
    <View
      style={{
        borderRadius: 22,
        padding: 16,
        gap: 12,
        backgroundColor: theme.card,
        borderWidth: 1,
        borderColor: theme.border,
      }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: 12,
            backgroundColor: color + '1A',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Ionicons name={icon} size={19} color={color} />
        </View>
        <T size={17} bold style={{ flex: 1 }}>
          {title}
        </T>
        {onEdit ? (
          <Pressable onPress={onEdit} hitSlop={10}>
            <Ionicons name="create-outline" size={20} color={theme.textSecondary} />
          </Pressable>
        ) : null}
      </View>
      {children ?? (
        <Pressable onPress={onEdit} disabled={!onEdit}>
          <T size={13} muted>
            {empty}
            {onEdit ? <T size={13} bold color={PRIMARY}>  Add now</T> : null}
          </T>
        </Pressable>
      )}
    </View>
  );
}

/** One bullet per non-empty line. */
export function BulletList({ text }: { text: string }) {
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  return (
    <View style={{ gap: 10 }}>
      {lines.map((l, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
          <View style={{ alignItems: 'center', marginTop: 5 }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: PRIMARY }} />
            {i < lines.length - 1 ? (
              <View style={{ width: 2, height: 22, backgroundColor: '#C9D6F5', marginTop: 2 }} />
            ) : null}
          </View>
          <T size={14} style={{ flex: 1 }} color="#2C3A6B">
            {l}
          </T>
        </View>
      ))}
    </View>
  );
}

export function ContactRow({ icon, text }: { icon: IconName; text: string }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Ionicons name={icon} size={18} color={theme.textSecondary} />
      <T size={14} style={{ flex: 1 }}>
        {text}
      </T>
    </View>
  );
}

export function MenuGroup({ title, children }: { title: string; children: ReactNode }) {
  const theme = useTheme();
  return (
    <View style={{ gap: 8 }}>
      <T size={12} bold muted style={{ marginLeft: 6, letterSpacing: 0.8 }}>
        {title.toUpperCase()}
      </T>
      <View
        style={{
          borderRadius: 22,
          backgroundColor: theme.card,
          borderWidth: 1,
          borderColor: theme.border,
          overflow: 'hidden',
        }}>
        {children}
      </View>
    </View>
  );
}

export function MenuRow({
  icon,
  label,
  onPress,
  right,
  danger,
  color = PRIMARY,
  last,
}: {
  icon: IconName;
  label: string;
  onPress?: () => void;
  right?: ReactNode;
  danger?: boolean;
  color?: string;
  last?: boolean;
}) {
  const theme = useTheme();
  const tone = danger ? RED : color;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        paddingHorizontal: 16,
        paddingVertical: 13,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: theme.border,
        backgroundColor: pressed && onPress ? theme.backgroundElement : 'transparent',
      })}>
      <View
        style={{
          width: 38,
          height: 38,
          borderRadius: 13,
          backgroundColor: tone + '1A',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Ionicons name={icon} size={20} color={tone} />
      </View>
      <T size={15} bold style={{ flex: 1 }} color={danger ? RED : theme.text}>
        {label}
      </T>
      {right ?? (onPress && !danger ? <Ionicons name="chevron-forward" size={18} color={theme.textSecondary} /> : null)}
    </Pressable>
  );
}

export function NotificationsRow({ last }: { last?: boolean }) {
  const { user, updateProfile } = useStore();
  return (
    <MenuRow
      icon="notifications"
      color="#EA580C"
      label="Push Notifications"
      last={last}
      right={
        <Switch
          value={user?.notifications ?? true}
          onValueChange={(v) => updateProfile({ notifications: v })}
          trackColor={{ true: PRIMARY, false: '#C9D6F5' }}
          thumbColor="#fff"
        />
      }
    />
  );
}

/** Log out button, delete link and version line. */
export function AccountFooter({ onLogout, onDelete }: { onLogout: () => void; onDelete: () => void }) {
  return (
    <View style={{ gap: 14, alignItems: 'center', marginTop: 4 }}>
      <View style={{ width: '100%' }}>
        <Pressable
          onPress={onLogout}
          style={({ pressed }) => ({
            flexDirection: 'row',
            gap: 8,
            alignItems: 'center',
            justifyContent: 'center',
            height: 54,
            borderRadius: 27,
            borderWidth: 1.5,
            borderColor: RED,
            backgroundColor: pressed ? '#FDE2E2' : 'transparent',
          })}>
          <Ionicons name="log-out-outline" size={20} color={RED} />
          <T size={16} bold color={RED}>
            Log Out
          </T>
        </Pressable>
      </View>
      <Pressable onPress={onDelete} hitSlop={8}>
        <T size={13} bold muted>
          Delete my account
        </T>
      </Pressable>
      <T size={12} muted>
        MyJob v1.0.0
      </T>
    </View>
  );
}

/** Shared by seeker and company routes. */
export function ChangePasswordForm() {
  const { changePassword } = useStore();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');

  const submit = async () => {
    if (next !== confirm) return setError('New passwords do not match.');
    const r = await changePassword(current, next);
    if (!r.ok) return setError(r.error);
    showToast('Password updated');
    router.back();
  };

  return (
    <Screen>
      <IconField label="Current password" icon="lock-closed-outline" secure value={current} onChangeText={(v) => { setCurrent(v); setError(''); }} />
      <IconField label="New password" icon="key-outline" secure value={next} onChangeText={(v) => { setNext(v); setError(''); }} placeholder="At least 6 characters" />
      <IconField label="Confirm new password" icon="shield-checkmark-outline" secure value={confirm} onChangeText={(v) => { setConfirm(v); setError(''); }} onSubmitEditing={submit} />
      <ErrorText>{error}</ErrorText>
      <Button label="Update Password" onPress={submit} />
    </Screen>
  );
}
