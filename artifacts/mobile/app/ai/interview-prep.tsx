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
  FlatList,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import {
  useGenerateInterviewQuestions,
  useGetInterviewFeedback,
} from "@workspace/api-client-react";
import { useColors } from "@/hooks/useColors";
import { useAuthStore } from "@/store/authStore";
import { useGetProfile } from "@workspace/api-client-react";

interface Question {
  id: string;
  question: string;
  category: string;
  difficulty: string;
  tips: string;
}

const CATEGORY_COLORS = {
  behavioral: "#4F46E5",
  technical: "#0D9488",
  situational: "#7C3AED",
  cultural: "#F59E0B",
};

export default function InterviewPrepScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { profile } = useAuthStore();
  const { data: profileData } = useGetProfile();

  const [step, setStep] = useState<"setup" | "questions" | "practice">("setup");
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const [answer, setAnswer] = useState("");
  const [showTips, setShowTips] = useState(false);

  const { mutate: generateQuestions, data: questionsData, isPending: generating } = useGenerateInterviewQuestions();
  const { mutate: getFeedback, data: feedbackData, isPending: gettingFeedback } = useGetInterviewFeedback();

  const webTopPad = Platform.OS === "web" ? 67 : 0;

  const handleGenerate = () => {
    if (!jobTitle.trim()) {
      Alert.alert("Enter job title", "Tell us what role you're preparing for");
      return;
    }
    generateQuestions(
      {
        data: {
          jobTitle: jobTitle.trim(),
          company: company.trim() || "Company",
          jobDescription: `${jobTitle} role`,
          userSkills: profileData?.skills ?? profile?.skills ?? [],
        },
      },
      {
        onSuccess: () => setStep("questions"),
        onError: () => Alert.alert("Error", "Failed to generate questions"),
      }
    );
  };

  const handlePractice = (q: Question) => {
    setSelectedQuestion(q);
    setAnswer("");
    setShowTips(false);
    setStep("practice");
  };

  const handleGetFeedback = () => {
    if (!answer.trim() || !selectedQuestion) return;
    getFeedback({
      data: {
        question: selectedQuestion.question,
        answer: answer.trim(),
        jobTitle: jobTitle || "the role",
      },
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const scoreColor = feedbackData
    ? feedbackData.score >= 70 ? colors.success : feedbackData.score >= 40 ? colors.warning : colors.destructive
    : colors.primary;

  const questions = questionsData?.questions ?? [];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Nav */}
      <View style={[styles.navBar, { paddingTop: insets.top + webTopPad + 8, borderBottomColor: colors.border }]}>
        <TouchableOpacity
          onPress={() => {
            if (step === "practice") setStep("questions");
            else if (step === "questions") setStep("setup");
            else router.back();
          }}
          style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <Feather name={step === "setup" ? "x" : "arrow-left"} size={20} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.navTitle, { color: colors.foreground }]}>
          {step === "setup" ? "Interview Prep" : step === "questions" ? "Practice Questions" : "Answer Practice"}
        </Text>
        <View style={{ width: 38 }} />
      </View>

      {step === "setup" && (
        <ScrollView contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 40, paddingTop: 20 }]} showsVerticalScrollIndicator={false}>
          <Animated.View entering={FadeInDown.duration(400)} style={{ gap: 16 }}>
            <LinearGradient colors={[colors.tertiary ?? "#7C3AED", colors.primary]} style={styles.banner}>
              <Feather name="mic" size={24} color="#FFFFFF" />
              <View style={{ flex: 1 }}>
                <Text style={styles.bannerTitle}>AI Interview Coach</Text>
                <Text style={styles.bannerSub}>Personalized questions + instant feedback</Text>
              </View>
            </LinearGradient>

            <View>
              <Text style={[styles.label, { color: colors.foreground }]}>Job Title</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                placeholder="e.g. Senior Software Engineer"
                placeholderTextColor={colors.mutedForeground}
                value={jobTitle}
                onChangeText={setJobTitle}
              />
            </View>

            <View>
              <Text style={[styles.label, { color: colors.foreground }]}>Company (optional)</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                placeholder="e.g. Google, Stripe"
                placeholderTextColor={colors.mutedForeground}
                value={company}
                onChangeText={setCompany}
              />
            </View>

            <TouchableOpacity
              style={[styles.generateBtn, { opacity: generating || !jobTitle.trim() ? 0.6 : 1 }]}
              onPress={handleGenerate}
              disabled={generating || !jobTitle.trim()}
            >
              <LinearGradient
                colors={[colors.tertiary ?? "#7C3AED", colors.primary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.generateBtnGrad}
              >
                {generating ? <ActivityIndicator color="#FFFFFF" size="small" /> : <Feather name="zap" size={18} color="#FFFFFF" />}
                <Text style={styles.generateBtnText}>{generating ? "Generating..." : "Generate Questions"}</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      )}

      {step === "questions" && (
        <FlatList
          data={questions}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 40, paddingTop: 16 }]}
          showsVerticalScrollIndicator={false}
          renderItem={({ item, index }) => {
            const catColor = CATEGORY_COLORS[item.category as keyof typeof CATEGORY_COLORS] ?? colors.primary;
            return (
              <Animated.View entering={FadeInDown.delay(index * 60).duration(400)}>
                <TouchableOpacity
                  style={[styles.qCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={() => handlePractice(item)}
                  activeOpacity={0.75}
                >
                  <View style={styles.qHeader}>
                    <View style={[styles.catBadge, { backgroundColor: catColor + "20" }]}>
                      <Text style={[styles.catText, { color: catColor }]}>{item.category}</Text>
                    </View>
                    <View style={[styles.diffBadge, { backgroundColor: item.difficulty === "hard" ? colors.destructive + "18" : item.difficulty === "medium" ? colors.warning + "18" : colors.success + "18" }]}>
                      <Text style={[styles.diffText, { color: item.difficulty === "hard" ? colors.destructive : item.difficulty === "medium" ? colors.warning : colors.success }]}>
                        {item.difficulty}
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.qText, { color: colors.foreground }]}>{item.question}</Text>
                  <View style={styles.qFooter}>
                    <Text style={[styles.practiceBtn, { color: colors.primary }]}>Practice →</Text>
                  </View>
                </TouchableOpacity>
              </Animated.View>
            );
          }}
          ListHeaderComponent={
            <View style={styles.qListHeader}>
              <Text style={[styles.qCount, { color: colors.foreground }]}>{questions.length} questions for</Text>
              <Text style={[styles.qRole, { color: colors.primary }]}>{jobTitle}</Text>
            </View>
          }
        />
      )}

      {step === "practice" && selectedQuestion && (
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 40, paddingTop: 16 }]}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View entering={FadeInDown.duration(400)} style={{ gap: 14 }}>
            <View style={[styles.questionBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.questionText, { color: colors.foreground }]}>{selectedQuestion.question}</Text>
              <TouchableOpacity
                style={styles.tipsToggle}
                onPress={() => setShowTips(!showTips)}
              >
                <Feather name={showTips ? "chevron-up" : "lightbulb"} size={14} color={colors.warning} />
                <Text style={[styles.tipsToggleText, { color: colors.warning }]}>{showTips ? "Hide tips" : "Show tips"}</Text>
              </TouchableOpacity>
              {showTips && (
                <Text style={[styles.tipsText, { color: colors.mutedForeground }]}>{selectedQuestion.tips}</Text>
              )}
            </View>

            <View>
              <Text style={[styles.label, { color: colors.foreground }]}>Your Answer</Text>
              <TextInput
                style={[styles.answerInput, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                value={answer}
                onChangeText={setAnswer}
                placeholder="Type your answer here..."
                placeholderTextColor={colors.mutedForeground}
                multiline
                numberOfLines={6}
                textAlignVertical="top"
              />
            </View>

            <TouchableOpacity
              style={[styles.feedbackBtn, { opacity: gettingFeedback || !answer.trim() ? 0.6 : 1 }]}
              onPress={handleGetFeedback}
              disabled={gettingFeedback || !answer.trim()}
            >
              <LinearGradient
                colors={[colors.primary, colors.tertiary ?? "#7C3AED"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.feedbackBtnGrad}
              >
                {gettingFeedback ? <ActivityIndicator color="#FFFFFF" size="small" /> : <Feather name="zap" size={16} color="#FFFFFF" />}
                <Text style={styles.feedbackBtnText}>{gettingFeedback ? "Analyzing..." : "Get AI Feedback"}</Text>
              </LinearGradient>
            </TouchableOpacity>

            {feedbackData && (
              <Animated.View entering={FadeInDown.duration(500)} style={{ gap: 12 }}>
                <View style={[styles.scoreCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={styles.scoreRow}>
                    <Text style={[styles.scoreLabel, { color: colors.foreground }]}>Answer Score</Text>
                    <View style={[styles.scoreBadge, { backgroundColor: scoreColor + "20" }]}>
                      <Text style={[styles.scoreNum, { color: scoreColor }]}>{feedbackData.score}/100</Text>
                    </View>
                  </View>
                  <Text style={[styles.feedbackText, { color: colors.mutedForeground }]}>{feedbackData.feedback}</Text>
                </View>

                <View style={[styles.listCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <Text style={[styles.listTitle, { color: colors.success }]}>What worked</Text>
                  {feedbackData.strengths.map((s, i) => <Text key={i} style={[styles.listItem, { color: colors.foreground }]}>• {s}</Text>)}
                </View>

                <View style={[styles.listCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <Text style={[styles.listTitle, { color: colors.warning }]}>Improve this</Text>
                  {feedbackData.improvements.map((s, i) => <Text key={i} style={[styles.listItem, { color: colors.foreground }]}>• {s}</Text>)}
                </View>

                <View style={[styles.listCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <Text style={[styles.listTitle, { color: colors.primary }]}>Sample Answer</Text>
                  <Text style={[styles.sampleText, { color: colors.foreground }]}>{feedbackData.sampleAnswer}</Text>
                </View>
              </Animated.View>
            )}
          </Animated.View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  navBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 1 },
  backBtn: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  navTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  scroll: { paddingHorizontal: 20 },
  banner: { borderRadius: 14, padding: 18, flexDirection: "row", alignItems: "center", gap: 14 },
  bannerTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#FFFFFF" },
  bannerSub: { fontSize: 12, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.75)", marginTop: 3 },
  label: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 8 },
  input: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 13, fontSize: 14, fontFamily: "Inter_400Regular" },
  generateBtn: { borderRadius: 14, overflow: "hidden" },
  generateBtnGrad: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 16 },
  generateBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#FFFFFF" },
  qListHeader: { marginBottom: 14 },
  qCount: { fontSize: 14, fontFamily: "Inter_400Regular" },
  qRole: { fontSize: 18, fontFamily: "Inter_700Bold" },
  qCard: { borderRadius: 14, borderWidth: 1, padding: 16, marginBottom: 10 },
  qHeader: { flexDirection: "row", gap: 8, marginBottom: 10 },
  catBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  catText: { fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "capitalize" },
  diffBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  diffText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  qText: { fontSize: 14, fontFamily: "Inter_500Medium", lineHeight: 22 },
  qFooter: { marginTop: 10, alignItems: "flex-end" },
  practiceBtn: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  questionBox: { borderRadius: 14, borderWidth: 1, padding: 16 },
  questionText: { fontSize: 15, fontFamily: "Inter_600SemiBold", lineHeight: 24 },
  tipsToggle: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 12 },
  tipsToggleText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  tipsText: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20, marginTop: 8 },
  answerInput: { borderRadius: 12, borderWidth: 1, padding: 14, fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22, minHeight: 140 },
  feedbackBtn: { borderRadius: 14, overflow: "hidden" },
  feedbackBtnGrad: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 15 },
  feedbackBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#FFFFFF" },
  scoreCard: { borderRadius: 14, borderWidth: 1, padding: 16 },
  scoreRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 },
  scoreLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  scoreBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8 },
  scoreNum: { fontSize: 15, fontFamily: "Inter_700Bold" },
  feedbackText: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
  listCard: { borderRadius: 14, borderWidth: 1, padding: 16 },
  listTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 8 },
  listItem: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 22, marginBottom: 3 },
  sampleText: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 22 },
});
