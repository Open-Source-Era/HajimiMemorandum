package com.hajimi.memo;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.text.TextUtils;
import org.json.JSONArray;
import org.json.JSONObject;

final class AlarmScheduler {
    static final String EXTRA_ID = "hajimi_id";
    static final String EXTRA_TEXT = "hajimi_text";
    static final String EXTRA_EMOJI = "hajimi_emoji";
    static final String EXTRA_AT = "hajimi_at";
    static final String EXTRA_VIBRATE = "hajimi_vibrate";
    static final String EXTRA_RINGTONE = "hajimi_ringtone";
    static final String EXTRA_TONE = "hajimi_tone";

    private AlarmScheduler() {}

    static void sync(Context context, JSONArray reminders, JSONObject ringtone) {
        if (ringtone != null && ringtone.has("data")) {
            AlarmStore.saveCustomRingtone(context, ringtone.optString("data", ""));
        }
        JSONArray safe = reminders == null ? new JSONArray() : reminders;
        AlarmStore.saveReminders(context, safe);
        cancelAll(context);
        rescheduleStored(context);
    }

    static void cancelAll(Context context) {
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        JSONArray scheduled = AlarmStore.loadScheduled(context);
        for (int i = 0; i < scheduled.length(); i++) {
            String id = scheduled.optString(i);
            if (!TextUtils.isEmpty(id)) {
                am.cancel(pending(context, id));
            }
        }
        AlarmStore.saveScheduled(context, new JSONArray());
    }

    static void rescheduleStored(Context context) {
        JSONArray reminders = AlarmStore.loadReminders(context);
        JSONArray scheduled = new JSONArray();
        long now = System.currentTimeMillis();
        for (int i = 0; i < reminders.length(); i++) {
            JSONObject r = reminders.optJSONObject(i);
            if (r == null) continue;
            String id = r.optString("id", "");
            long at = r.optLong("at", 0L);
            if (TextUtils.isEmpty(id) || at <= 0) continue;
            if (AlarmStore.isFired(context, id + "@" + at)) continue;
            schedule(context, r, Math.max(at, now + 200));
            scheduled.put(id);
        }
        AlarmStore.saveScheduled(context, scheduled);
    }

    private static PendingIntent pending(Context context, String id) {
        Intent intent = new Intent(context, AlarmReceiver.class);
        intent.setAction("com.hajimi.memo.ALARM_" + id);
        return PendingIntent.getBroadcast(context, id.hashCode(), intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static PendingIntent pending(Context context, JSONObject r) {
        String id = r.optString("id", "");
        Intent intent = new Intent(context, AlarmReceiver.class);
        intent.setAction("com.hajimi.memo.ALARM_" + id);
        intent.putExtra(EXTRA_ID, id);
        intent.putExtra(EXTRA_TEXT, r.optString("text", ""));
        intent.putExtra(EXTRA_EMOJI, r.optString("emoji", "🌸"));
        intent.putExtra(EXTRA_AT, r.optLong("at", 0L));
        intent.putExtra(EXTRA_VIBRATE, r.optBoolean("vibrate", true));
        intent.putExtra(EXTRA_RINGTONE, r.optBoolean("ringtone", true));
        intent.putExtra(EXTRA_TONE, r.optString("tone", "builtin"));
        return PendingIntent.getBroadcast(context, id.hashCode(), intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void schedule(Context context, JSONObject r, long triggerAtMillis) {
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        PendingIntent pi = pending(context, r);
        try {
            AlarmManager.AlarmClockInfo info = new AlarmManager.AlarmClockInfo(triggerAtMillis, pi);
            am.setAlarmClock(info, pi);
        } catch (SecurityException e) {
            try {
                am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMillis, pi);
            } catch (SecurityException ignored) {}
        }
    }
}
