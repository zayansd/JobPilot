import React, { useState, useEffect } from "react";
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
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useGenerateCoverLetter, useCreateApplication } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useColors } from "@/hooks/useColors";
import { useAuthStore } from "@/store/authStore";

export default function AutoApplyScreen() {
  const params = useLocalSearchParams<{ jobId: string; jobTitle: string; company: string; description: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { profile } = useAuthStore();
  const queryClient = useQueryClient();

  const [step, setStep] = useState<"generate" | "edit" | "success">("generate");
  const [coverLetter, setCoverLetter] = useState("");

  const { mutate: generateLetter, isPending: generating } = useGenerateCoverLetter();
  const { mutate: createApp, isPending: applying } = useCreateApplication();

  const webTopPad = Platform.OS === "web" ? 67 : 0;

  const handleGenerate = () => {
    generateLetter(
      {
        data: {
          jobTitle: params.jobTitle ?? "Unknown Role",
          company: params.company ?? "Company",
          jobDescription: params.description ?? "",
          userName: profile?.name ?? "Applicant",
          userSkills: profile?.skills ?? [],
          userExperience: profile?.experience ?? null,
        },
      },
      {
        onSuccess: (data) => {
          setCoverLetter(data.coverLetter);
          setStep("edit");
        },
        onError: () => Alert.alert("Error", "Failed to generate cover letter"),
      }
    );
  };

  const handleSubmit = () => {
    createApp(
      {
        data: {
          jobId: params.jobId ?? "unknown",
          jobTitle: params.jobTitle ?? "Unknown Role",
          company: params.company ?? "Company",
          location: "Unknown",
          notes: `Cover Letter:\n${coverLetter}`,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["getApplications"] });
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          setStep("success");
        },
      }
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Nav */}
      <View style={[styles.navBar, { paddingTop: insets.top + webTopPad + 8, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="x" size={20} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.navTitle, { color: colors.foreground }]}>AI Auto Apply</Text>
        <View style={{ width: 38 }} />
      </View>

      {step === "success" ? (
        <View style={styles.successContainer}>
          <Animated.View entering={FadeInDown.duration(500)} style={styles.successContent}>
            <LinearGradient colors={[colors.primary, colors.tertiary ?? "#7C3AED"]} style={styles.successIcon}>
              <Feather name="check" size={36} color="#FFFFFF" />
            </LinearGradient>
            <Text style={[styles.successTitle, { color: colors.foreground }]}>Application Sent!</Text>
            <Text style={[styles.successSub, { color: colors.mutedForeground }]}>
              Your cover letter has been submitted and the application is tracked in your dashboard.
            </Text>
            <TouchableOpacity
              style={[styles.doneBtn, { backgroundColor: colors.primary }]}
              onPress={() => { router.back(); }}
            >
              <Text style={styles.doneBtnText}>Back to Job</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push("/(tabs)/tracker")}>
              <Text style={[styles.trackerLink, { color: colors.primary }]}>View in Tracker</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      ) : step === "generate" ? (
        <View style={styles.generateContainer}>
          <Animated.View entering={FadeInDown.duration(500)} style={styles.generateContent}>
            <View style={[styles.jobPreview, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.jobPreviewTitle, { color: colors.foreground }]}>{params.jobTitle}</Text>
              <Text style={[styles.jobPreviewCompany, { color: colors.mutedForeground }]}>{params.company}</Text>
            </View>

            <View style={[styles.featureList, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {[
                "Personalized to your skills & experience",
                "Tailored to the job description",
                "Professional tone and format",
                "Fully editable before submitting",
              ].map((f) => (
                <View key={f} style={styles.featureItem}>
                  <Feather name="check-circle" size={16} color={colors.success} />
                  <Text style={[styles.featureText, { color: colors.foreground }]}>{f}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity
              style={[styles.generateBtn, { opacity: generating ? 0.7 : 1 }]}
              onPress={handleGenerate}
              disabled={generating}
            >
              <LinearGradient
                colors={[colors.primary, colors.tertiary ?? "#7C3AED"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.generateBtnGrad}
              >
                {generating ? (
                  <>
                    <ActivityIndicator color="#FFFFFF" size="small" />
                    <Text style={styles.generateBtnText}>Generating with AI...</Text>
                  </>
                ) : (
                  <>
                    <Feather name="zap" size={18} color="#FFFFFF" />
                    <Text style={styles.generateBtnText}>Generate Cover Letter</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>
      ) : (
        <>
          <ScrollView
            contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 100 }]}
            showsVerticalScrollIndicator={false}
          >
            <Animated.View entering={FadeInDown.duration(400)}>
              <View style={styles.editHeader}>
                <View style={[styles.aiBadge, { backgroundColor: colors.primary + "18" }]}>
                  <Feather name="zap" size={12} color={colors.primary} />
                  <Text style={[styles.aiBadgeText, { color: colors.primary }]}>AI Generated</Text>
                </View>
                <Text style={[styles.editHint, { color: colors.mutedForeground }]}>Edit before submitting</Text>
              </View>

              <TextInput
                style={[styles.editor, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                value={coverLetter}
                onChangeText={setCoverLetter}
                multiline
                textAlignVertical="top"
                scrollEnabled={false}
              />

              <TouchableOpacity
                style={[styles.regenBtn, { borderColor: colors.border }]}
                onPress={handleGenerate}
                disabled={generating}
              >
                {generating ? <ActivityIndicator color={colors.primary} size="small" /> : <Feather name="refresh-cw" size={14} color={colors.primary} />}
                <Text style={[styles.regenText, { color: colors.primary }]}>Regenerate</Text>
              </TouchableOpacity>
            </Animated.View>
          </ScrollView>

          <View style={[styles.footer, { paddingBottom: insets.bottom + 16, borderTopColor: colors.border }]}>
            <TouchableOpacity
              style={[styles.submitBtn, { opacity: applying ? 0.7 : 1 }]}
              onPress={handleSubmit}
              disabled={applying || !coverLetter}
            >
              <LinearGradient
                colors={[colors.primary, colors.tertiary ?? "#7C3AED"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.submitBtnGrad}
              >
                {applying ? <ActivityIndicator color="#FFFFFF" size="small" /> : <Feather name="send" size={16} color="#FFFFFF" />}
                <Text style={styles.submitBtnText}>{applying ? "Submitting..." : "Submit Application"}</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  navBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 1 },
  backBtn: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  navTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  successContainer: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32 },
  successContent: { alignItems: "center", gap: 16 },
  successIcon: { width: 80, height: 80, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  successTitle: { fontSize: 24, fontFamily: "Inter_700Bold", textAlign: "center" },
  successSub: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22 },
  doneBtn: { borderRadius: 14, paddingVertical: 14, paddingHorizontal: 32, marginTop: 8 },
  doneBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#FFFFFF" },
  trackerLink: { fontSize: 14, fontFamily: "Inter_500Medium", textAlign: "center" },
  generateContainer: { flex: 1, padding: 20 },
  generateContent: { gap: 16, paddingTop: 16 },
  jobPreview: { borderRadius: 14, borderWidth: 1, padding: 16 },
  jobPreviewTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },
  jobPreviewCompany: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 3 },
  featureList: { borderRadius: 14, borderWidth: 1, padding: 16, gap: 12 },
  featureItem: { flexDirection: "row", alignItems: "center", gap: 10 },
  featureText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  generateBtn: { borderRadius: 14, overflow: "hidden" },
  generateBtnGrad: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 16 },
  generateBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#FFFFFF" },
  scroll: { paddingHorizontal: 20, paddingTop: 16 },
  editHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  aiBadge: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  aiBadgeText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  editHint: { fontSize: 12, fontFamily: "Inter_400Regular" },
  editor: { borderRadius: 14, borderWidth: 1, padding: 16, fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 24, minHeight: 320 },
  regenBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 10, borderWidth: 1, paddingVertical: 10, marginTop: 12 },
  regenText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  footer: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1 },
  submitBtn: { borderRadius: 14, overflow: "hidden" },
  submitBtnGrad: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 15 },
  submitBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#FFFFFF" },
});
