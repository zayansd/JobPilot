import React, { useState } from "react";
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
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useColors } from "@/hooks/useColors";
import { useAuthStore } from "@/store/authStore";

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { signOut } = useAuthStore();

  const [emailAlerts, setEmailAlerts] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(false);

  const webTopPad = Platform.OS === "web" ? 67 : 0;

  const handleSignOut = () => {
    Alert.alert(
      "Sign Out",
      "Are you sure you want to sign out?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Sign Out",
          style: "destructive",
          onPress: async () => {
            await signOut();
            router.replace("/(onboarding)/welcome");
          },
        },
      ]
    );
  };

  const sections = [
    {
      title: "Account & Privacy",
      items: [
        {
          icon: "shield",
          label: "Account Security",
          description: "Manage passwords and 2FA",
          onPress: () => {},
        },
        {
          icon: "bell",
          label: "Notification Preferences",
          description: "Control how you receive updates",
          onPress: () => {},
        },
      ],
    },
    {
      title: "Intelligence",
      items: [
        {
          icon: "brain",
          label: "AI Calibration",
          description: "Fine-tune your job matching co-pilot",
          onPress: () => {},
        },
      ],
    },
    {
      title: "Support & Legal",
      items: [
        {
          icon: "lock",
          label: "Privacy Policy",
          description: "How we handle your data",
          onPress: () => {},
          external: true,
        },
        {
          icon: "help-circle",
          label: "Help Center",
          description: "Guides and customer support",
          onPress: () => {},
        },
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
        <Animated.View entering={FadeInDown.duration(400)} style={styles.content}>
          {sections.map((section, sectionIndex) => (
            <View key={section.title} style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>{section.title}</Text>
              <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                {section.items.map((item, index) => (
                  <TouchableOpacity
                    key={item.label}
                    style={[styles.row, index > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}
                    onPress={item.onPress}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.rowIcon, { backgroundColor: colors.primary + "15" }]}>
                      <Feather name={item.icon as any} size={18} color={colors.primary} />
                    </View>
                    <View style={styles.rowContent}>
                      <Text style={[styles.rowLabel, { color: colors.foreground }]}>
                        {item.label}
                      </Text>
                      <Text style={[styles.rowDesc, { color: colors.mutedForeground }]}>{item.description}</Text>
                    </View>
                    {item.external && (
                      <Feather name="external-link" size={16} color={colors.mutedForeground} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ))}

          {/* Notification Toggles */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>Notifications</Text>
            <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.toggleRow}>
                <View style={styles.toggleContent}>
                  <Text style={[styles.toggleLabel, { color: colors.foreground }]}>Email Alerts</Text>
                  <Text style={[styles.toggleDesc, { color: colors.mutedForeground }]}>Receive job updates via email</Text>
                </View>
                <Switch
                  value={emailAlerts}
                  onValueChange={setEmailAlerts}
                  trackColor={{ true: colors.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>
              <View style={[styles.toggleRow, { borderTopWidth: 1, borderTopColor: colors.border }]}>
                <View style={styles.toggleContent}>
                  <Text style={[styles.toggleLabel, { color: colors.foreground }]}>Push Notifications</Text>
                  <Text style={[styles.toggleDesc, { color: colors.mutedForeground }]}>Get instant notifications on your device</Text>
                </View>
                <Switch
                  value={pushNotifications}
                  onValueChange={setPushNotifications}
                  trackColor={{ true: colors.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </View>
          </View>

          {/* Sign Out Button */}
          <TouchableOpacity
            style={[styles.signOutBtn, { backgroundColor: colors.destructive }]}
            onPress={handleSignOut}
          >
            <Feather name="log-out" size={18} color="#FFFFFF" />
            <Text style={styles.signOutText}>Sign Out</Text>
          </TouchableOpacity>
        </Animated.View>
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
