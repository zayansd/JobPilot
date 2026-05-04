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

  const { data: profile, isLoading } = useGetProfile();
  const { mutate: updateProfile, isPending } = useUpdateProfile();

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
              onPress={() => router.push("/settings")}
              style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <Feather name="settings" size={18} color={colors.mutedForeground} />
            </TouchableOpacity>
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
          </View>
        </View>

        {/* Avatar Card */}
        <LinearGradient
          colors={[colors.primary, colors.tertiary ?? "#7C3AED"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.avatarCard}
        >
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>
              {(profile?.name ?? "U").substring(0, 2).toUpperCase()}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            {isEditing ? (
              <TextInput
                style={[
                  styles.editInput,
                  { color: "#FFFFFF", borderBottomColor: "rgba(255,255,255,0.4)" },
                ]}
                value={name}
                onChangeText={setName}
                placeholder="Your name"
                placeholderTextColor="rgba(255,255,255,0.5)"
              />
            ) : (
              <Text style={styles.avatarName}>{profile?.name ?? ""}</Text>
            )}
            {isEditing ? (
              <TextInput
                style={[
                  styles.editInputSm,
                  {
                    color: "rgba(255,255,255,0.8)",
                    borderBottomColor: "rgba(255,255,255,0.3)",
                  },
                ]}
                value={title}
                onChangeText={setTitle}
                placeholder="Job title"
                placeholderTextColor="rgba(255,255,255,0.4)"
              />
            ) : (
              <Text style={styles.avatarTitle}>
                {profile?.title ?? "Add your title"}
              </Text>
            )}
          </View>
        </LinearGradient>

        {/* Info Fields */}
        <View
          style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          {[
            {
              icon: "map-pin",
              label: "Location",
              value: location,
              setValue: setLocation,
              placeholder: "City, Country",
            },
          ].map((field) => (
            <View key={field.label} style={styles.fieldRow}>
              <Feather name={field.icon as any} size={16} color={colors.mutedForeground} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>
                  {field.label}
                </Text>
                {isEditing ? (
                  <TextInput
                    style={[
                      styles.fieldInput,
                      { color: colors.foreground, borderBottomColor: colors.border },
                    ]}
                    value={field.value}
                    onChangeText={field.setValue}
                    placeholder={field.placeholder}
                    placeholderTextColor={colors.mutedForeground}
                  />
                ) : (
                  <Text style={[styles.fieldValue, { color: colors.foreground }]}>
                    {field.value || field.placeholder}
                  </Text>
                )}
              </View>
            </View>
          ))}
        </View>

        {/* Bio */}
        <View
          style={[
            styles.section,
            { backgroundColor: colors.card, borderColor: colors.border, marginTop: 12 },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>About</Text>
          {isEditing ? (
            <TextInput
              style={[
                styles.bioInput,
                { color: colors.foreground, borderColor: colors.border },
              ]}
              value={bio}
              onChangeText={setBio}
              placeholder="Tell companies about yourself..."
              placeholderTextColor={colors.mutedForeground}
              multiline
              numberOfLines={4}
            />
          ) : (
            <Text
              style={[
                styles.bioText,
                { color: profile?.bio ? colors.foreground : colors.mutedForeground },
              ]}
            >
              {profile?.bio ?? "Add a short bio to stand out to employers"}
            </Text>
          )}
        </View>

        {/* Skills */}
        <View
          style={[
            styles.section,
            { backgroundColor: colors.card, borderColor: colors.border, marginTop: 12 },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Skills</Text>
          <View style={styles.skillsWrap}>
            {skills.map((skill) => (
              <SkillChip
                key={skill}
                skill={skill}
                onRemove={
                  isEditing ? () => setSkills(skills.filter((s) => s !== skill)) : undefined
                }
              />
            ))}
          </View>
          {isEditing && (
            <View style={[styles.addSkillRow, { borderTopColor: colors.border }]}>
              <TextInput
                style={[
                  styles.skillInput,
                  { color: colors.foreground, borderColor: colors.border },
                ]}
                value={newSkill}
                onChangeText={setNewSkill}
                placeholder="Add a skill..."
                placeholderTextColor={colors.mutedForeground}
                onSubmitEditing={addSkill}
                returnKeyType="done"
              />
              <TouchableOpacity
                onPress={addSkill}
                style={[styles.addSkillBtn, { backgroundColor: colors.primary }]}
              >
                <Feather name="plus" size={16} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Job Alerts */}
        <View
          style={[
            styles.section,
            { backgroundColor: colors.card, borderColor: colors.border, marginTop: 12 },
          ]}
        >
          <View style={styles.alertsHeader}>
            <View style={styles.alertsLeft}>
              <View
                style={[
                  styles.alertsIcon,
                  { backgroundColor: colors.primary + "15" },
                ]}
              >
                <Feather name="bell" size={18} color={colors.primary} />
              </View>
              <View>
                <Text style={[styles.sectionTitle, { color: colors.foreground, marginBottom: 2 }]}>
                  Job Alerts
                </Text>
                <Text style={[styles.alertsSubtext, { color: colors.mutedForeground }]}>
                  {alertsEnabled ? "Notifying for new matches" : "Get notified for new jobs"}
                </Text>
              </View>
            </View>
            <Switch
              value={alertsEnabled}
              onValueChange={handleToggleAlerts}
              trackColor={{ false: colors.border, true: colors.primary + "80" }}
              thumbColor={alertsEnabled ? colors.primary : colors.mutedForeground}
            />
          </View>

          {alertsEnabled && (
            <View style={[styles.keywordsSection, { borderTopColor: colors.border }]}>
              <Text style={[styles.keywordsLabel, { color: colors.mutedForeground }]}>
                Alert keywords (defaults to your skills)
              </Text>
              <View style={styles.skillsWrap}>
                {alertKeywords.map((kw) => (
                  <TouchableOpacity
                    key={kw}
                    onPress={() =>
                      setAlertKeywords(alertKeywords.filter((k) => k !== kw))
                    }
                    style={[
                      styles.keywordChip,
                      { backgroundColor: colors.primary + "15", borderColor: colors.primary + "30" },
                    ]}
                  >
                    <Text style={[styles.keywordText, { color: colors.primary }]}>{kw}</Text>
                    <Feather name="x" size={11} color={colors.primary} />
                  </TouchableOpacity>
                ))}
              </View>
              <View style={[styles.addSkillRow, { borderTopColor: colors.border, marginTop: 10 }]}>
                <TextInput
                  style={[
                    styles.skillInput,
                    { color: colors.foreground, borderColor: colors.border },
                  ]}
                  value={newKeyword}
                  onChangeText={setNewKeyword}
                  placeholder="e.g. React, Remote, Senior..."
                  placeholderTextColor={colors.mutedForeground}
                  onSubmitEditing={addKeyword}
                  returnKeyType="done"
                />
                <TouchableOpacity
                  onPress={addKeyword}
                  style={[styles.addSkillBtn, { backgroundColor: colors.primary }]}
                >
                  <Feather name="plus" size={16} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
              {alertKeywords.length > 0 && (
                <TouchableOpacity
                  onPress={() => {
                    updateProfile({
                      data: {
                        name: name || profile?.name || "User",
                        skills,
                        jobAlertsEnabled: true,
                        jobAlertKeywords: alertKeywords,
                      },
                    });
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                  }}
                  style={[styles.saveKeywordsBtn, { backgroundColor: colors.primary }]}
                >
                  <Text style={styles.saveKeywordsBtnText}>Save Alert Keywords</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        {/* AI Tools shortcuts */}
        <View
          style={[
            styles.section,
            { backgroundColor: colors.card, borderColor: colors.border, marginTop: 12 },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>AI Career Tools</Text>
          {[
            {
              icon: "file-text",
              label: "Resume Analyzer",
              route: "/ai/resume-analyzer",
              color: colors.secondary,
            },
            {
              icon: "mic",
              label: "Interview Prep",
              route: "/ai/interview-prep",
              color: colors.tertiary ?? "#7C3AED",
            },
          ].map((tool) => (
            <TouchableOpacity
              key={tool.label}
              style={[styles.toolRow, { borderTopColor: colors.border }]}
              onPress={() => router.push(tool.route as any)}
            >
              <View style={[styles.toolIcon, { backgroundColor: tool.color + "18" }]}>
                <Feather name={tool.icon as any} size={18} color={tool.color} />
              </View>
              <Text style={[styles.toolLabel, { color: colors.foreground }]}>{tool.label}</Text>
              <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          ))}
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
});
