import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
  ActivityIndicator,
  Linking,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import {
  useGetJob,
  useToggleSaveJob,
  useGetMatchScore,
  useCreateApplication,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useColors } from "@/hooks/useColors";
import { useAuthStore } from "@/store/authStore";
import { SkillChip } from "@/components/SkillChip";

export default function JobDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const queryClient = useQueryClient();
  const { profile } = useAuthStore();

  const { data: job, isLoading } = useGetJob(id!);
  const { mutate: toggleSave } = useToggleSaveJob();
  const { mutate: getMatchScore, data: matchData, isPending: loadingMatch } = useGetMatchScore();
  const { mutate: createApp, isPending: applying } = useCreateApplication();

  const [tracked, setTracked] = useState(false);

  const handleSave = () => {
    if (!job) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleSave(
      { id: job.id, data: { saved: !job.saved } },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: ["getJob", id] }) }
    );
  };

  const handleGetMatchScore = () => {
    if (!job || !profile) return;
    getMatchScore({
      data: {
        jobId: job.id,
        jobTitle: job.title,
        jobDescription: job.description,
        requiredSkills: job.skills,
        userSkills: profile.skills ?? [],
        userExperience: profile.experience ?? null,
      },
    });
  };

  // Opens the real job listing in the browser
  const handleApplyOnWebsite = async () => {
    if (!job?.applyUrl) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const supported = await Linking.canOpenURL(job.applyUrl);
      if (supported) {
        await Linking.openURL(job.applyUrl);
        // Auto-track after opening
        createApp(
          {
            data: {
              jobId: job.id,
              jobTitle: job.title,
              company: job.company,
              location: job.location,
              salary: job.salary ?? null,
              notes: `Applied via ${job.applyUrl}`,
            },
          },
          {
            onSuccess: () => {
              setTracked(true);
              queryClient.invalidateQueries({ queryKey: ["getApplications"] });
            },
          }
        );
      } else {
        Alert.alert("Cannot open URL", "Unable to open the application link.");
      }
    } catch {
      Alert.alert("Error", "Could not open the job application page.");
    }
  };

  // Easy apply: track directly in-app, no external browser
  const handleEasyApply = () => {
    if (!job) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      `Apply to ${job.company}`,
      "Track this application in your JobPilot tracker?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Track Application",
          onPress: () => {
            createApp(
              {
                data: {
                  jobId: job.id,
                  jobTitle: job.title,
                  company: job.company,
                  location: job.location,
                  salary: job.salary ?? null,
                },
              },
              {
                onSuccess: () => {
                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                  setTracked(true);
                  queryClient.invalidateQueries({ queryKey: ["getApplications"] });
                },
              }
            );
          },
        },
      ]
    );
  };

  const handleAutoApply = () => {
    if (!job) return;
    router.push({
      pathname: "/ai/auto-apply",
      params: { jobId: job.id, jobTitle: job.title, company: job.company, description: job.description },
    });
  };

  const webTopPad = Platform.OS === "web" ? 67 : 0;

  if (isLoading || !job) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.navBar, { paddingTop: insets.top + webTopPad + 8 }]}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <Feather name="arrow-left" size={20} color={colors.foreground} />
          </TouchableOpacity>
        </View>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator color={colors.primary} />
        </View>
      </View>
    );
  }

  const score = matchData?.score ?? job.matchScore;
  const scoreColor =
    score != null
      ? score >= 70
        ? colors.success
        : score >= 40
        ? colors.warning
        : colors.destructive
      : colors.primary;

  const hasExternalUrl = !!job.applyUrl;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Nav */}
      <View
        style={[
          styles.navBar,
          {
            paddingTop: insets.top + webTopPad + 8,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.navTitle, { color: colors.foreground }]} numberOfLines={1}>
          Job Details
        </Text>
        <TouchableOpacity
          onPress={handleSave}
          style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <Feather
            name="bookmark"
            size={20}
            color={job.saved ? colors.primary : colors.mutedForeground}
            style={{ opacity: job.saved ? 1 : 0.5 }}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 120 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Job Header */}
        <Animated.View
          entering={FadeInDown.duration(400)}
          style={[styles.jobHeader, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <View style={[styles.companyLogo, { backgroundColor: colors.accent }]}>
            <Text style={[styles.logoText, { color: colors.primary }]}>
              {job.company.substring(0, 2).toUpperCase()}
            </Text>
          </View>
          <Text style={[styles.jobTitle, { color: colors.foreground }]}>{job.title}</Text>
          <Text style={[styles.jobCompany, { color: colors.mutedForeground }]}>{job.company}</Text>

          <View style={styles.jobMeta}>
            <View style={styles.metaChip}>
              <Feather name="map-pin" size={13} color={colors.mutedForeground} />
              <Text style={[styles.metaChipText, { color: colors.mutedForeground }]}>
                {job.location}
              </Text>
            </View>
            {job.salary ? (
              <View style={styles.metaChip}>
                <Feather name="dollar-sign" size={13} color={colors.mutedForeground} />
                <Text style={[styles.metaChipText, { color: colors.mutedForeground }]}>
                  {job.salary}
                </Text>
              </View>
            ) : null}
            <View
              style={[
                styles.typeBadge,
                { backgroundColor: (job.remote ? colors.secondary : colors.primary) + "18" },
              ]}
            >
              <Text
                style={[
                  styles.typeText,
                  { color: job.remote ? colors.secondary : colors.primary },
                ]}
              >
                {job.remote ? "Remote" : job.type}
              </Text>
            </View>
          </View>

          {/* Source badge */}
          {hasExternalUrl && (
            <View style={[styles.sourceBadge, { backgroundColor: colors.secondary + "15" }]}>
              <Feather name="globe" size={12} color={colors.secondary} />
              <Text style={[styles.sourceText, { color: colors.secondary }]}>Live Job Listing</Text>
            </View>
          )}
        </Animated.View>

        {/* AI Match Score */}
        <Animated.View entering={FadeInDown.delay(100).duration(400)}>
          {score != null ? (
            <View
              style={[styles.matchCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={styles.matchHeader}>
                <Text style={[styles.matchLabel, { color: colors.foreground }]}>AI Match Score</Text>
                <View style={[styles.scoreBadge, { backgroundColor: scoreColor + "20" }]}>
                  <Text style={[styles.scoreNum, { color: scoreColor }]}>{score}%</Text>
                </View>
              </View>
              {matchData?.explanation && (
                <Text style={[styles.matchExplanation, { color: colors.mutedForeground }]}>
                  {matchData.explanation}
                </Text>
              )}
              {matchData?.strengths && (
                <View style={styles.matchLists}>
                  <View style={styles.matchList}>
                    <Text style={[styles.matchListTitle, { color: colors.success }]}>Strengths</Text>
                    {matchData.strengths.map((s) => (
                      <Text key={s} style={[styles.matchItem, { color: colors.foreground }]}>
                        • {s}
                      </Text>
                    ))}
                  </View>
                  {matchData.gaps.length > 0 && (
                    <View style={styles.matchList}>
                      <Text style={[styles.matchListTitle, { color: colors.warning }]}>Gaps</Text>
                      {matchData.gaps.map((g) => (
                        <Text key={g} style={[styles.matchItem, { color: colors.foreground }]}>
                          • {g}
                        </Text>
                      ))}
                    </View>
                  )}
                </View>
              )}
            </View>
          ) : (
            <TouchableOpacity
              style={[
                styles.matchCta,
                { backgroundColor: colors.accent, borderColor: colors.border },
              ]}
              onPress={handleGetMatchScore}
              disabled={loadingMatch}
            >
              {loadingMatch ? (
                <ActivityIndicator color={colors.primary} size="small" />
              ) : (
                <Feather name="zap" size={16} color={colors.primary} />
              )}
              <Text style={[styles.matchCtaText, { color: colors.primary }]}>
                {loadingMatch ? "Analyzing match..." : "Get AI Match Score"}
              </Text>
            </TouchableOpacity>
          )}
        </Animated.View>

        {/* Description */}
        <Animated.View
          entering={FadeInDown.delay(150).duration(400)}
          style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>About the Role</Text>
          <Text style={[styles.description, { color: colors.mutedForeground }]}>
            {job.description}
          </Text>
        </Animated.View>

        {/* Requirements */}
        {job.requirements.length > 0 && (
          <Animated.View
            entering={FadeInDown.delay(200).duration(400)}
            style={[
              styles.section,
              { backgroundColor: colors.card, borderColor: colors.border, marginTop: 12 },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Requirements</Text>
            {job.requirements.map((req, i) => (
              <View key={i} style={styles.reqRow}>
                <View style={[styles.reqDot, { backgroundColor: colors.primary }]} />
                <Text style={[styles.reqText, { color: colors.foreground }]}>{req}</Text>
              </View>
            ))}
          </Animated.View>
        )}

        {/* Skills */}
        <Animated.View
          entering={FadeInDown.delay(250).duration(400)}
          style={[
            styles.section,
            { backgroundColor: colors.card, borderColor: colors.border, marginTop: 12 },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Skills</Text>
          <View style={styles.skillsWrap}>
            {job.skills.map((skill) => (
              <SkillChip key={skill} skill={skill} />
            ))}
          </View>
        </Animated.View>
      </ScrollView>

      {/* Action Buttons */}
      <View
        style={[
          styles.footer,
          {
            paddingBottom: insets.bottom + 16,
            backgroundColor: colors.background,
            borderTopColor: colors.border,
          },
        ]}
      >
        {tracked ? (
          <View
            style={[
              styles.appliedBanner,
              {
                backgroundColor: colors.success + "20",
                borderColor: colors.success + "40",
              },
            ]}
          >
            <Feather name="check-circle" size={18} color={colors.success} />
            <Text style={[styles.appliedText, { color: colors.success }]}>
              Application tracked!
            </Text>
          </View>
        ) : (
          <>
            {/* AI Auto Apply button */}
            <TouchableOpacity
              style={[styles.autoApplyBtn, { borderColor: colors.primary + "60" }]}
              onPress={handleAutoApply}
            >
              <Feather name="zap" size={15} color={colors.primary} />
              <Text style={[styles.autoApplyText, { color: colors.primary }]}>
                AI Generate Cover Letter
              </Text>
            </TouchableOpacity>

            {/* Primary apply buttons */}
            <View style={styles.footerBtns}>
              {hasExternalUrl ? (
                <>
                  {/* Easy Apply (track only) */}
                  <TouchableOpacity
                    style={[styles.easyApplyBtn, { borderColor: colors.border, backgroundColor: colors.card }]}
                    onPress={handleEasyApply}
                    disabled={applying}
                  >
                    <Feather name="bookmark" size={15} color={colors.foreground} />
                    <Text style={[styles.easyApplyText, { color: colors.foreground }]}>
                      Easy Apply
                    </Text>
                  </TouchableOpacity>

                  {/* Apply on Website */}
                  <TouchableOpacity
                    style={[styles.applyWebBtn, { flex: 1 }]}
                    onPress={handleApplyOnWebsite}
                    disabled={applying}
                  >
                    <LinearGradient
                      colors={[colors.primary, colors.tertiary ?? "#7C3AED"]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.btnGradient}
                    >
                      {applying ? (
                        <ActivityIndicator color="#FFFFFF" size="small" />
                      ) : (
                        <>
                          <Feather name="external-link" size={15} color="#FFFFFF" />
                          <Text style={styles.primaryBtnText}>Apply on Website</Text>
                        </>
                      )}
                    </LinearGradient>
                  </TouchableOpacity>
                </>
              ) : (
                /* Easy apply only — no external URL */
                <TouchableOpacity
                  style={[styles.applyWebBtn, { flex: 1 }]}
                  onPress={handleEasyApply}
                  disabled={applying}
                >
                  <LinearGradient
                    colors={[colors.primary, colors.tertiary ?? "#7C3AED"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.btnGradient}
                  >
                    {applying ? (
                      <ActivityIndicator color="#FFFFFF" size="small" />
                    ) : (
                      <>
                        <Feather name="check-circle" size={15} color="#FFFFFF" />
                        <Text style={styles.primaryBtnText}>Easy Apply</Text>
                      </>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              )}
            </View>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  navBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  navTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    flex: 1,
    textAlign: "center",
    marginHorizontal: 8,
  },
  scroll: { paddingHorizontal: 20, paddingTop: 16 },
  jobHeader: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    alignItems: "center",
    marginBottom: 12,
  },
  companyLogo: {
    width: 64,
    height: 64,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  logoText: { fontSize: 22, fontFamily: "Inter_700Bold" },
  jobTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
    letterSpacing: -0.3,
  },
  jobCompany: { fontSize: 14, fontFamily: "Inter_400Regular", marginTop: 4 },
  jobMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "center",
    marginTop: 12,
  },
  metaChip: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaChipText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  typeBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  typeText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  sourceBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 10,
  },
  sourceText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  matchCard: { borderRadius: 14, borderWidth: 1, padding: 16, marginBottom: 12 },
  matchHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  matchLabel: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  scoreBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 10 },
  scoreNum: { fontSize: 16, fontFamily: "Inter_700Bold" },
  matchExplanation: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
    marginBottom: 12,
  },
  matchLists: { gap: 12 },
  matchList: { gap: 4 },
  matchListTitle: { fontSize: 12, fontFamily: "Inter_600SemiBold", marginBottom: 4 },
  matchItem: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
  matchCta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  matchCtaText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  section: { borderRadius: 14, borderWidth: 1, padding: 16 },
  sectionTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginBottom: 10 },
  description: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
  reqRow: { flexDirection: "row", gap: 10, alignItems: "flex-start", marginBottom: 8 },
  reqDot: { width: 6, height: 6, borderRadius: 3, marginTop: 7 },
  reqText: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
  skillsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  footer: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, gap: 10 },
  autoApplyBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 10,
  },
  autoApplyText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  footerBtns: { flexDirection: "row", gap: 10 },
  easyApplyBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  easyApplyText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  applyWebBtn: { borderRadius: 12, overflow: "hidden" },
  btnGradient: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 7,
  },
  primaryBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#FFFFFF" },
  appliedBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
  appliedText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
