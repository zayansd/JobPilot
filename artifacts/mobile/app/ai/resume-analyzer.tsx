import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  FadeInDown,
} from "react-native-reanimated";
import { useAnalyzeResume, useUpdateProfile } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useColors } from "@/hooks/useColors";

export default function ResumeAnalyzerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const queryClient = useQueryClient();

  const [resumeText, setResumeText] = useState("");
  const [step, setStep] = useState<"input" | "result">("input");

  const { mutate: analyzeResume, data: result, isPending } = useAnalyzeResume();
  const { mutate: updateProfile } = useUpdateProfile();

  const progress = useSharedValue(0);
  const progressStyle = useAnimatedStyle(() => ({ width: `${progress.value}%` as any }));

  const webTopPad = Platform.OS === "web" ? 67 : 0;

  const handleAnalyze = () => {
    if (!resumeText.trim()) {
      Alert.alert("Paste your resume", "Add your resume text to get AI analysis");
      return;
    }

    analyzeResume(
      { data: { resumeText } },
      {
        onSuccess: (data) => {
          progress.value = withTiming(data.score, { duration: 1500 });
          setStep("result");
          if (data.skills.length > 0) {
            updateProfile(
              { data: { name: "User", skills: data.skills } },
              { onSuccess: () => queryClient.invalidateQueries({ queryKey: ["getProfile"] }) }
            );
          }
        },
        onError: () => Alert.alert("Error", "Failed to analyze resume"),
      }
    );
  };

  const scoreColor = result
    ? result.score >= 70 ? colors.success : result.score >= 40 ? colors.warning : colors.destructive
    : colors.primary;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Nav */}
      <View style={[styles.navBar, { paddingTop: insets.top + webTopPad + 8, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.navTitle, { color: colors.foreground }]}>Resume Analyzer</Text>
        {step === "result" && (
          <TouchableOpacity onPress={() => setStep("input")}>
            <Text style={[styles.retryLink, { color: colors.primary }]}>New</Text>
          </TouchableOpacity>
        )}
        {step === "input" && <View style={{ width: 38 }} />}
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {step === "input" ? (
          <Animated.View entering={FadeInDown.duration(400)} style={{ gap: 16, paddingTop: 20 }}>
            <View style={styles.infoBox}>
              <LinearGradient colors={[colors.primary, colors.secondary]} style={styles.infoBanner}>
                <Feather name="file-text" size={24} color="#FFFFFF" />
                <View style={{ flex: 1 }}>
                  <Text style={styles.infoTitle}>AI Resume Analysis</Text>
                  <Text style={styles.infoSub}>Get a score, strengths, and improvement tips</Text>
                </View>
              </LinearGradient>
            </View>

            <View>
              <Text style={[styles.label, { color: colors.foreground }]}>Paste Your Resume</Text>
              <Text style={[styles.labelSub, { color: colors.mutedForeground }]}>
                Copy and paste your resume text below
              </Text>
              <TextInput
                style={[styles.textArea, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                value={resumeText}
                onChangeText={setResumeText}
                placeholder="Paste resume content here..."
                placeholderTextColor={colors.mutedForeground}
                multiline
                numberOfLines={10}
                textAlignVertical="top"
              />
              <Text style={[styles.charCount, { color: colors.mutedForeground }]}>{resumeText.length} characters</Text>
            </View>

            <TouchableOpacity
              style={[styles.analyzeBtn, { opacity: isPending || !resumeText.trim() ? 0.6 : 1 }]}
              onPress={handleAnalyze}
              disabled={isPending || !resumeText.trim()}
            >
              <LinearGradient
                colors={[colors.primary, colors.tertiary ?? "#7C3AED"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.analyzeBtnGrad}
              >
                {isPending ? (
                  <>
                    <ActivityIndicator color="#FFFFFF" size="small" />
                    <Text style={styles.analyzeBtnText}>Analyzing with AI...</Text>
                  </>
                ) : (
                  <>
                    <Feather name="zap" size={18} color="#FFFFFF" />
                    <Text style={styles.analyzeBtnText}>Analyze Resume</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        ) : result ? (
          <Animated.View entering={FadeInDown.duration(500)} style={{ gap: 14, paddingTop: 20 }}>
            {/* Score */}
            <View style={[styles.scoreCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.scoreTitle, { color: colors.foreground }]}>Resume Score</Text>
              <View style={styles.scoreRow}>
                <View style={[styles.scoreCircle, { borderColor: scoreColor }]}>
                  <Text style={[styles.scoreNum, { color: scoreColor }]}>{result.score}</Text>
                  <Text style={[styles.scoreDenominator, { color: colors.mutedForeground }]}>/100</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.scoreExperience, { color: colors.mutedForeground }]}>
                    ~{result.experienceYears} years experience detected
                  </Text>
                  <View style={[styles.progressTrack, { backgroundColor: colors.muted }]}>
                    <Animated.View style={[styles.progressBar, { backgroundColor: scoreColor }, progressStyle]} />
                  </View>
                </View>
              </View>
              <Text style={[styles.summary, { color: colors.mutedForeground }]}>{result.summary}</Text>
            </View>

            {/* Strengths */}
            <View style={[styles.listCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.listHeader}>
                <Feather name="check-circle" size={16} color={colors.success} />
                <Text style={[styles.listTitle, { color: colors.foreground }]}>Strengths</Text>
              </View>
              {result.strengths.map((s, i) => (
                <Text key={i} style={[styles.listItem, { color: colors.foreground }]}>• {s}</Text>
              ))}
            </View>

            {/* Improvements */}
            <View style={[styles.listCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.listHeader}>
                <Feather name="trending-up" size={16} color={colors.warning} />
                <Text style={[styles.listTitle, { color: colors.foreground }]}>Improvements</Text>
              </View>
              {result.improvements.map((s, i) => (
                <Text key={i} style={[styles.listItem, { color: colors.foreground }]}>• {s}</Text>
              ))}
            </View>

            {/* Skills detected */}
            <View style={[styles.listCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.listHeader}>
                <Feather name="tag" size={16} color={colors.primary} />
                <Text style={[styles.listTitle, { color: colors.foreground }]}>Skills Detected</Text>
                <Text style={[styles.listSubtitle, { color: colors.mutedForeground }]}> (saved to profile)</Text>
              </View>
              <View style={styles.skillsWrap}>
                {result.skills.map((skill) => (
                  <View key={skill} style={[styles.skillChip, { backgroundColor: colors.accent }]}>
                    <Text style={[styles.skillText, { color: colors.accentForeground }]}>{skill}</Text>
                  </View>
                ))}
              </View>
            </View>
          </Animated.View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  navBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 1 },
  backBtn: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  navTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  retryLink: { fontSize: 14, fontFamily: "Inter_500Medium" },
  scroll: { paddingHorizontal: 20 },
  infoBox: {},
  infoBanner: { borderRadius: 14, padding: 18, flexDirection: "row", alignItems: "center", gap: 14 },
  infoTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#FFFFFF" },
  infoSub: { fontSize: 12, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.75)", marginTop: 3 },
  label: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 4 },
  labelSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 10 },
  textArea: { borderRadius: 14, borderWidth: 1, padding: 14, fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 22, minHeight: 200 },
  charCount: { fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "right", marginTop: 6 },
  analyzeBtn: { borderRadius: 14, overflow: "hidden" },
  analyzeBtnGrad: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 16 },
  analyzeBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#FFFFFF" },
  scoreCard: { borderRadius: 16, borderWidth: 1, padding: 18 },
  scoreTitle: { fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 14 },
  scoreRow: { flexDirection: "row", alignItems: "center", gap: 16, marginBottom: 14 },
  scoreCircle: { width: 80, height: 80, borderRadius: 40, borderWidth: 3, alignItems: "center", justifyContent: "center" },
  scoreNum: { fontSize: 26, fontFamily: "Inter_700Bold" },
  scoreDenominator: { fontSize: 12, fontFamily: "Inter_400Regular" },
  scoreExperience: { fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 8 },
  progressTrack: { height: 6, borderRadius: 3, overflow: "hidden" },
  progressBar: { height: 6, borderRadius: 3 },
  summary: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
  listCard: { borderRadius: 14, borderWidth: 1, padding: 16 },
  listHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
  listTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  listSubtitle: { fontSize: 12, fontFamily: "Inter_400Regular" },
  listItem: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 22, marginBottom: 4 },
  skillsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  skillChip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  skillText: { fontSize: 12, fontFamily: "Inter_500Medium" },
});
