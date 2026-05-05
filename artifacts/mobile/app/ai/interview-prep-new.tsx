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
  Animated as RNAnimated,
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

export default function InterviewPrepScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { profile } = useAuthStore();
  const { data: profileData } = useGetProfile();

  const [step, setStep] = useState<"questions" | "practice">("questions");
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const [answer, setAnswer] = useState("");
  const [inputMode, setInputMode] = useState<"voice" | "text">("voice");
  const [isListening, setIsListening] = useState(false);
  const [showTips, setShowTips] = useState(false);

  const { data: questionsData, isPending: loading } = useGenerateInterviewQuestions({
    data: { jobTitle: "Product Designer", jobDescription: "", userSkills: profileData?.skills ?? profile?.skills ?? [] },
  });

  const { mutate: getFeedback, data: feedbackData, isPending: gettingFeedback } = useGetInterviewFeedback();

  const webTopPad = Platform.OS === "web" ? 67 : 0;

  const handlePractice = (q: Question) => {
    setSelectedQuestion(q);
    setAnswer("");
    setShowTips(false);
    setInputMode("voice");
    setStep("practice");
  };

  const handleGetFeedback = () => {
    if (!answer.trim() || !selectedQuestion) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    getFeedback({
      data: {
        question: selectedQuestion.question,
        answer: answer.trim(),
        jobTitle: "Product Designer",
      },
    });
  };

  const questions = questionsData?.questions ?? [];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + webTopPad + 12, borderBottomColor: colors.border }]}>
        <View style={styles.headerLeft}>
          <Text style={[styles.appName, { color: colors.foreground }]}>JobPilot</Text>
        </View>
        <TouchableOpacity style={[styles.profileBtn, { backgroundColor: colors.card }]}>
          <Feather name="user" size={18} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {step === "questions" ? (
        <>
          {/* Status Badge */}
          <View style={styles.statusBadgeContainer}>
            <View style={[styles.statusBadge, { backgroundColor: colors.primary }]}>
              <Feather name="dot" size={12} color="#FFFFFF" />
              <Text style={styles.statusBadgeText}>MOCK INTERVIEW IN PROGRESS</Text>
            </View>
          </View>

          {/* Content */}
          <ScrollView
            contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 40 }]}
            showsVerticalScrollIndicator={false}
          >
            <Animated.View entering={FadeInDown.duration(400)} style={styles.content}>
              {/* Icon Circle */}
              <View style={styles.iconCircle}>
                <Feather name="user-check" size={60} color={colors.primary} />
              </View>

              {/* Question */}
              {selectedQuestion ? (
                <>
                  <Text style={[styles.question, { color: colors.foreground }]}>
                    "{selectedQuestion.question}"
                  </Text>

                  <Text style={[styles.tipText, { color: colors.mutedForeground }]}>
                    Take a moment to structure your answer using the STAR method (Situation, Task, Action, Result).
                  </Text>
                </>
              ) : questions[0] ? (
                <>
                  <Text style={[styles.question, { color: colors.foreground }]}>
                    "{questions[0].question}"
                  </Text>

                  <Text style={[styles.tipText, { color: colors.mutedForeground }]}>
                    Take a moment to structure your answer using the STAR method (Situation, Task, Action, Result).
                  </Text>
                </>
              ) : null}

              {/* Input Options */}
              <View style={styles.inputOptions}>
                {/* Voice Option */}
                <View style={[styles.inputCard, { borderColor: colors.primary, borderWidth: inputMode === "voice" ? 2 : 1 }]}>
                  <View style={[styles.inputIcon, { backgroundColor: colors.primary }]}>
                    <Feather name="mic" size={32} color="#FFFFFF" />
                  </View>

                  <Text style={[styles.inputCardTitle, { color: colors.foreground }]}>Voice</Text>

                  {isListening ? (
                    <>
                      <View style={styles.audioWaves}>
                        <View style={[styles.wave, { backgroundColor: colors.primary }]} />
                        <View style={[styles.wave, { backgroundColor: colors.primary }]} />
                        <View style={[styles.wave, { backgroundColor: colors.primary }]} />
                      </View>
                      <Text style={[styles.listeningText, { color: colors.primary }]}>
                        Listening for your response...
                      </Text>
                    </>
                  ) : (
                    <TouchableOpacity
                      onPress={() => {
                        setInputMode("voice");
                        setIsListening(true);
                        setTimeout(() => setIsListening(false), 3000);
                      }}
                      style={[styles.micBtn, { backgroundColor: colors.primary }]}
                    >
                      <Feather name="mic" size={20} color="#FFFFFF" />
                    </TouchableOpacity>
                  )}
                </View>

                {/* Text Option */}
                <View style={[styles.inputCard, { borderColor: colors.muted, borderWidth: inputMode === "text" ? 2 : 1 }]}>
                  <View style={[styles.inputIcon, { backgroundColor: colors.accent }]}>
                    <Feather name="type" size={32} color={colors.primary} />
                  </View>

                  <Text style={[styles.inputCardTitle, { color: colors.foreground }]}>Text</Text>

                  <Text style={[styles.inputCardSub, { color: colors.mutedForeground }]}>
                    Type your answer if you're in a quiet space or prefer writing.
                  </Text>

                  <TouchableOpacity
                    onPress={() => setInputMode("text")}
                    style={[styles.textInputBtn, { borderColor: colors.border }]}
                  >
                    <Feather name="edit-3" size={20} color={colors.mutedForeground} />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Text Input Area (if text mode) */}
              {inputMode === "text" && (
                <TextInput
                  style={[styles.textArea, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                  placeholder="Type your answer here..."
                  placeholderTextColor={colors.mutedForeground}
                  value={answer}
                  onChangeText={setAnswer}
                  multiline
                  numberOfLines={6}
                  textAlignVertical="top"
                />
              )}

              {/* Get AI Feedback Button */}
              <TouchableOpacity
                style={[styles.feedbackBtn, { backgroundColor: colors.primary, opacity: !answer.trim() ? 0.5 : 1 }]}
                onPress={handleGetFeedback}
                disabled={!answer.trim() || gettingFeedback}
              >
                <Feather name="send" size={18} color="#FFFFFF" />
                <Text style={styles.feedbackBtnText}>
                  {gettingFeedback ? "Getting Feedback..." : "Get AI Feedback"}
                </Text>
              </TouchableOpacity>

              {feedbackData && (
                <View style={[styles.feedbackCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <Text style={[styles.feedbackTitle, { color: colors.foreground }]}>AI Feedback</Text>
                  <Text style={[styles.feedbackScore, { color: colors.primary }]}>Score: {feedbackData.score}/100</Text>
                  <Text style={[styles.feedbackText, { color: colors.foreground }]}>{feedbackData.feedback}</Text>
                </View>
              )}

              {/* Navigation Buttons */}
              <View style={styles.navButtons}>
                <TouchableOpacity
                  style={[styles.navBtn, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}
                  onPress={() => setStep("questions")}
                >
                  <Feather name="skip-back" size={16} color={colors.primary} />
                  <Text style={[styles.navBtnText, { color: colors.foreground }]}>SKIP QUESTION</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.navBtn, { backgroundColor: colors.destructive }]}
                  onPress={() => router.back()}
                >
                  <Feather name="x" size={16} color="#FFFFFF" />
                  <Text style={[styles.navBtnText, { color: "#FFFFFF" }]}>END SESSION</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </ScrollView>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  appName: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  profileBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  statusBadgeContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  statusBadgeText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
  scroll: {
    paddingHorizontal: 20,
  },
  content: {
    alignItems: "center",
    gap: 24,
  },
  iconCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "rgba(79, 70, 229, 0.1)",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
  },
  question: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
    lineHeight: 28,
  },
  tipText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
  inputOptions: {
    width: "100%",
    gap: 16,
  },
  inputCard: {
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
    gap: 12,
  },
  inputIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  inputCardTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  inputCardSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 18,
  },
  micBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  audioWaves: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 4,
    height: 40,
  },
  wave: {
    width: 4,
    borderRadius: 2,
    height: Math.random() * 30 + 10,
  },
  listeningText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  textInputBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  textArea: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
    width: "100%",
  },
  feedbackBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 12,
    paddingVertical: 14,
    width: "100%",
  },
  feedbackBtnText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: "#FFFFFF",
  },
  feedbackCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    width: "100%",
  },
  feedbackTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 8,
  },
  feedbackScore: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 8,
  },
  feedbackText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  navButtons: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
  },
  navBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: 10,
  },
  navBtnText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
});