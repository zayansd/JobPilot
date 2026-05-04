import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useColors } from "@/hooks/useColors";

type Status = "applied" | "interview" | "offer" | "rejected";

const STATUS_LABELS: Record<Status, string> = {
  applied: "Applied",
  interview: "Interview",
  offer: "Offer",
  rejected: "Rejected",
};

interface StatusBadgeProps {
  status: Status;
  size?: "sm" | "md";
}

export function StatusBadge({ status, size = "md" }: StatusBadgeProps) {
  const colors = useColors();

  const colorMap: Record<Status, { bg: string; text: string }> = {
    applied: { bg: colors.primary + "20", text: colors.primary },
    interview: { bg: colors.warning + "20", text: colors.warning },
    offer: { bg: colors.success + "20", text: colors.success },
    rejected: { bg: colors.destructive + "20", text: colors.destructive },
  };

  const c = colorMap[status];
  const isSm = size === "sm";

  return (
    <View style={[styles.badge, { backgroundColor: c.bg }, isSm && styles.smBadge]}>
      <Text style={[styles.text, { color: c.text }, isSm && styles.smText]}>
        {STATUS_LABELS[status]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  smBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  text: {
    fontSize: 12,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
  },
  smText: {
    fontSize: 11,
  },
});
