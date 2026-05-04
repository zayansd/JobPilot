import * as Notifications from "expo-notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

const SEEN_JOBS_KEY = "jobpilot_seen_job_ids";
const LAST_CHECK_KEY = "jobpilot_last_alert_check";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowList: true,
  }),
});

export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === "granted") return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

export async function sendJobAlertNotification(
  jobTitle: string,
  company: string,
  count = 1
): Promise<void> {
  if (Platform.OS === "web") return;
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: count > 1 ? `${count} New Job Matches! 🎯` : "New Job Match! 🎯",
        body:
          count > 1
            ? `${count} new jobs match your profile, including ${jobTitle} at ${company}`
            : `${jobTitle} at ${company} matches your skills`,
        data: { type: "job_alert" },
      },
      trigger: null,
    });
  } catch (err) {
    console.warn("Notification error:", err);
  }
}

export async function checkForNewJobAlerts(
  userSkills: string[],
  keywords: string[],
  baseUrl: string
): Promise<number> {
  try {
    const lastCheck = await AsyncStorage.getItem(LAST_CHECK_KEY);
    const seenRaw = await AsyncStorage.getItem(SEEN_JOBS_KEY);
    const seenIds = new Set<string>(seenRaw ? JSON.parse(seenRaw) : []);

    const now = Date.now();
    if (lastCheck && now - Number(lastCheck) < 30 * 60 * 1000) return 0;

    const searchTerm =
      keywords.length > 0
        ? keywords[0]
        : userSkills.length > 0
        ? userSkills[0]
        : "software";

    const res = await fetch(
      `${baseUrl}/api/jobs?query=${encodeURIComponent(searchTerm!)}&limit=20`,
      { signal: AbortSignal.timeout(8000) }
    );
    if (!res.ok) return 0;

    const data = (await res.json()) as { jobs: Array<{ id: string; title: string; company: string }> };
    const newJobs = data.jobs.filter((j) => !seenIds.has(j.id));

    if (newJobs.length > 0) {
      const first = newJobs[0]!;
      await sendJobAlertNotification(first.title, first.company, newJobs.length);
      newJobs.forEach((j) => seenIds.add(j.id));
      await AsyncStorage.setItem(SEEN_JOBS_KEY, JSON.stringify([...seenIds]));
    }

    await AsyncStorage.setItem(LAST_CHECK_KEY, String(now));
    return newJobs.length;
  } catch (err) {
    console.warn("Job alert check failed:", err);
    return 0;
  }
}

export async function clearSeenJobs(): Promise<void> {
  await AsyncStorage.removeItem(SEEN_JOBS_KEY);
  await AsyncStorage.removeItem(LAST_CHECK_KEY);
}
