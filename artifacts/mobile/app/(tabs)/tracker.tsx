import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Platform,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useGetApplications, useUpdateApplication, useDeleteApplication } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useColors } from "@/hooks/useColors";
import { StatusBadge } from "@/components/StatusBadge";

type AppStatus = "applied" | "interview" | "offer" | "rejected";
const STATUS_TABS: AppStatus[] = ["applied", "interview", "offer", "rejected"];

export default function TrackerScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<AppStatus | "all">("all");

  const { data: applications = [], isLoading } = useGetApplications();
  const { mutate: updateApp } = useUpdateApplication();
  const { mutate: deleteApp } = useDeleteApplication();

  const filtered = activeTab === "all"
    ? applications
    : applications.filter((a) => a.status === activeTab);

  const handleUpdateStatus = (id: string, status: AppStatus) => {
    updateApp(
      { id, data: { status } },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: ["getApplications"] }) }
    );
  };

  const handleDelete = (id: string) => {
    Alert.alert("Remove Application", "Remove this application from tracker?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => deleteApp({ id }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: ["getApplications"] }) }),
      },
    ]);
  };

  const webTopPad = Platform.OS === "web" ? 67 : 0;
  const webBottomPad = Platform.OS === "web" ? 34 : 0;

  const statusColors: Record<AppStatus, string> = {
    applied: colors.primary,
    interview: colors.warning,
    offer: colors.success,
    rejected: colors.destructive,
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + webTopPad + 16, backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Applications</Text>

        {/* Status summary */}
        <View style={styles.summary}>
          {STATUS_TABS.map((s) => {
            const count = applications.filter((a) => a.status === s).length;
            return (
              <TouchableOpacity
                key={s}
                style={[styles.summaryItem, { borderBottomWidth: activeTab === s ? 2 : 0, borderBottomColor: statusColors[s] }]}
                onPress={() => setActiveTab(activeTab === s ? "all" : s)}
              >
                <Text style={[styles.summaryCount, { color: statusColors[s] }]}>{count}</Text>
                <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <Feather name="loader" size={24} color={colors.mutedForeground} />
        </View>
      ) : filtered.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Animated.View entering={FadeInDown.duration(500)} style={styles.empty}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.accent }]}>
              <Feather name="clipboard" size={32} color={colors.primary} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              {activeTab === "all" ? "No applications yet" : `No ${activeTab} applications`}
            </Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              {activeTab === "all"
                ? "Apply to jobs and they'll appear here"
                : `Applications with "${activeTab}" status will appear here`}
            </Text>
            {activeTab !== "all" && (
              <TouchableOpacity onPress={() => setActiveTab("all")} style={[styles.viewAllBtn, { borderColor: colors.border }]}>
                <Text style={[{ color: colors.primary, fontFamily: "Inter_500Medium", fontSize: 14 }]}>View all</Text>
              </TouchableOpacity>
            )}
          </Animated.View>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + webBottomPad + 90 }]}
          showsVerticalScrollIndicator={false}
          renderItem={({ item, index }) => (
            <Animated.View entering={FadeInDown.delay(index * 50).duration(400)}>
              <View style={[styles.appCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.appHeader}>
                  <View style={[styles.appLogo, { backgroundColor: colors.accent }]}>
                    <Text style={[styles.appLogoText, { color: colors.primary }]}>
                      {item.company.substring(0, 2).toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.appInfo}>
                    <Text style={[styles.appTitle, { color: colors.foreground }]} numberOfLines={1}>
                      {item.jobTitle}
                    </Text>
                    <Text style={[styles.appCompany, { color: colors.mutedForeground }]}>{item.company}</Text>
                  </View>
                  <TouchableOpacity onPress={() => handleDelete(item.id)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <Feather name="trash-2" size={16} color={colors.mutedForeground} />
                  </TouchableOpacity>
                </View>

                <View style={styles.appMeta}>
                  <Feather name="map-pin" size={12} color={colors.mutedForeground} />
                  <Text style={[styles.appMetaText, { color: colors.mutedForeground }]}>{item.location}</Text>
                  <Text style={[styles.appDot, { color: colors.mutedForeground }]}>·</Text>
                  <Feather name="calendar" size={12} color={colors.mutedForeground} />
                  <Text style={[styles.appMetaText, { color: colors.mutedForeground }]}>
                    {new Date(item.appliedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </Text>
                </View>

                <View style={styles.appFooter}>
                  <StatusBadge status={item.status as AppStatus} />
                  <View style={styles.statusActions}>
                    {(["applied", "interview", "offer", "rejected"] as AppStatus[])
                      .filter((s) => s !== item.status)
                      .slice(0, 2)
                      .map((s) => (
                        <TouchableOpacity
                          key={s}
                          style={[styles.actionBtn, { borderColor: statusColors[s] }]}
                          onPress={() => handleUpdateStatus(item.id, s)}
                        >
                          <Text style={[styles.actionText, { color: statusColors[s] }]}>
                            {s === "interview" ? "→ Interview" : s === "offer" ? "→ Offer" : s === "rejected" ? "Rejected" : s}
                          </Text>
                        </TouchableOpacity>
                      ))}
                  </View>
                </View>
              </View>
            </Animated.View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 1 },
  title: { fontSize: 24, fontFamily: "Inter_700Bold", letterSpacing: -0.5, marginBottom: 16 },
  summary: { flexDirection: "row", justifyContent: "space-around" },
  summaryItem: { alignItems: "center", paddingBottom: 8, flex: 1 },
  summaryCount: { fontSize: 20, fontFamily: "Inter_700Bold" },
  summaryLabel: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyContainer: { flex: 1, alignItems: "center", justifyContent: "center" },
  empty: { alignItems: "center", paddingHorizontal: 40, gap: 12 },
  emptyIcon: { width: 72, height: 72, borderRadius: 20, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", textAlign: "center" },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
  viewAllBtn: { marginTop: 8, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10, borderWidth: 1 },
  list: { paddingHorizontal: 20, paddingTop: 16 },
  appCard: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 12 },
  appHeader: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  appLogo: { width: 42, height: 42, borderRadius: 10, alignItems: "center", justifyContent: "center", marginRight: 12 },
  appLogoText: { fontSize: 14, fontFamily: "Inter_700Bold" },
  appInfo: { flex: 1 },
  appTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
  appCompany: { fontSize: 12, fontFamily: "Inter_400Regular" },
  appMeta: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 12 },
  appMetaText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  appDot: { marginHorizontal: 2 },
  appFooter: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  statusActions: { flexDirection: "row", gap: 8 },
  actionBtn: { borderRadius: 7, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 4 },
  actionText: { fontSize: 11, fontFamily: "Inter_500Medium" },
});
