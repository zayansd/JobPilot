import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useAuthStore } from "@/store/authStore";

const FIELDS = [
  { id: "software", label: "Software Engineering", icon: "code" },
  { id: "data", label: "Data Science & AI", icon: "bar-chart-2" },
  { id: "design", label: "Product Design", icon: "pen-tool" },
  { id: "product", label: "Product Management", icon: "layers" },
  { id: "marketing", label: "Marketing & Growth", icon: "trending-up" },
  { id: "finance", label: "Finance & Analytics", icon: "dollar-sign" },
  { id: "sales", label: "Sales & Business Dev", icon: "briefcase" },
  { id: "operations", label: "Operations", icon: "settings" },
  { id: "devops", label: "DevOps & Cloud", icon: "cloud" },
  { id: "security", label: "Cybersecurity", icon: "shield" },
];

const EXPERIENCE_LEVELS = [
  { id: "0-1", label: "Entry Level", sub: "0-1 years" },
  { id: "2-4", label: "Mid Level", sub: "2-4 years" },
  { id: "5-8", label: "Senior", sub: "5-8 years" },
  { id: "9+", label: "Lead / Principal", sub: "9+ years" },
];

export default function CareerFieldScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { setProfile } = useAuthStore();

  const [selectedField, setSelectedField] = useState("");
  const [selectedExp, setSelectedExp] = useState("");
  const [name, setName] = useState("");

  const canContinue = selectedField && selectedExp && name.trim().length > 0;

  const handleContinue = async () => {
    const field = FIELDS.find((f) => f.id === selectedField)?.label ?? selectedField;
    const exp = parseInt(selectedExp.split("-")[0] ?? "0");

    await setProfile({
      name: name.trim(),
      email: "",
      careerField: field,
      skills: [],
      experience: exp,
    });

    router.push("/(onboarding)/analysis");
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.delay(100).duration(500)}>
          <Text style={[styles.title, { color: colors.foreground }]}>Tell us about yourself</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            We'll personalize your job matches and AI features
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).duration(500)} style={{ marginTop: 28 }}>
          <Text style={[styles.sectionLabel, { color: colors.foreground }]}>Your Name</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            placeholder="Full name"
            placeholderTextColor={colors.mutedForeground}
            value={name}
            onChangeText={setName}
          />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(300).duration(500)} style={{ marginTop: 24 }}>
          <Text style={[styles.sectionLabel, { color: colors.foreground }]}>Career Field</Text>
          <View style={styles.fieldsGrid}>
            {FIELDS.map((field) => {
              const isSelected = selectedField === field.id;
              return (
                <TouchableOpacity
                  key={field.id}
                  style={[
                    styles.fieldChip,
                    {
                      backgroundColor: isSelected ? colors.primary : colors.card,
                      borderColor: isSelected ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => setSelectedField(field.id)}
                  activeOpacity={0.75}
                >
                  <Feather
                    name={field.icon as any}
                    size={14}
                    color={isSelected ? "#FFFFFF" : colors.mutedForeground}
                  />
                  <Text
                    style={[
                      styles.fieldLabel,
                      { color: isSelected ? "#FFFFFF" : colors.foreground },
                    ]}
                  >
                    {field.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(400).duration(500)} style={{ marginTop: 24 }}>
          <Text style={[styles.sectionLabel, { color: colors.foreground }]}>Experience Level</Text>
          <View style={styles.expGrid}>
            {EXPERIENCE_LEVELS.map((level) => {
              const isSelected = selectedExp === level.id;
              return (
                <TouchableOpacity
                  key={level.id}
                  style={[
                    styles.expCard,
                    {
                      backgroundColor: isSelected ? colors.primary : colors.card,
                      borderColor: isSelected ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => setSelectedExp(level.id)}
                  activeOpacity={0.75}
                >
                  <Text style={[styles.expLabel, { color: isSelected ? "#FFFFFF" : colors.foreground }]}>
                    {level.label}
                  </Text>
                  <Text style={[styles.expSub, { color: isSelected ? "rgba(255,255,255,0.75)" : colors.mutedForeground }]}>
                    {level.sub}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Animated.View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16, backgroundColor: colors.background, borderTopColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.btn, { backgroundColor: canContinue ? colors.primary : colors.muted }]}
          onPress={handleContinue}
          disabled={!canContinue}
          activeOpacity={0.85}
        >
          <Text style={[styles.btnText, { color: canContinue ? "#FFFFFF" : colors.mutedForeground }]}>
            Continue
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 24 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  subtitle: { fontSize: 14, fontFamily: "Inter_400Regular", marginTop: 8 },
  sectionLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 10 },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  fieldsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  fieldChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  fieldLabel: { fontSize: 13, fontFamily: "Inter_500Medium" },
  expGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  expCard: {
    flex: 1,
    minWidth: "45%",
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    alignItems: "center",
  },
  expLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  expSub: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 3 },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  btn: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
  },
  btnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
});
