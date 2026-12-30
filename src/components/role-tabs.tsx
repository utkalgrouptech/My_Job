import { Ionicons } from '@expo/vector-icons';
import { Tabs, type Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { headerBack } from '@/components/back-button';
import { useTheme } from '@/hooks/use-theme';

type IconName = keyof typeof Ionicons.glyphMap;

export interface TabDef {
  name: string;
  label: string;
  /** Header title; omit for screens that draw their own top. */
  title?: string;
  icon: IconName;
}

/**
 * The bottom tabs of every role. The bar grows by the bottom safe-area inset, so it is never hidden
 * behind Android's navigation buttons or gesture bar.
 */
export function RoleTabs({ home, color, tabs }: { home: Href; color: string; tabs: TabDef[] }) {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: color,
        tabBarInactiveTintColor: '#64709A',
        tabBarHideOnKeyboard: true,
        tabBarAllowFontScaling: false,
        tabBarStyle: { height: 68 + insets.bottom, paddingTop: 6, paddingBottom: 8 + insets.bottom, borderTopColor: theme.border, backgroundColor: theme.card },
        tabBarLabelStyle: { fontWeight: '600', fontSize: 11, lineHeight: 14 },
        headerShadowVisible: false,
        headerTitleAlign: 'center',
        headerTitleStyle: { fontWeight: '700', fontSize: 18 },
      }}>
      {tabs.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{
            title: t.title ?? t.label,
            tabBarLabel: t.label,
            headerShown: !!t.title,
            headerLeft: t.title ? headerBack(home, true) : undefined,
            tabBarIcon: ({ color: tint, size, focused }) => (
              <Ionicons name={focused ? t.icon : (`${t.icon}-outline` as IconName)} size={size} color={tint as string} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
