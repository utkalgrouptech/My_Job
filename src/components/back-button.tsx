import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { Pressable, type ViewStyle } from 'react-native';

/**
 * A back arrow that always works: it goes back when there is history, and otherwise
 * (opened from a notification, after a reload, …) goes to `fallback` — usually Home.
 * `home` forces going to `fallback`, for tab screens where "back" means Home.
 */
export function BackButton({
  fallback,
  home,
  color = '#0B1437',
  style,
}: {
  fallback: Href;
  home?: boolean;
  color?: string;
  style?: ViewStyle;
}) {
  const onPress = () => {
    if (!home && router.canGoBack()) router.back();
    else router.navigate(fallback);
  };
  return (
    <Pressable
      onPress={onPress}
      hitSlop={12}
      accessibilityRole="button"
      accessibilityLabel="Go back"
      style={({ pressed }) => [{ paddingHorizontal: 12, paddingVertical: 4, opacity: pressed ? 0.6 : 1 }, style]}>
      <Ionicons name="arrow-back" size={24} color={color} />
    </Pressable>
  );
}

/** For `headerLeft` in stack / tab navigators. */
export const headerBack = (fallback: Href, home?: boolean) =>
  function HeaderBack() {
    return <BackButton fallback={fallback} home={home} />;
  };
