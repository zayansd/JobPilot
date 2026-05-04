import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Platform,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useColorScheme } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const colorScheme = useColorScheme();
  const { setIsOnboarded } = useApp();

  const webTopPad = Platform.OS === "web" ? 67 : 0;

  const handleReset = () => {
    Alert.alert(
      "Reset App",
      "This will clear all your data and restart onboarding. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.clear();
            await setIsOnboarded(false);
            router.replace("/(onboarding)/welcome");
          },
        },
      ]
    );
  };

  const sections = [
    {
      title: "AI Features",
      items: [
        { icon: "zap", label: "AI Match Scoring", description: "Auto-score jobs based on your profile", toggle: true, value: true },
        { icon: "bell", label: "Job Alerts", description: "Get notified about matching jobs", toggle: true, value: false },
      ],
    },
    {
      title: "Account",
      items: [
        { icon: "user", label: "Edit Profile", onPress: () => router.push("/(tabs)/profile") },
        { icon: "shield", label: "Privacy", onPress: () => {} },
      ],
    },
    {
      title: "Support",
      items: [
        { icon: "help-circle", label: "Help & FAQ", onPress: () => {} },
        { icon: "message-square", label: "Send Feedback", onPress: () => {} },
      ],
    },
    {
      title: "App",
      items: [
        { icon: "refresh-cw", label: "Reset & Restart Onboarding", onPress: handleReset, destructive: true },
      ],
    },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.navBar, { paddingTop: insets.top + webTopPad + 8, borderBottomColor: colors.border, backgroundColor: colors.background }]}>
        <TouchableOpacity onPress={() => router.back()} style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.navTitle, { color: colors.foreground }]}>Settings</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {sections.map((section) => (
          <View key={section.title} style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>{section.title}</Text>
            <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {section.items.map((item, index) => (
                <TouchableOpacity
                  key={item.label}
                  style={[styles.row, index > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}
                  onPress={item.onPress}
                  disabled={item.toggle}
                  activeOpacity={item.toggle ? 1 : 0.7}
                >
                  <View style={[styles.rowIcon, { backgroundColor: (item as any).destructive ? colors.destructive + "18" : colors.accent }]}>
                    <Feather name={item.icon as any} size={16} color={(item as any).destructive ? colors.destructive : colors.primary} />
                  </View>
                  <View style={styles.rowContent}>
                    <Text style={[styles.rowLabel, { color: (item as any).destructive ? colors.destructive : colors.foreground }]}>
                      {item.label}
                    </Text>
                    {(item as any).description && (
                      <Text style={[styles.rowDesc, { color: colors.mutedForeground }]}>{(item as any).description}</Text>
                    )}
                  </View>
                  {item.toggle ? (
                    <Switch
                      value={(item as any).value}
                      trackColor={{ true: colors.primary }}
                      thumbColor="#FFFFFF"
                    />
                  ) : !((item as any).destructive) ? (
                    <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
                  ) : null}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        <Text style={[styles.version, { color: colors.mutedForeground }]}>JobPilot v1.0.0</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  navBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 1 },
  backBtn: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  navTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  scroll: { paddingHorizontal: 20, paddingTop: 20 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 8, marginLeft: 4 },
  sectionCard: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 13, gap: 12 },
  rowIcon: { width: 34, height: 34, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  rowContent: { flex: 1 },
  rowLabel: { fontSize: 14, fontFamily: "Inter_500Medium" },
  rowDesc: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  version: { textAlign: "center", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 8 },
});
