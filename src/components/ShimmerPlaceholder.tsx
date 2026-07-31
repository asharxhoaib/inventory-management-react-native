import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

interface Props {
  width: number | string;
  height: number;
  borderRadius?: number;
}

export const ShimmerPlaceholder: React.FC<Props> = ({ width, height, borderRadius = 8 }) => {
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.value = withRepeat(withTiming(1, { duration: 800 }), -1, true);
  }, [opacity]);

  const animStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={[styles.shimmer, animStyle, { width: width as any, height, borderRadius }]}
    />
  );
};

export const ProductShimmer: React.FC = () => (
  <View style={styles.card}>
    <ShimmerPlaceholder width={60} height={60} borderRadius={8} />
    <View style={styles.content}>
      <ShimmerPlaceholder width="70%" height={16} />
      <ShimmerPlaceholder width="40%" height={12} />
      <ShimmerPlaceholder width="30%" height={14} />
    </View>
  </View>
);

const styles = StyleSheet.create({
  shimmer: { backgroundColor: '#E0E0E0' },
  card: { flexDirection: 'row', padding: 16, gap: 12 },
  content: { flex: 1, gap: 8, justifyContent: 'center' },
});
