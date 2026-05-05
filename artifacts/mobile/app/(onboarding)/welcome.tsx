import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
  Alert,
  ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  FadeInDown,
  FadeInUp,
} from "react-native-reanimated";
import { useColors } from "@/hooks/useColors";
import { useAuthStore } from "@/store/authStore";
import { signInWithGoogle } from "@/services/auth";
import { Feather } from "@expo/vector-icons";

  const handleSignIn = async () => {
    setIsSigningIn(true);
    try {
      const user = await signInWithGoogle();
      if (user) {
        setUser(user);
        router.push("/(onboarding)/career-field");
      } else {
        Alert.alert("Sign In Failed", "Please try again.");
      }
    } catch (error) {
      Alert.alert("Error", "Sign in failed. Please try again.");
    } finally {
      setIsSigningIn(false);
    }
  };
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { signIn } = useApp();
  const [isSigningIn, setIsSigningIn] = React.useState(false);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={["#4F46E5", "#7C3AED", "#0D9488"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradientBg}
      />
      <View style={styles.overlay} />

      <View style={[styles.content, { paddingTop: insets.top + 60, paddingBottom: insets.bottom + 40 }]}>
        <Animated.View entering={FadeInDown.delay(200).duration(700)} style={styles.logoArea}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoEmoji}>✈</Text>
          </View>
          <Text style={styles.appName}>JobPilot</Text>
          <Text style={styles.tagline}>AI Career Assistant</Text>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(400).duration(700)} style={styles.features}>
          {[
            { icon: "🎯", title: "AI Match Scoring", desc: "See how well you fit any job instantly" },
            { icon: "✍️", title: "Auto Cover Letters", desc: "AI-written, personalized for every role" },
            { icon: "🧠", title: "Interview Prep", desc: "Practice with AI-generated questions" },
          ].map((f) => (
            <View key={f.title} style={styles.featureRow}>
              <View style={styles.featureIcon}>
                <Text style={{ fontSize: 20 }}>{f.icon}</Text>
              </View>
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>{f.title}</Text>
                <Text style={styles.featureDesc}>{f.desc}</Text>
              </View>
            </View>
          ))}
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(600).duration(700)} style={styles.actions}>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={handleSignIn}
            activeOpacity={0.85}
            disabled={isSigningIn}
          >
            <LinearGradient
              colors={["#4F46E5", "#7C3AED"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.btnGradient}
            >
              {isSigningIn ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Feather name="user" size={20} color="white" style={{ marginRight: 8 }} />
                  <Text style={styles.primaryBtnText}>Sign In with Google</Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>
          <Text style={styles.disclaimer}>
            Sign in to access AI-powered features
          </Text>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradientBg: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: height * 0.55,
    opacity: 0.9,
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(15, 15, 26, 0.55)",
  },
  content: {
    flex: 1,
    paddingHorizontal: 28,
    justifyContent: "space-between",
  },
  logoArea: {
    alignItems: "center",
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  logoEmoji: {
    fontSize: 36,
  },
  appName: {
    fontSize: 36,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.75)",
    marginTop: 6,
  },
  features: {
    gap: 16,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: "#FFFFFF",
    marginBottom: 2,
  },
  featureDesc: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.6)",
  },
  actions: {
    gap: 12,
  },
  primaryBtn: {
    borderRadius: 14,
    overflow: "hidden",
  },
  btnGradient: {
    paddingVertical: 16,
    alignItems: "center",
  },
  primaryBtnText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: "#FFFFFF",
  },
  disclaimer: {
    textAlign: "center",
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.5)",
  },
});
