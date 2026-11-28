import { refreshFeeds } from "@/lib/refresh";

const REFRESH_ALARM = "refresh-feeds";
const REFRESH_MINUTES = 15;

async function ensureAlarm(): Promise<void> {
  if (await browser.alarms.get(REFRESH_ALARM)) return;
  await browser.alarms.create(REFRESH_ALARM, { periodInMinutes: REFRESH_MINUTES });
}

export default defineBackground(() => {
  browser.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === REFRESH_ALARM) return refreshFeeds();
  });
  browser.permissions.onAdded.addListener(() => void refreshFeeds());
  void ensureAlarm();
});
