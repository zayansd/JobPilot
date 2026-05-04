import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useGetJobs, useGetApplications, useGetProfile } from "@workspace/api-client-react";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import { JobCard } from "@/components/JobCard";
import { StatusBadge } from "@/components/StatusBadge";
import { JobCardSkeleton } from "@/components/LoadingShimmer";

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { profile } = useApp();

  const { data: jobsData, isLoading: jobsLoading, refetch: refetchJobs } = useGetJobs({ limit: 5, page: 1 });
  const { data: appsData, isLoading: appsLoading, refetch: refetchApps } = useGetApplications();
  const { data: profileData } = useGetProfile();

  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchJobs(), refetchApps()]);
    setRefreshing(false);
  };

  const apps = appsData ?? [];
  const statusCounts = {
    applied: apps.filter((a) => a.status === "applied").length,
    interview: apps.filter((a) => a.status === "interview").length,
    offer: apps.filter((a) => a.status === "offer").length,
    rejected: apps.filter((a) => a.status === "rejected").length,
  };

  const topJobs = jobsData?.jobs?.slice(0, 3) ?? [];
  const name = profileData?.name ?? profile?.name ?? "there";
  const firstName = name.split(" ")[0];
  const webTopPad = Platform.OS === "web" ? 67 : 0;
  const webBottomPad = Platform.OS === "web" ? 34 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: insets.top + webTopPad + 16,
            paddingBottom: insets.bottom + webBottomPad + 90,
          },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        {/* Header */}
        <Animated.View entering={FadeInDown.duration(500)} style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: colors.mutedForeground }]}>Good morning,</Text>
            <Text style={[styles.name, { color: colors.foreground }]}>{firstName} 👋</Text>
          </View>
          <TouchableOpacity onPress={() => router.push("/settings")} style={[styles.settingsBtn, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="settings" size={20} color={colors.mutedForeground} />
          </TouchableOpacity>
        </Animated.View>

        {/* AI Features Banner */}
        <Animated.View entering={FadeInDown.delay(100).duration(500)} style={{ marginTop: 20 }}>
          <LinearGradient
            colors={[colors.primary, colors.tertiary ?? "#7C3AED"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.aiBanner}
          >
            <View style={styles.aiBannerContent}>
              <Text style={styles.aiBannerTitle}>AI Tools Ready</Text>
              <Text style={styles.aiBannerSub}>Auto Apply • Resume Analyzer • Interview Prep</Text>
            </View>
            <TouchableOpacity
              style={styles.aiBannerBtn}
              onPress={() => router.push("/ai/resume-analyzer")}
            >
              <Text style={styles.aiBannerBtnText}>Explore</Text>
            </TouchableOpacity>
          </LinearGradient>
        </Animated.View>

        {/* Quick AI Actions */}
        <Animated.View entering={FadeInDown.delay(150).duration(500)} style={{ marginTop: 20 }}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>AI Features</Text>
          <View style={styles.aiGrid}>
            {[
              { icon: "zap", label: "Auto Apply", color: colors.primary, route: "/ai/auto-apply" },
              { icon: "file-text", label: "Resume AI", color: colors.secondary, route: "/ai/resume-analyzer" },
              { icon: "mic", label: "Interview", color: colors.tertiary ?? "#7C3AED", route: "/ai/interview-prep" },
            ].map((item) => (
              <TouchableOpacity
                key={item.label}
                style={[styles.aiCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => router.push(item.route as any)}
                activeOpacity={0.75}
              >
                <View style={[styles.aiIcon, { backgroundColor: item.color + "18" }]}>
                  <Feather name={item.icon as any} size={20} color={item.color} />
                </View>
                <Text style={[styles.aiLabel, { color: colors.foreground }]}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>

        {/* Application Stats */}
        {apps.length > 0 && (
          <Animated.View entering={FadeInDown.delay(200).duration(500)} style={{ marginTop: 24 }}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Your Applications</Text>
            <View style={styles.statsRow}>
              {[
                { label: "Applied", count: statusCounts.applied, color: colors.primary },
                { label: "Interview", count: statusCounts.interview, color: colors.warning },
                { label: "Offers", count: statusCounts.offer, color: colors.success },
              ].map((s) => (
                <TouchableOpacity
                  key={s.label}
                  style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={() => router.push("/(tabs)/tracker")}
                >
                  <Text style={[styles.statCount, { color: s.color }]}>{s.count}</Text>
                  <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>
        )}

        {/* Recent Jobs */}
        <Animated.View entering={FadeInDown.delay(250).duration(500)} style={{ marginTop: 24 }}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Recent Jobs</Text>
            <TouchableOpacity onPress={() => router.push("/(tabs)/jobs")}>
              <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
            </TouchableOpacity>
          </View>

          {jobsLoading ? (
            <>
              <JobCardSkeleton />
              <JobCardSkeleton />
            </>
          ) : (
            topJobs.map((job) => (
              <JobCard
                key={job.id}
                job={{ ...job, matchScore: job.matchScore ?? null }}
                onPress={() => router.push(`/job/${job.id}`)}
                onSave={() => {}}
                compact
              />
            ))
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  greeting: { fontSize: 13, fontFamily: "Inter_400Regular" },
  name: { fontSize: 22, fontFamily: "Inter_700Bold", letterSpacing: -0.3 },
  settingsBtn: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  aiBanner: { borderRadius: 16, padding: 18, flexDirection: "row", alignItems: "center" },
  aiBannerContent: { flex: 1 },
  aiBannerTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#FFFFFF" },
  aiBannerSub: { fontSize: 12, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.75)", marginTop: 3 },
  aiBannerBtn: { backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 7 },
  aiBannerBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#FFFFFF" },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_700Bold", letterSpacing: -0.3, marginBottom: 12 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  seeAll: { fontSize: 13, fontFamily: "Inter_500Medium" },
  aiGrid: { flexDirection: "row", gap: 10 },
  aiCard: { flex: 1, borderRadius: 14, borderWidth: 1, padding: 14, alignItems: "center", gap: 8 },
  aiIcon: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  aiLabel: { fontSize: 12, fontFamily: "Inter_500Medium" },
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: { flex: 1, borderRadius: 12, borderWidth: 1, padding: 14, alignItems: "center" },
  statCount: { fontSize: 24, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 3 },
});
