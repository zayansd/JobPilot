import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
  Alert,
  Switch,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useGetProfile, useUpdateProfile } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useAuthStore } from "@/store/authStore";
import { signOutFromFirebase } from "@/services/auth";
import { SkillChip } from "@/components/SkillChip";
import {
  requestNotificationPermissions,
  clearSeenJobs,
} from "@/services/notifications";

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const queryClient = useQueryClient();

  const { signOut } = useAuthStore();

  const handleSignOut = async () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await signOutFromFirebase();
          signOut();
          router.replace("/");
        },
      },
    ]);
  };

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [newSkill, setNewSkill] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [alertsEnabled, setAlertsEnabled] = useState(false);
  const [alertKeywords, setAlertKeywords] = useState<string[]>([]);
  const [newKeyword, setNewKeyword] = useState("");

  useEffect(() => {
    if (profile) {
      setName(profile.name ?? "");
      setTitle(profile.title ?? "");
      setBio(profile.bio ?? "");
      setLocation(profile.location ?? "");
      setSkills(profile.skills ?? []);
      setAlertsEnabled(profile.jobAlertsEnabled ?? false);
      setAlertKeywords(profile.jobAlertKeywords ?? []);
    }
  }, [profile]);

  const handleSave = () => {
    updateProfile(
      {
        data: {
          name,
          title: title || null,
          bio: bio || null,
          location: location || null,
          skills,
          jobAlertsEnabled: alertsEnabled,
          jobAlertKeywords: alertKeywords,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["getProfile"] });
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          setIsEditing(false);
        },
        onError: () => Alert.alert("Error", "Failed to save profile"),
      }
    );
  };

  const handleToggleAlerts = async (value: boolean) => {
    if (value) {
      const granted = await requestNotificationPermissions();
      if (!granted) {
        Alert.alert(
          "Notifications Required",
          "Please enable notifications in your device settings to receive job alerts.",
          [{ text: "OK" }]
        );
        return;
      }
    }
    setAlertsEnabled(value);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    updateProfile(
      {
        data: {
          name: name || profile?.name || "User",
          title: title || null,
          bio: bio || null,
          location: location || null,
          skills,
          jobAlertsEnabled: value,
          jobAlertKeywords: alertKeywords,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["getProfile"] });
          if (value) {
            clearSeenJobs();
          }
        },
      }
    );
  };

  const addSkill = () => {
    const s = newSkill.trim();
    if (s && !skills.includes(s)) {
      setSkills([...skills, s]);
      setNewSkill("");
    }
  };

  const addKeyword = () => {
    const k = newKeyword.trim();
    if (k && !alertKeywords.includes(k)) {
      setAlertKeywords([...alertKeywords, k]);
      setNewKeyword("");
    }
  };

  const webTopPad = Platform.OS === "web" ? 67 : 0;
  const webBottomPad = Platform.OS === "web" ? 34 : 0;

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <Feather name="loader" size={24} color={colors.mutedForeground} />
        </View>
      </View>
    );
  }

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
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <Text style={[styles.title, { color: colors.foreground }]}>Profile</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={() => (isEditing ? handleSave() : setIsEditing(true))}
              style={[
                styles.editBtn,
                {
                  backgroundColor: isEditing ? colors.primary : colors.card,
                  borderColor: isEditing ? colors.primary : colors.border,
                },
              ]}
              disabled={isPending}
            >
              <Text
                style={[
                  styles.editBtnText,
                  { color: isEditing ? "#FFFFFF" : colors.mutedForeground },
                ]}
              >
                {isPending ? "Saving..." : isEditing ? "Save" : "Edit"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSignOut}
              style={[styles.iconBtn, { backgroundColor: colors.destructive + "15", borderColor: colors.destructive }]}
            >
              <Feather name="log-out" size={18} color={colors.destructive} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Avatar + Info Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarOuterCircle}>
            {/* Avatar image or initials */}
            <View style={styles.avatarImageCircle}>
              <Text style={styles.avatarText}>
                {(profile?.name ?? "U").substring(0, 2).toUpperCase()}
              </Text>
            </View>
          </View>
          <View style={styles.profileInfoBlock}>
            <Text style={styles.profileName}>{profile?.name ?? ""}</Text>
            <Text style={styles.profileTitle}>{profile?.title ?? "Add your title"}</Text>
            <Text style={styles.profileLocation}>{profile?.location ?? "City, Country"}</Text>
            <View style={styles.optimizedBadge}>
              <Feather name="zap" size={12} color={colors.primary} />
              <Text style={[styles.optimizedText, { color: colors.primary }]}>AI OPTIMIZED</Text>
            </View>
          </View>
        </View>

        {/* Professional Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Professional Summary</Text>
          <Text style={styles.summaryText}>{profile?.bio ?? "Add a short bio to stand out to employers"}</Text>
        </View>

        {/* Skills Section */}
        <View style={styles.skillsCard}>
          <Text style={styles.skillsTitle}>Top Skills</Text>
          <View style={styles.skillsWrap}>
            {(profile?.skills ?? []).map((skill, i) => (
              <View
                key={skill}
                style={[styles.skillBadge, { backgroundColor: i % 2 === 0 ? colors.secondary + "22" : colors.primary + "22" }]}
              >
                <Text style={[styles.skillBadgeText, { color: i % 2 === 0 ? colors.secondary : colors.primary }]}>{skill}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Uploaded Documents Section */}
        <View style={styles.docsCard}>
          <Text style={styles.docsTitle}>Uploaded Documents</Text>
          <View style={styles.docsList}>
            <View style={styles.docItem}>
              <Feather name="file-text" size={18} color={colors.primary} />
              <Text style={styles.docName}>Resume.pdf</Text>
              <TouchableOpacity style={styles.docAction}><Feather name="download" size={16} color={colors.primary} /></TouchableOpacity>
            </View>
            <View style={styles.docItem}>
              <Feather name="file" size={18} color={colors.secondary} />
              <Text style={styles.docName}>CoverLetter.docx</Text>
              <TouchableOpacity style={styles.docAction}><Feather name="download" size={16} color={colors.secondary} /></TouchableOpacity>
            </View>
            <TouchableOpacity style={styles.uploadDropArea}>
              <Feather name="upload" size={18} color={colors.mutedForeground} />
              <Text style={styles.uploadText}>Drop file here or click to upload</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  title: { fontSize: 24, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  headerActions: { flexDirection: "row", gap: 8 },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  editBtn: {
    paddingHorizontal: 14,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  editBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  avatarCard: {
    borderRadius: 16,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginBottom: 12,
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#FFFFFF" },
  avatarName: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#FFFFFF" },
  avatarTitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.75)",
    marginTop: 3,
  },
  editInput: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
    borderBottomWidth: 1,
    paddingBottom: 4,
  },
  editInputSm: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    borderBottomWidth: 1,
    paddingBottom: 3,
    marginTop: 4,
  },
  section: { borderRadius: 14, borderWidth: 1, padding: 16 },
  sectionTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 12 },
  fieldRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    paddingVertical: 8,
  },
  fieldLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  fieldValue: { fontSize: 14, fontFamily: "Inter_500Medium", marginTop: 2 },
  fieldInput: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    borderBottomWidth: 1,
    paddingBottom: 3,
    marginTop: 2,
  },
  bioText: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
  bioInput: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    lineHeight: 22,
    minHeight: 80,
  },
  skillsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  addSkillRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  skillInput: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  addSkillBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  // Job alerts
  alertsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 0,
  },
  alertsLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  alertsIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  alertsSubtext: { fontSize: 11, fontFamily: "Inter_400Regular" },
  keywordsSection: { marginTop: 16, paddingTop: 16, borderTopWidth: 1 },
  keywordsLabel: { fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 10 },
  keywordChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  keywordText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  saveKeywordsBtn: {
    marginTop: 12,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  saveKeywordsBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  toolRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  toolIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  toolLabel: { flex: 1, fontSize: 14, fontFamily: "Inter_500Medium" },
  signOutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderWidth: 1,
    borderRadius: 12,
    marginTop: 20,
  },
  signOutText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
});
