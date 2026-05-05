import { Redirect } from "expo-router";
import React from "react";
import { View, ActivityIndicator } from "react-native";
import { useAuthStore } from "@/store/authStore";
import { useColors } from "@/hooks/useColors";

export default function Index() {
  const { user, isOnboarded, isLoading } = useAuthStore();
  const colors = useColors();

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  if (!user) {
    return <Redirect href="/(onboarding)/welcome" />;
  }

  if (!isOnboarded) {
    return <Redirect href="/(onboarding)/career-field" />;
  }

  return <Redirect href="/(tabs)" />;
}
