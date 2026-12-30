import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState, type ReactNode, type Ref } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  RefreshControl,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MaxContentWidth } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useKeyboardHeight } from '@/hooks/use-keyboard-height';
import { useTheme } from '@/hooks/use-theme';
import { AVATARS, COMPANY_LOGOS, imageUrl, isImageUrl } from '@/lib/images';
import { useStore } from '@/lib/store';

export const PRIMARY = '#0B63F6';
export const GREEN = '#16A34A';
export const RED = '#DC2626';
export const AMBER = '#D97706';
export const BRAND_GRADIENT = ['#1E7BFF', '#0B4FE0'] as const;

/** Custom in-app confirmation modal (see lib/dialog). Re-exported here for existing imports. */
export { confirmAction } from '@/lib/dialog';

export function Screen({
  children,
  padTop,
  header,
  top,
  footer,
  style,
  refreshable,
  onRefresh: reload,
  scrollRef,
}: {
  children: ReactNode;
  padTop?: boolean;
  /** Enables pull-to-refresh, which re-downloads data from the server. */
  refreshable?: boolean;
  /** Pull-to-refresh for data the screen loads itself. */
  onRefresh?: () => Promise<unknown>;
  /** Fixed bar pinned above the scrolling content. */
  header?: ReactNode;
  /** Full-width banner that scrolls with the page and runs under the status bar. `color` is its top edge. */
  top?: { node: ReactNode; color: string };
  footer?: ReactNode;
  style?: ViewStyle;
  /** For screens that scroll themselves to a section. */
  scrollRef?: Ref<ScrollViewInstance>;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { refresh } = useStore();
  const [refreshing, setRefreshing] = useState(false);
  const keyboard = useKeyboardHeight();
  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refresh(), reload?.()]);
    setRefreshing(false);
  };
  return (
    <View style={{ flex: 1, backgroundColor: theme.background, paddingBottom: keyboard }}>
      {header ? (
        <View
          style={{
            paddingTop: insets.top + 10,
            paddingBottom: 10,
            paddingHorizontal: 16,
            alignItems: 'center',
            backgroundColor: theme.background,
            zIndex: 2,
          }}>
          <View style={{ width: '100%', maxWidth: MaxContentWidth }}>{header}</View>
        </View>
      ) : null}
      {/* Stays put while scrolling, so the status-bar icons always have the banner colour behind them. */}
      {top ? <View style={{ height: insets.top, backgroundColor: top.color }} /> : null}
      <ScrollView
        ref={scrollRef}
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          refreshable || reload ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={PRIMARY} colors={[PRIMARY]} /> : undefined
        }
        contentContainerStyle={[
          styles.screen,
          { paddingTop: 16 + (padTop ? insets.top : 0), paddingBottom: footer ? 24 : 32 + insets.bottom },
          top && { paddingTop: 0, paddingHorizontal: 0 },
          style,
        ]}>
        {top ? <View style={{ alignSelf: 'stretch' }}>{top.node}</View> : null}
        <View style={[styles.inner, top && { paddingHorizontal: 16 }]}>{children}</View>
      </ScrollView>
      {footer ? (
        <View
          style={[
            styles.footer,
            { backgroundColor: theme.card, borderColor: theme.border, paddingBottom: 12 + insets.bottom },
          ]}>
          <View style={styles.footerInner}>{footer}</View>
        </View>
      ) : null}
    </View>
  );
}

export function T({
  children,
  size = 15,
  bold,
  muted,
  color,
  style,
  numberOfLines,
}: {
  children: ReactNode;
  size?: number;
  bold?: boolean;
  muted?: boolean;
  color?: string;
  style?: object;
  numberOfLines?: number;
}) {
  const theme = useTheme();
  return (
    <Text
      numberOfLines={numberOfLines}
      style={[
        {
          fontSize: size,
          lineHeight: size * 1.4,
          fontWeight: bold ? '700' : '500',
          color: color ?? (muted ? theme.textSecondary : theme.text),
        },
        style,
      ]}>
      {children}
    </Text>
  );
}

export function Card({ children, onPress }: { children: ReactNode; onPress?: () => void }) {
  const theme = useTheme();
  const body = [styles.card, { backgroundColor: theme.card, borderColor: theme.border }];
  if (!onPress) return <View style={body}>{children}</View>;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [body, pressed && { opacity: 0.75 }]}>
      {children}
    </Pressable>
  );
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
  flex,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'success' | 'danger';
  disabled?: boolean;
  flex?: boolean;
}) {
  const theme = useTheme();
  const outline = variant === 'outline';
  const fg = outline ? '#1D3A8A' : variant === 'secondary' ? theme.text : '#fff';
  const solid = { primary: PRIMARY, success: GREEN, danger: RED, secondary: theme.backgroundSelected }[
    (outline ? 'primary' : variant) as 'primary' | 'success' | 'danger' | 'secondary'
  ];
  const text = (
    <Text numberOfLines={2} maxFontSizeMultiplier={1.3} style={{ color: fg, fontWeight: '700', fontSize: 16, textAlign: 'center' }}>
      {label}
    </Text>
  );
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [flex && { flex: 1 }, { opacity: disabled ? 0.5 : pressed ? 0.85 : 1 }]}>
      {variant === 'primary' ? (
        <LinearGradient
          colors={['#0B5BFA', '#2D8BFF']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.button}>
          {text}
        </LinearGradient>
      ) : (
        <View
          style={[
            styles.button,
            outline
              ? { borderWidth: 1.5, borderColor: '#3B63E8', backgroundColor: theme.card }
              : { backgroundColor: solid },
          ]}>
          {text}
        </View>
      )}
    </Pressable>
  );
}

export function Field({
  label,
  multiline,
  required,
  ...rest
}: TextInputProps & { label: string; required?: boolean }) {
  const theme = useTheme();
  return (
    <View style={{ gap: 6 }}>
      <T size={15} bold>
        {label}
        {required ? <Text style={{ color: RED }}> *</Text> : null}
      </T>
      <TextInput
        placeholderTextColor={theme.textSecondary}
        multiline={multiline}
        {...rest}
        style={[
          styles.input,
          {
            backgroundColor: theme.card,
            borderColor: theme.backgroundSelected,
            color: theme.text,
            minHeight: multiline ? 104 : undefined,
            textAlignVertical: multiline ? 'top' : 'center',
          },
        ]}
      />
    </View>
  );
}

export function IconField({
  label,
  icon,
  secure,
  ...rest
}: TextInputProps & { label: string; icon: keyof typeof Ionicons.glyphMap; secure?: boolean }) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  const [show, setShow] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <T size={14} bold>
        {label}
      </T>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          paddingHorizontal: 14,
          borderRadius: 16,
          borderWidth: 1.5,
          backgroundColor: focused ? theme.card : theme.backgroundElement,
          borderColor: focused ? PRIMARY : 'transparent',
        }}>
        <Ionicons name={icon} size={20} color={focused ? PRIMARY : theme.textSecondary} />
        <TextInput
          placeholderTextColor={theme.textSecondary}
          secureTextEntry={secure && !show}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...rest}
          style={[{ flex: 1, fontSize: 15, color: theme.text, paddingVertical: 15 }, { outlineStyle: 'none' } as object]}
        />
        {secure ? (
          <Pressable onPress={() => setShow(!show)} hitSlop={10}>
            <Ionicons name={show ? 'eye-off-outline' : 'eye-outline'} size={20} color={theme.textSecondary} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export function RoleCard({
  icon,
  title,
  text,
  active,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  text: string;
  active: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        flex: 1,
        gap: 6,
        padding: 14,
        borderRadius: 18,
        borderWidth: 1.5,
        borderColor: active ? PRIMARY : theme.backgroundSelected,
        backgroundColor: active ? theme.backgroundElement : theme.card,
      }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View
          style={{
            width: 38,
            height: 38,
            borderRadius: 12,
            backgroundColor: active ? PRIMARY : theme.backgroundElement,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Ionicons name={icon} size={20} color={active ? '#fff' : PRIMARY} />
        </View>
        <Ionicons
          name={active ? 'checkmark-circle' : 'ellipse-outline'}
          size={22}
          color={active ? PRIMARY : theme.backgroundSelected}
        />
      </View>
      <T size={15} bold>
        {title}
      </T>
      <T size={12} muted>
        {text}
      </T>
    </Pressable>
  );
}

export function SearchBar({
  value,
  onChangeText,
  placeholder,
}: {
  value: string;
  onChangeText: (v: string) => void;
  placeholder: string;
}) {
  const theme = useTheme();
  return (
    <View style={[styles.search, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <Ionicons name="search-outline" size={20} color={theme.textSecondary} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.textSecondary}
        style={{ flex: 1, fontSize: 15, color: theme.text, paddingVertical: 12 }}
      />
    </View>
  );
}

export function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active?: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: active ? PRIMARY : theme.card,
          borderColor: active ? PRIMARY : theme.border,
        },
      ]}>
      <Text style={{ color: active ? '#fff' : theme.text, fontWeight: '600', fontSize: 13 }}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Chips({ children, nowrap }: { children: ReactNode; nowrap?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: nowrap ? 'nowrap' : 'wrap', gap: nowrap ? 6 : 8 }}>
      {children}
    </View>
  );
}

export function SkillTags({ skills }: { skills: string }) {
  const theme = useTheme();
  const list = skills
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (!list.length) return null;
  return (
    <Chips>
      {list.map((s) => (
        <View key={s} style={[styles.skill, { backgroundColor: theme.backgroundElement }]}>
          <Text style={{ color: theme.text, fontSize: 13, fontWeight: '500' }}>{s}</Text>
        </View>
      ))}
    </Chips>
  );
}

const STATUS = {
  pending: { label: 'Applied', color: '#15803D', bg: '#D5F5E3' },
  viewed: { label: 'Viewed', color: '#33406B', bg: '#E6EAF5' },
  interview: { label: 'Interview', color: '#1D4ED8', bg: '#DCE8FF' },
  approved: { label: 'Offer', color: '#15803D', bg: '#D5F5E3' },
  rejected: { label: 'Rejected', color: '#B91C1C', bg: '#FDE2E2' },
  open: { label: 'Open', color: '#15803D', bg: '#D5F5E3' },
  closed: { label: 'Closed', color: '#B91C1C', bg: '#FDE2E2' },
} as const;

export function Badge({
  status,
  label,
  neutral,
  onPress,
}: {
  status: keyof typeof STATUS;
  label?: string;
  neutral?: boolean;
  onPress?: () => void;
}) {
  const s = neutral ? { label: '', color: '#1D3A8A', bg: '#E3EBFC' } : STATUS[status];
  const body = (
    <View
      style={[
        styles.badge,
        { backgroundColor: s.bg },
        onPress && { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 14 },
      ]}>
      <Text style={{ color: s.color, fontWeight: '700', fontSize: onPress ? 14 : 12 }}>
        {label ?? s.label}
      </Text>
    </View>
  );
  return onPress ? <Pressable onPress={onPress}>{body}</Pressable> : body;
}

const AVATAR_COLORS = ['#4285F4', '#0866FF', '#FF9900', '#00A4EF', '#7C3AED', '#E11D48', '#0D9488'];

export function Avatar({
  name,
  size = 48,
  round,
  photo,
}: {
  name: string;
  size?: number;
  round?: boolean;
  /** Uploaded image URL, or a key into AVATARS (bundled demo photos). */
  photo?: string;
}) {
  const theme = useTheme();
  const radius = round ? size / 2 : size * 0.3;
  const logo = COMPANY_LOGOS[name.trim().toLowerCase()];
  const picture = photo
    ? isImageUrl(photo)
      ? { uri: imageUrl(photo, { width: size * 2, height: size * 2 }) }
      : AVATARS[photo]
    : undefined;
  if (picture || logo) {
    return (
      <View
        style={{
          width: size,
          height: size,
          borderRadius: radius,
          overflow: 'hidden',
          backgroundColor: '#fff',
          borderWidth: 1,
          borderColor: theme.border,
        }}>
        <Image
          source={picture ?? logo}
          contentFit={picture ? 'cover' : 'contain'}
          style={{ width: '100%', height: '100%' }}
        />
      </View>
    );
  }
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 997;
  const color = AVATAR_COLORS[h % AVATAR_COLORS.length];
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: theme.border,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Text style={{ color, fontWeight: '800', fontSize: size * 0.46 }}>
        {(name.trim()[0] ?? '?').toUpperCase()}
      </Text>
    </View>
  );
}

export function SectionHeader({
  title,
  action,
  onAction,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
      <T size={17} bold>
        {title}
      </T>
      {action ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <LinkLabel label={action} />
        </Pressable>
      ) : null}
    </View>
  );
}

/** A small link-style label ("See all", "Track") followed by a chevron icon. */
export function LinkLabel({ label, size = 13, color = PRIMARY }: { label: string; size?: number; color?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
      <T size={size} bold color={color}>
        {label}
      </T>
      <Ionicons name="chevron-forward" size={size + 2} color={color} />
    </View>
  );
}

export function IconRow({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Ionicons name={icon} size={20} color={PRIMARY} />
      <T>{text}</T>
    </View>
  );
}

export function GradientCard({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return (
    <LinearGradient
      colors={BRAND_GRADIENT}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[{ borderRadius: 20, padding: 20 }, style]}>
      {children}
    </LinearGradient>
  );
}

export function Select({
  label,
  value,
  options,
  placeholder,
  onChange,
  required,
}: {
  label: string;
  value: string;
  options: readonly string[];
  placeholder: string;
  onChange: (v: string) => void;
  required?: boolean;
}) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <T size={15} bold>
        {label}
        {required ? <Text style={{ color: RED }}> *</Text> : null}
      </T>
      <Pressable
        onPress={() => setOpen(!open)}
        style={[
          styles.input,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          },
        ]}>
        <Text style={{ color: value ? theme.text : theme.textSecondary, fontSize: 15 }}>
          {value || placeholder}
        </Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={theme.text} />
      </Pressable>
      {open ? (
        <ScrollView
          nestedScrollEnabled
          keyboardShouldPersistTaps="handled"
          style={[styles.menu, { maxHeight: 240, backgroundColor: theme.card, borderColor: theme.border }]}>
          {options.map((o) => (
            <Pressable
              key={o}
              onPress={() => {
                onChange(o);
                setOpen(false);
              }}
              style={{ paddingVertical: 12, paddingHorizontal: 14 }}>
              <Text style={{ color: o === value ? PRIMARY : theme.text, fontWeight: o === value ? '700' : '500' }}>
                {o}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
}

export function DropChip({
  label,
  active,
  open,
  onPress,
  chevron = true,
}: {
  label: string;
  active?: boolean;
  open?: boolean;
  onPress: () => void;
  chevron?: boolean;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.dropChip,
        {
          backgroundColor: theme.backgroundElement,
          borderColor: active ? PRIMARY : theme.backgroundElement,
        },
      ]}>
      <Text style={{ color: theme.text, fontWeight: '600', fontSize: 13 }}>{label}</Text>
      {chevron ? <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={14} color={theme.text} /> : null}
    </Pressable>
  );
}

export function Segment({
  options,
  value,
  onChange,
}: {
  options: readonly string[];
  value: string;
  onChange: (v: string) => void;
}) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      {options.map((o) => {
        const active = o === value;
        return (
          <Pressable
            key={o}
            onPress={() => onChange(o)}
            style={{
              flex: 1,
              height: 46,
              borderRadius: 18,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: active ? PRIMARY : theme.backgroundElement,
            }}>
            <Text style={{ color: active ? '#fff' : theme.text, fontWeight: '700', fontSize: 14 }}>{o}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** A shimmering placeholder block shown while data loads. */
export function Skeleton({
  width = '100%',
  height = 14,
  radius = 8,
  style,
}: {
  width?: number | '%' | `${number}%`;
  height?: number;
  radius?: number;
  style?: ViewStyle;
}) {
  const dark = useColorScheme() === 'dark';
  const [x] = useState(() => new Animated.Value(0));
  const [w, setW] = useState(0);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(x, { toValue: 1, duration: 1300, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [x]);

  const base = dark ? '#222B4D' : '#E3E9F6';
  const shine = dark ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.75)';
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      style={[{ width: width as number, height, borderRadius: radius, backgroundColor: base, overflow: 'hidden' }, style]}>
      {w > 0 && (
        <Animated.View
          style={{
            ...StyleSheet.absoluteFill,
            transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [-w, w] }) }],
          }}>
          <LinearGradient
            colors={['transparent', shine, 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{ flex: 1 }}
          />
        </Animated.View>
      )}
    </View>
  );
}

export type SkeletonKind = 'job' | 'row' | 'notification';

function SkeletonItem({ kind }: { kind: SkeletonKind }) {
  const theme = useTheme();
  if (kind === 'notification') {
    return (
      <View style={{ flexDirection: 'row', gap: 12, paddingVertical: 12 }}>
        <Skeleton width={42} height={42} radius={21} />
        <View style={{ flex: 1, gap: 8 }}>
          <Skeleton width="55%" height={14} />
          <Skeleton width="90%" height={12} />
        </View>
      </View>
    );
  }
  if (kind === 'row') {
    return (
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          padding: 14,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: theme.border,
          backgroundColor: theme.tile,
        }}>
        <Skeleton width={48} height={48} radius={24} />
        <View style={{ flex: 1, gap: 8 }}>
          <Skeleton width="60%" height={15} />
          <Skeleton width="40%" height={12} />
        </View>
        <Skeleton width={64} height={24} radius={12} />
      </View>
    );
  }
  return (
    <View
      style={{
        gap: 14,
        padding: 16,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: theme.border,
        backgroundColor: theme.tile,
      }}>
      <View style={{ flexDirection: 'row', gap: 14 }}>
        <Skeleton width={62} height={62} radius={16} />
        <View style={{ flex: 1, gap: 9, paddingTop: 2 }}>
          <Skeleton width="80%" height={17} />
          <Skeleton width="50%" height={14} />
          <Skeleton width="65%" height={13} />
        </View>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Skeleton width={110} height={16} />
        <Skeleton width={84} height={30} radius={15} />
      </View>
    </View>
  );
}

/** A stack of placeholder items that match the real list rows. */
export function ListSkeleton({ kind = 'job', count = 4 }: { kind?: SkeletonKind; count?: number }) {
  return (
    <View style={{ gap: kind === 'notification' ? 0 : 14 }}>
      {Array.from({ length: count }, (_, i) => (
        <SkeletonItem key={i} kind={kind} />
      ))}
    </View>
  );
}

/** Empty-state message; while `loading` it shows skeleton placeholders instead. */
export function Empty({
  title,
  hint,
  loading,
  skeleton = 'job',
}: {
  title: string;
  hint?: string;
  loading?: boolean;
  skeleton?: SkeletonKind;
}) {
  if (loading) return <ListSkeleton kind={skeleton} />;
  return (
    <View style={{ alignItems: 'center', paddingVertical: 36, paddingHorizontal: 24, gap: 6 }}>
      <View
        style={{
          width: 72,
          height: 72,
          borderRadius: 36,
          backgroundColor: PRIMARY + '14',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 6,
        }}>
        <Ionicons name="file-tray-outline" size={32} color={PRIMARY} />
      </View>
      <T size={17} bold>
        {title}
      </T>
      {hint ? (
        <T muted style={{ textAlign: 'center' }}>
          {hint}
        </T>
      ) : null}
    </View>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <T size={18} bold>
        {title}
      </T>
      {children}
    </View>
  );
}

export function ErrorText({ children }: { children?: string }) {
  if (!children) return null;
  return (
    <T color={RED} bold>
      {children}
    </T>
  );
}

const styles = StyleSheet.create({
  screen: { paddingHorizontal: 16, alignItems: 'center' },
  inner: { width: '100%', maxWidth: MaxContentWidth, gap: 16 },
  footer: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 12, paddingHorizontal: 16, alignItems: 'center' },
  footerInner: { width: '100%', maxWidth: MaxContentWidth, flexDirection: 'row', gap: 12 },
  card: {
    borderRadius: 20,
    padding: 16,
    gap: 6,
    borderWidth: 1,
    shadowColor: '#1B2A5E',
    shadowOpacity: 0.07,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  button: {
    minHeight: 54,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  input: { borderRadius: 16, borderWidth: 1.5, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
  },
  menu: { borderRadius: 12, borderWidth: 1, overflow: 'hidden' },
  dropChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 22,
    borderWidth: 1,
  },
  chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 22, borderWidth: 1 },
  skill: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16 },
  badge: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 12, alignSelf: 'flex-start' },
});
