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
import Animated, { FadeInDown } from "react-native-reanimated";
import { useAnalyzeResume, useUpdateProfile } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useColors } from "@/hooks/useColors";
import { CircularProgress } from "@/components/CircularProgress";

export default function ResumeAnalyzerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const queryClient = useQueryClient();

  const [resumeText, setResumeText] = useState("");
  const [step, setStep] = useState<"input" | "result">("input");

  const { mutate: analyzeResume, data: result, isPending } = useAnalyzeResume();
  const { mutate: updateProfile } = useUpdateProfile();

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
          <Animated.View entering={FadeInDown.duration(500)} style={{ gap: 16, paddingTop: 20 }}>
            {/* Score Card with Circular Progress */}
            <View style={[styles.scoreCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.scoreCardLabel, { color: colors.mutedForeground }]}>OVERALL RESUME SCORE</Text>
              <View style={styles.scoreCenter}>
                <CircularProgress score={result.score} maxScore={100} size={200} strokeWidth={10} />
              </View>
              <Text style={[styles.scoreRanking, { color: colors.mutedForeground }]}>
                ✨ Top 15% of applicants
              </Text>
            </View>

            {/* Strengths */}
            <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.sectionHeader}>
                <Feather name="check-circle" size={18} color={colors.success} />
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Strengths</Text>
              </View>
              {result.strengths.map((strength, i) => (
                <Text key={i} style={[styles.bulletPoint, { color: colors.foreground }]}>
                  • {strength}
                </Text>
              ))}
            </View>

            {/* Weak Points */}
            <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.sectionHeader}>
                <Feather name="alert-circle" size={18} color={colors.destructive} />
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Weak Points</Text>
              </View>
              {result.improvements.map((point, i) => (
                <Text key={i} style={[styles.bulletPoint, { color: colors.foreground }]}>
                  • {point}
                </Text>
              ))}
            </View>

            {/* AI Suggested Improvements */}
            <View style={[styles.suggestionsContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.suggestionsHeader}>
                <Feather name="sparkles" size={18} color={colors.primary} />
                <Text style={[styles.suggestionsTitle, { color: colors.foreground }]}>AI Suggested</Text>
              </View>
              <Text style={[styles.improvementsLabel, { color: colors.primary }]}>Improvements</Text>
              <View style={[styles.improvementTag, { backgroundColor: colors.primary }]}>
                <Text style={styles.improvementTagText}>SUGGESTIONS</Text>
              </View>

              {/* Suggestion items */}
              {result.improvements.slice(0, 2).map((suggestion, i) => (
                <View key={i} style={styles.improvementItem}>
                  <View style={[styles.improvementNumber, { backgroundColor: colors.accent }]}>
                    <Text style={[styles.improvementNumberText, { color: colors.primary }]}>
                      {String(i + 1).padStart(2, '0')}
                    </Text>
                  </View>
                  <View style={styles.improvementContent}>
                    <Text style={[styles.improvementText, { color: colors.foreground }]}>
                      {suggestion.split(' ').slice(0, 3).join(' ')}
                    </Text>
                    <Text style={[styles.improvementDetails, { color: colors.mutedForeground }]}>
                      {suggestion}
                    </Text>
                    <View style={[styles.pointsTag, { backgroundColor: colors.accent }]}>
                      <Text style={[styles.pointsText, { color: colors.primary }]}>
                        +5 Points Potential
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity>
                    <Text style={[styles.applyLink, { color: colors.primary }]}>Apply with AI →</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>

            {/* Upload New Version Button */}
            <TouchableOpacity
              style={[styles.uploadBtn, { backgroundColor: colors.primary }]}
              onPress={() => setStep("input")}
            >
              <Feather name="upload" size={18} color="#FFFFFF" />
              <Text style={styles.uploadBtnText}>Upload New Version</Text>
            </TouchableOpacity>

            {/* Share Report Button */}
            <TouchableOpacity
              style={[styles.shareBtn, { borderColor: colors.border, borderWidth: 1 }]}
            >
              <Feather name="share-2" size={18} color={colors.foreground} />
              <Text style={[styles.shareBtnText, { color: colors.foreground }]}>Share Report</Text>
            </TouchableOpacity>
          </Animated.View>
        ) : null}
      </ScrollView>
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
    borderBottomWidth: 1 
  },
  backBtn: { 
    width: 38, 
    height: 38, 
    borderRadius: 10, 
    alignItems: "center", 
    justifyContent: "center", 
    borderWidth: 1 
  },
  navTitle: { 
    fontSize: 16, 
    fontFamily: "Inter_600SemiBold" 
  },
  retryLink: { 
    fontSize: 14, 
    fontFamily: "Inter_500Medium" 
  },
  scroll: { 
    paddingHorizontal: 20 
  },
  infoBox: {},
  infoBanner: { 
    borderRadius: 14, 
    padding: 18, 
    flexDirection: "row", 
    alignItems: "center", 
    gap: 14 
  },
  infoTitle: { 
    fontSize: 15, 
    fontFamily: "Inter_700Bold", 
    color: "#FFFFFF" 
  },
  infoSub: { 
    fontSize: 12, 
    fontFamily: "Inter_400Regular", 
    color: "rgba(255,255,255,0.75)", 
    marginTop: 3 
  },
  label: { 
    fontSize: 14, 
    fontFamily: "Inter_600SemiBold", 
    marginBottom: 4 
  },
  labelSub: { 
    fontSize: 12, 
    fontFamily: "Inter_400Regular", 
    marginBottom: 10 
  },
  textArea: { 
    borderRadius: 14, 
    borderWidth: 1, 
    padding: 14, 
    fontSize: 13, 
    fontFamily: "Inter_400Regular", 
    lineHeight: 22, 
    minHeight: 200 
  },
  charCount: { 
    fontSize: 11, 
    fontFamily: "Inter_400Regular", 
    textAlign: "right", 
    marginTop: 6 
  },
  analyzeBtn: { 
    borderRadius: 14, 
    overflow: "hidden" 
  },
  analyzeBtnGrad: { 
    flexDirection: "row", 
    alignItems: "center", 
    justifyContent: "center", 
    gap: 10, 
    paddingVertical: 16 
  },
  analyzeBtnText: { 
    fontSize: 15, 
    fontFamily: "Inter_600SemiBold", 
    color: "#FFFFFF" 
  },
  // Result styles
  scoreCard: { 
    borderRadius: 16, 
    borderWidth: 1, 
    padding: 24, 
    alignItems: "center" 
  },
  scoreCardLabel: { 
    fontSize: 11, 
    fontFamily: "Inter_600SemiBold", 
    letterSpacing: 1, 
    marginBottom: 16 
  },
  scoreCenter: { 
    alignItems: "center", 
    marginBottom: 16 
  },
  scoreRanking: { 
    fontSize: 13, 
    fontFamily: "Inter_500Medium", 
    textAlign: "center" 
  },
  sectionCard: { 
    borderRadius: 14, 
    borderWidth: 1, 
    padding: 16 
  },
  sectionHeader: { 
    flexDirection: "row", 
    alignItems: "center", 
    gap: 10, 
    marginBottom: 12 
  },
  sectionTitle: { 
    fontSize: 15, 
    fontFamily: "Inter_700Bold" 
  },
  bulletPoint: { 
    fontSize: 13, 
    fontFamily: "Inter_400Regular", 
    lineHeight: 22, 
    marginBottom: 8 
  },
  suggestionsContainer: { 
    borderRadius: 14, 
    borderWidth: 1, 
    padding: 18 
  },
  suggestionsHeader: { 
    flexDirection: "row", 
    alignItems: "center", 
    gap: 8, 
    marginBottom: 4 
  },
  suggestionsTitle: { 
    fontSize: 14, 
    fontFamily: "Inter_600SemiBold" 
  },
  improvementsLabel: { 
    fontSize: 13, 
    fontFamily: "Inter_600SemiBold", 
    marginBottom: 8 
  },
  improvementTag: { 
    alignSelf: "flex-start", 
    paddingHorizontal: 10, 
    paddingVertical: 4, 
    borderRadius: 12, 
    marginBottom: 16 
  },
  improvementTagText: { 
    fontSize: 10, 
    fontFamily: "Inter_600SemiBold", 
    color: "#FFFFFF", 
    letterSpacing: 0.5 
  },
  improvementItem: { 
    flexDirection: "row", 
    gap: 12, 
    marginBottom: 16, 
    paddingBottom: 16, 
    borderBottomWidth: 1, 
    borderBottomColor: "rgba(0,0,0,0.05)" 
  },
  improvementNumber: { 
    width: 48, 
    height: 48, 
    borderRadius: 12, 
    alignItems: "center", 
    justifyContent: "center" 
  },
  improvementNumberText: { 
    fontSize: 16, 
    fontFamily: "Inter_700Bold" 
  },
  improvementContent: { 
    flex: 1 
  },
  improvementText: { 
    fontSize: 13, 
    fontFamily: "Inter_600SemiBold", 
    marginBottom: 4 
  },
  improvementDetails: { 
    fontSize: 12, 
    fontFamily: "Inter_400Regular", 
    lineHeight: 18, 
    marginBottom: 8 
  },
  pointsTag: { 
    alignSelf: "flex-start", 
    paddingHorizontal: 8, 
    paddingVertical: 3, 
    borderRadius: 6 
  },
  pointsText: { 
    fontSize: 10, 
    fontFamily: "Inter_500Medium" 
  },
  applyLink: { 
    fontSize: 12, 
    fontFamily: "Inter_600SemiBold", 
    marginBottom: 4 
  },
  uploadBtn: { 
    flexDirection: "row", 
    alignItems: "center", 
    justifyContent: "center", 
    gap: 8, 
    borderRadius: 12, 
    paddingVertical: 14 
  },
  uploadBtnText: { 
    fontSize: 15, 
    fontFamily: "Inter_600SemiBold", 
    color: "#FFFFFF" 
  },
  shareBtn: { 
    flexDirection: "row", 
    alignItems: "center", 
    justifyContent: "center", 
    gap: 8, 
    borderRadius: 12, 
    paddingVertical: 14 
  },
  shareBtnText: { 
    fontSize: 15, 
    fontFamily: "Inter_600SemiBold" 
  },
});
