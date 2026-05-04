import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, useColorScheme } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  salary?: string | null;
  type: string;
  remote: boolean;
  skills: string[];
  postedAt: string;
  saved: boolean;
  matchScore?: number | null;
}

interface JobCardProps {
  job: Job;
  onPress: () => void;
  onSave: () => void;
  compact?: boolean;
}

export function JobCard({ job, onPress, onSave, compact = false }: JobCardProps) {
  const colors = useColors();
  const isDark = useColorScheme() === "dark";

  const typeColor = job.remote
    ? colors.secondary
    : job.type === "contract"
    ? colors.warning
    : colors.primary;

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={styles.header}>
        <View style={[styles.logoBox, { backgroundColor: colors.accent }]}>
          <Text style={[styles.logoText, { color: colors.primary }]}>
            {job.company.substring(0, 2).toUpperCase()}
          </Text>
        </View>
        <View style={styles.titleArea}>
          <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={1}>
            {job.title}
          </Text>
          <Text style={[styles.company, { color: colors.mutedForeground }]} numberOfLines={1}>
            {job.company}
          </Text>
        </View>
        <TouchableOpacity onPress={onSave} style={styles.saveBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Feather
            name={job.saved ? "bookmark" : "bookmark"}
            size={18}
            color={job.saved ? colors.primary : colors.mutedForeground}
            style={{ opacity: job.saved ? 1 : 0.5 }}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.meta}>
        <View style={styles.metaItem}>
          <Feather name="map-pin" size={12} color={colors.mutedForeground} />
          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{job.location}</Text>
        </View>
        {job.salary && (
          <View style={styles.metaItem}>
            <Feather name="dollar-sign" size={12} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{job.salary}</Text>
          </View>
        )}
      </View>

      {!compact && (
        <View style={styles.skills}>
          {job.skills.slice(0, 3).map((skill) => (
            <View key={skill} style={[styles.skillChip, { backgroundColor: colors.accent }]}>
              <Text style={[styles.skillText, { color: colors.accentForeground }]}>{skill}</Text>
            </View>
          ))}
        </View>
      )}

      <View style={styles.footer}>
        <View style={[styles.typeBadge, { backgroundColor: typeColor + "20" }]}>
          <Text style={[styles.typeText, { color: typeColor }]}>
            {job.remote ? "Remote" : job.type}
          </Text>
        </View>
        <View style={styles.footerRight}>
          {job.matchScore != null && (
            <View style={[styles.matchBadge, { backgroundColor: colors.success + "20" }]}>
              <Text style={[styles.matchText, { color: colors.success }]}>
                {job.matchScore}% match
              </Text>
            </View>
          )}
          <Text style={[styles.postedAt, { color: colors.mutedForeground }]}>{job.postedAt}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  logoBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  logoText: {
    fontSize: 15,
    fontWeight: "700" as const,
    fontFamily: "Inter_700Bold",
  },
  titleArea: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 2,
  },
  company: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  saveBtn: {
    padding: 4,
  },
  meta: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 10,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  skills: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 10,
  },
  skillChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  skillText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  typeText: {
    fontSize: 11,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
    textTransform: "capitalize",
  },
  footerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  matchBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  matchText: {
    fontSize: 11,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
  },
  postedAt: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
});
