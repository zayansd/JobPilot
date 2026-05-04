import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";

interface SkillChipProps {
  skill: string;
  onRemove?: () => void;
  variant?: "default" | "outline";
}

export function SkillChip({ skill, onRemove, variant = "default" }: SkillChipProps) {
  const colors = useColors();

  return (
    <View
      style={[
        styles.chip,
        variant === "default"
          ? { backgroundColor: colors.accent }
          : { backgroundColor: "transparent", borderWidth: 1, borderColor: colors.border },
      ]}
    >
      <Text
        style={[
          styles.text,
          { color: variant === "default" ? colors.accentForeground : colors.mutedForeground },
        ]}
      >
        {skill}
      </Text>
      {onRemove && (
        <TouchableOpacity onPress={onRemove} hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}>
          <Feather name="x" size={12} color={colors.mutedForeground} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    gap: 4,
  },
  text: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
});
