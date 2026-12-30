/** Dashboard building blocks shared by all four roles. */
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { BellButton } from '@/components/notifications';
import { TaskCard } from '@/components/tasks';
import { Avatar, SectionHeader, T } from '@/components/ui';
import { useStatusBarStyle } from '@/hooks/use-status-bar';
import { useTheme } from '@/hooks/use-theme';
import type { Task } from '@/lib/platform';
import { homeOf, ROLE_META, type AccountKind } from '@/lib/roles';
import { useStore } from '@/lib/store';

type IconName = keyof typeof Ionicons.glyphMap;

/** Shown until the super admin approves a new account. */
export function ApprovalBanner() {
  const { user } = useStore();
  if (!user || user.approval === 'approved') return null;
  const rejected = user.approval === 'rejected';
  return (
    <View style={{ flexDirection: 'row', gap: 12, padding: 14, borderRadius: 18, backgroundColor: rejected ? '#FDE2E2' : '#FEF3C7' }}>
      <Ionicons name={rejected ? 'close-circle' : 'hourglass'} size={24} color={rejected ? '#B91C1C' : '#B45309'} />
      <View style={{ flex: 1 }}>
        <T size={14} bold color={rejected ? '#991B1B' : '#92400E'}>
          {rejected ? 'Account not approved' : 'Waiting for admin approval'}
        </T>
        <T size={12} color={rejected ? '#991B1B' : '#92400E'}>
          {rejected
            ? 'Please contact support for details.'
            : 'Once approved your profile goes live and you get 100 points to start.'}
        </T>
      </View>
    </View>
  );
}

/**
 * The role-coloured banner at the top of each home screen: who is signed in, what matters now and
 * one main action. The stats card below overlaps its bottom edge.
 */
export function HomeTop({
  kind,
  subtitle,
  eyebrow,
  title,
  text,
  children,
}: {
  kind: AccountKind;
  subtitle: string;
  eyebrow?: string;
  title: string;
  text?: string;
  /** The main action. */
  children?: ReactNode;
}) {
  const meta = ROLE_META[kind];
  const { user } = useStore();
  useStatusBarStyle('light');
  if (!user) return null;
  return (
    <LinearGradient
      colors={meta.gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={{
        paddingHorizontal: 16,
        paddingTop: 10,
        paddingBottom: 52,
        gap: 18,
        overflow: 'hidden',
        borderBottomLeftRadius: 28,
        borderBottomRightRadius: 28,
      }}>
      <Ionicons name={meta.icon} size={190} color="rgba(255,255,255,0.08)" style={{ position: 'absolute', right: -40, top: 40 }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Pressable
          onPress={() => router.navigate(`${homeOf(user.role)}/profile`)}
          accessibilityRole="button"
          accessibilityLabel="Open my profile"
          style={({ pressed }) => ({ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, opacity: pressed ? 0.7 : 1 })}>
          <View style={{ padding: 2, borderRadius: 26, backgroundColor: '#fff' }}>
            <Avatar name={user.name} photo={user.avatar} size={44} round />
          </View>
          <View style={{ flex: 1 }}>
            <T size={16} bold color="#fff" numberOfLines={1}>
              {user.name}
            </T>
            <T size={12} color="#fff" numberOfLines={1}>
              {subtitle}
            </T>
          </View>
        </Pressable>
        {user.role !== 'hr' ? (
          <Pressable
            onPress={() => router.push('/hub/wallet')}
            hitSlop={8}
            accessibilityLabel={`${user.points} points`}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              minHeight: 36,
              paddingHorizontal: 12,
              borderRadius: 18,
              backgroundColor: 'rgba(255,255,255,0.18)',
              opacity: pressed ? 0.7 : 1,
            })}>
            <Ionicons name="star" size={14} color="#FCD34D" />
            <T size={13} bold color="#fff">
              {user.points}
            </T>
          </Pressable>
        ) : null}
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' }}>
          <BellButton color="#fff" />
        </View>
      </View>
      <View style={{ gap: 2 }}>
        {eyebrow ? (
          <T size={13} color="#fff">
            {eyebrow}
          </T>
        ) : null}
        <T size={28} bold color="#fff" style={{ lineHeight: 34 }}>
          {title}
        </T>
        {text ? (
          <T size={13} color="#fff">
            {text}
          </T>
        ) : null}
      </View>
      {children}
    </LinearGradient>
  );
}

export interface Stat {
  label: string;
  value: string | number;
  icon: IconName;
  onPress?: () => void;
}

/** White card of numbers, pulled up over the bottom of the banner. */
export function StatsCard({ kind, stats }: { kind: AccountKind; stats: Stat[] }) {
  const theme = useTheme();
  const color = theme.text;
  const accent = ROLE_META[kind].color;
  return (
    <View style={[{ marginTop: -46, flexDirection: 'row', paddingVertical: 6 }, surface(theme)]}>
      {stats.map((s, i) => (
        <Pressable
          key={s.label}
          disabled={!s.onPress}
          onPress={s.onPress}
          accessibilityLabel={`${s.label}: ${s.value}`}
          style={({ pressed }) => ({
            flex: 1,
            alignItems: 'center',
            gap: 2,
            paddingVertical: 8,
            paddingHorizontal: 4,
            borderLeftWidth: i ? 1 : 0,
            borderLeftColor: theme.border,
            opacity: pressed ? 0.6 : 1,
          })}>
          <Ionicons name={s.icon} size={18} color={accent} />
          <T size={21} bold color={color} numberOfLines={1}>
            {s.value}
          </T>
          <T size={12} muted numberOfLines={1}>
            {s.label}
          </T>
        </Pressable>
      ))}
    </View>
  );
}

const surface = (theme: ReturnType<typeof useTheme>) => ({
  backgroundColor: theme.card,
  borderRadius: 20,
  borderWidth: 1,
  borderColor: theme.border,
  shadowColor: '#1B2A5E',
  shadowOpacity: 0.1,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 8 },
  elevation: 3,
});

/** A plain role-coloured summary, for screens below the home screen. */
export function BalanceCard({
  kind,
  title,
  text,
  stats,
}: {
  kind: AccountKind;
  title: string;
  text: string;
  stats?: { label: string; value: string }[];
}) {
  return (
    <LinearGradient colors={ROLE_META[kind].gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 20, padding: 20, gap: 14 }}>
      <View>
        <T size={28} bold color="#fff">
          {title}
        </T>
        <T size={13} color="#fff">
          {text}
        </T>
      </View>
      {stats ? (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {stats.map((s) => (
            <View key={s.label} style={{ flex: 1, alignItems: 'center', padding: 10, borderRadius: 14, backgroundColor: 'rgba(0,0,0,0.18)' }}>
              <T size={18} bold color="#fff" numberOfLines={1}>
                {s.value}
              </T>
              <T size={12} color="#fff" numberOfLines={1}>
                {s.label}
              </T>
            </View>
          ))}
        </View>
      ) : null}
    </LinearGradient>
  );
}

/** The white button inside the home banner. */
export function HeroButton({ kind, icon, label, onPress }: { kind: AccountKind; icon: IconName; label: string; onPress: () => void }) {
  const color = ROLE_META[kind].gradient[0];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        minHeight: 48,
        paddingHorizontal: 16,
        borderRadius: 16,
        backgroundColor: '#fff',
        opacity: pressed ? 0.85 : 1,
      })}>
      <Ionicons name={icon} size={20} color={color} />
      <T size={15} bold color={color}>
        {label}
      </T>
    </Pressable>
  );
}

export interface Action {
  icon: IconName;
  label: string;
  color: string;
  onPress: () => void;
}

/** One card of shortcuts, so the lists below stay in view on a small phone. */
export function QuickActions({ actions }: { actions: Action[] }) {
  const theme = useTheme();
  return (
    <View style={[{ flexDirection: 'row', paddingVertical: 14, paddingHorizontal: 4 }, surface(theme)]}>
      {actions.map((a) => (
        <Pressable
          key={a.label}
          onPress={a.onPress}
          accessibilityRole="button"
          accessibilityLabel={a.label}
          style={({ pressed }) => ({ flex: 1, alignItems: 'center', gap: 8, paddingHorizontal: 2, opacity: pressed ? 0.6 : 1 })}>
          <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: a.color + '18', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={a.icon} size={24} color={a.color} />
          </View>
          <T size={12} bold numberOfLines={2} style={{ textAlign: 'center', lineHeight: 15 }}>
            {a.label}
          </T>
        </Pressable>
      ))}
    </View>
  );
}

const ATTENTION: Partial<Record<Task['status'], number>> = { delivered: 0, assigned: 1, open: 2, review: 3 };

/** A client's running sessions, the ones waiting on them first. Renders nothing when there are none. */
export function SessionsPreview({ tasks, onSeeAll }: { tasks: Task[] | undefined; onSeeAll: () => void }) {
  const list = (tasks ?? [])
    .filter((t) => ATTENTION[t.status] !== undefined)
    .sort((a, b) => ATTENTION[a.status]! - ATTENTION[b.status]!)
    .slice(0, 2);
  if (!list.length) return null;
  return (
    <>
      <SectionHeader title="Your Sessions" action="See All" onAction={onSeeAll} />
      {list.map((t) => (
        <TaskCard key={t.id} task={t} />
      ))}
    </>
  );
}

/** Read-only stars, or a picker when `onChange` is given. */
export function Stars({ value, onChange, size = 16 }: { value: number; onChange?: (n: number) => void; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: onChange ? 8 : 2 }} accessibilityLabel={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Pressable key={n} disabled={!onChange} onPress={() => onChange?.(n)} hitSlop={onChange ? 6 : 0} accessibilityLabel={`${n} stars`}>
          <Ionicons name={value >= n ? 'star' : value >= n - 0.5 ? 'star-half' : 'star-outline'} size={size} color="#F59E0B" />
        </Pressable>
      ))}
    </View>
  );
}

export function RatingLine({ rating = 0, ratings = 0 }: { rating?: number; ratings?: number }) {
  if (!ratings) return <T size={12} muted>No ratings yet</T>;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Stars value={rating} size={14} />
      <T size={12} bold>
        {rating.toFixed(1)} ({ratings})
      </T>
    </View>
  );
}
