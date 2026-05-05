import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  Share,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown, BounceIn } from "react-native-reanimated";
import LottieView from "lottie-react-native";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";

export default function ApplicationSuccessScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { company, matchScore, jobTitle } = useLocalSearchParams<{
    company?: string;
    matchScore?: string;
    jobTitle?: string;
  }>();

  const webTopPad = Platform.OS === "web" ? 67 : 0;
  const webBottomPad = Platform.OS === "web" ? 34 : 0;

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  const handleShare = async () => {
    try {
      await Share.share({
        message: `🎉 I just applied to ${company || "a job"} with AI-powered optimization! My match score: ${matchScore || "98"}%`,
        title: "Application Sent!",
      });
    } catch (error) {
      console.error(error);
    }
  };

  const score = parseInt(matchScore || "98");

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: insets.top + webTopPad + 20,
            paddingBottom: insets.bottom + webBottomPad + 40,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Close Button */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.push("/(tabs)/tracker")}
            style={[styles.closeBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <Feather name="x" size={20} color={colors.foreground} />
          </TouchableOpacity>
        </View>

        {/* Content */}
        <Animated.View entering={FadeInDown.duration(500)} style={styles.content}>
          {/* Success Icon */}
          <Animated.View entering={BounceIn.duration(600)} style={styles.iconContainer}>
            <View style={[styles.iconCircle, { backgroundColor: colors.secondary + "15" }]}>
              <Feather name="check-circle" size={80} color={colors.secondary} />
            </View>
          </Animated.View>

          {/* Heading */}
          <Text style={[styles.heading, { color: colors.foreground }]}>Application Sent!</Text>

          {/* Description */}
          <Text style={[styles.description, { color: colors.mutedForeground }]}>
            Your AI-powered application was successfully submitted to {company || "the company"}. We've optimized your profile for their specific requirements.
          </Text>

          {/* Stats Cards */}
          <View style={styles.statsContainer}>
            {/* Match Score Card */}
            <LinearGradient
              colors={[colors.secondary + "20", colors.secondary + "10"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.statCard, { borderColor: colors.secondary }]}
            >
              <View style={styles.statContent}>
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>MATCH SCORE</Text>
                <View style={styles.scoreRow}>
                  <Text style={[styles.statValue, { color: colors.secondary }]}>{score}%</Text>
                  <Text style={[styles.statEmoji]}>✨</Text>
                </View>
              </View>
            </LinearGradient>

            {/* Status Card */}
            <LinearGradient
              colors={[colors.warning + "20", colors.warning + "10"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.statCard, { borderColor: colors.warning }]}
            >
              <View style={styles.statContent}>
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>STATUS</Text>
                <Text style={[styles.statValue, { color: colors.warning }]}>Pending</Text>
              </View>
            </LinearGradient>
          </View>

          {/* Track Application Button */}
          <LinearGradient
            colors={[colors.primary, colors.secondary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.primaryBtn}
          >
            <TouchableOpacity
              style={styles.primaryBtnContent}
              onPress={() => router.push("/(tabs)/tracker")}
            >
              <Feather name="arrow-right" size={18} color="#FFFFFF" />
              <Text style={styles.primaryBtnText}>Track Application</Text>
            </TouchableOpacity>
          </LinearGradient>

          {/* Back to Dashboard Button */}
          <TouchableOpacity
            style={[styles.secondaryBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => router.push("/(tabs)")}
          >
            <Feather name="home" size={18} color={colors.primary} />
            <Text style={[styles.secondaryBtnText, { color: colors.foreground }]}>Back to Dashboard</Text>
          </TouchableOpacity>

          {/* Share Button */}
          <TouchableOpacity
            style={[styles.shareBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={handleShare}
          >
            <Feather name="share-2" size={18} color={colors.primary} />
            <Text style={[styles.shareBtnText, { color: colors.foreground }]}>Share Success</Text>
          </TouchableOpacity>

          {/* Disclaimer */}
          <View style={styles.disclaimerContainer}>
            <Feather name="mail" size={16} color={colors.mutedForeground} />
            <Text style={[styles.disclaimerText, { color: colors.mutedForeground }]}>
              You will receive an email notification when {company || "the company"} reviews your profile.
            </Text>
          </View>

          {/* Additional Info */}
          <View style={styles.infoSection}>
            <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.infoBadge, { backgroundColor: colors.success + "15" }]}>
                <Feather name="check" size={16} color={colors.success} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.infoTitle, { color: colors.foreground }]}>Profile Optimized</Text>
                <Text style={[styles.infoText, { color: colors.mutedForeground }]}>
                  Your resume and cover letter were tailored for this position
                </Text>
              </View>
            </View>

            <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.infoBadge, { backgroundColor: colors.primary + "15" }]}>
                <Feather name="eye" size={16} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.infoTitle, { color: colors.foreground }]}>Being Reviewed</Text>
                <Text style={[styles.infoText, { color: colors.mutedForeground }]}>
                  The hiring team is reviewing your application
                </Text>
              </View>
            </View>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  header: {
    flexDirection: "row",
    justifyContent: "flex-start",
    marginBottom: 20,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  content: {
    alignItems: "center",
    gap: 20,
  },
  iconContainer: {
    marginVertical: 20,
  },
  iconCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    alignItems: "center",
    justifyContent: "center",
  },
  heading: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
    letterSpacing: -0.5,
  },
  description: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 22,
  },
  statsContainer: {
    width: "100%",
    gap: 12,
  },
  statCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  statContent: {
    flex: 1,
  },
  statLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  scoreRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statValue: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
  },
  statEmoji: {
    fontSize: 20,
  },
  primaryBtn: {
    width: "100%",
    borderRadius: 12,
    overflow: "hidden",
    marginTop: 8,
  },
  primaryBtnContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
  },
  primaryBtnText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: "#FFFFFF",
  },
  secondaryBtn: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 14,
  },
  secondaryBtnText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  shareBtn: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 14,
  },
  shareBtnText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  disclaimerContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: "rgba(0,0,0,0.02)",
    borderRadius: 10,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  infoSection: {
    width: "100%",
    gap: 12,
    marginTop: 12,
  },
  infoCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
  infoBadge: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  infoTitle: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 2,
  },
  infoText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
});
