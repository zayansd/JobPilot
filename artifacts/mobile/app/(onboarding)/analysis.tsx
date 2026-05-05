import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  FadeIn,
  FadeInDown,
} from "react-native-reanimated";
import { useColors } from "@/hooks/useColors";
import { useAuthStore } from "@/store/authStore";

const STEPS = [
  "Analyzing your career field...",
  "Identifying top job matches...",
  "Configuring AI features...",
  "Personalizing your dashboard...",
];

export default function AnalysisScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { setIsOnboarded } = useAuthStore();
  const [stepIndex, setStepIndex] = useState(0);
  const progress = useSharedValue(0);
  const rotation = useSharedValue(0);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  const spinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  useEffect(() => {
    rotation.value = withRepeat(withTiming(360, { duration: 1200 }), -1, false);

    const timings = [600, 1300, 2000, 2700];
    timings.forEach((t, i) => {
      setTimeout(() => {
        setStepIndex(i);
        progress.value = withTiming((i + 1) / STEPS.length, { duration: 500 });
      }, t);
    });

    setTimeout(async () => {
      await setIsOnboarded(true);
      router.replace("/(tabs)");
    }, 3500);
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.content, { paddingTop: insets.top + 60, paddingBottom: insets.bottom + 60 }]}>
        <Animated.View entering={FadeIn.duration(600)} style={styles.center}>
          <Animated.View style={[styles.spinnerRing, { borderColor: colors.primary + "30" }]}>
            <Animated.View style={[styles.spinnerArc, { borderTopColor: colors.primary, borderRightColor: colors.primary }, spinStyle]} />
            <View style={[styles.spinnerInner, { backgroundColor: colors.accent }]}>
              <Text style={{ fontSize: 28 }}>✈</Text>
            </View>
          </Animated.View>

          <Animated.Text entering={FadeInDown.delay(200)} style={[styles.title, { color: colors.foreground }]}>
            Setting up your profile
          </Animated.Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Powered by AI
          </Text>
        </Animated.View>

        <View style={styles.stepsArea}>
          {STEPS.map((step, idx) => {
            const isDone = idx < stepIndex;
            const isActive = idx === stepIndex;
            return (
              <View key={step} style={[styles.step, { opacity: idx <= stepIndex ? 1 : 0.3 }]}>
                <View style={[
                  styles.stepDot,
                  {
                    backgroundColor: isDone ? colors.success : isActive ? colors.primary : colors.muted,
                  }
                ]}>
                  {isDone && <Text style={{ color: "#fff", fontSize: 10 }}>✓</Text>}
                </View>
                <Text style={[styles.stepText, { color: isActive ? colors.foreground : colors.mutedForeground, fontFamily: isActive ? "Inter_600SemiBold" : "Inter_400Regular" }]}>
                  {step}
                </Text>
              </View>
            );
          })}
        </View>

        <View style={styles.progressArea}>
          <View style={[styles.progressTrack, { backgroundColor: colors.muted }]}>
            <Animated.View style={[styles.progressBar, { backgroundColor: colors.primary }, progressStyle]} />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, paddingHorizontal: 32, justifyContent: "space-between" },
  center: { alignItems: "center" },
  spinnerRing: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
  },
  spinnerArc: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: "transparent",
  },
  spinnerInner: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 24, fontFamily: "Inter_700Bold", textAlign: "center" },
  subtitle: { fontSize: 14, fontFamily: "Inter_400Regular", marginTop: 8 },
  stepsArea: { gap: 16 },
  step: { flexDirection: "row", alignItems: "center", gap: 12 },
  stepDot: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  stepText: { fontSize: 14 },
  progressArea: {},
  progressTrack: { height: 6, borderRadius: 3, overflow: "hidden" },
  progressBar: { height: 6, borderRadius: 3 },
});
