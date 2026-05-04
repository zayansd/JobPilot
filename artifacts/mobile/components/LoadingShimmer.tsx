import React, { useEffect, useRef } from "react";
import { View, Animated, StyleSheet } from "react-native";
import { useColors } from "@/hooks/useColors";

interface ShimmerProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: object;
}

export function Shimmer({ width = "100%", height = 16, borderRadius = 8, style }: ShimmerProps) {
  const colors = useColors();
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: 900, useNativeDriver: true }),
      ])
    ).start();
  }, [anim]);

  const opacity = anim.interpolate({ inputRange: [0, 1], outputRange: [0.3, 0.7] });

  return (
    <Animated.View
      style={[
        { width: width as number, height, borderRadius, backgroundColor: colors.muted, opacity },
        style,
      ]}
    />
  );
}

export function JobCardSkeleton() {
  const colors = useColors();
  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.header}>
        <Shimmer width={44} height={44} borderRadius={12} />
        <View style={styles.titleArea}>
          <Shimmer width="70%" height={14} />
          <View style={{ height: 6 }} />
          <Shimmer width="45%" height={12} />
        </View>
      </View>
      <Shimmer width="55%" height={12} style={{ marginBottom: 10 }} />
      <View style={{ flexDirection: "row", gap: 6, marginBottom: 10 }}>
        <Shimmer width={60} height={24} borderRadius={6} />
        <Shimmer width={70} height={24} borderRadius={6} />
        <Shimmer width={55} height={24} borderRadius={6} />
      </View>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Shimmer width={70} height={24} borderRadius={6} />
        <Shimmer width={60} height={14} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
  },
  titleArea: {
    flex: 1,
  },
});
