package com.hajimi.memo;

import android.content.Context;
import android.content.SharedPreferences;
import org.json.JSONArray;

final class AlarmStore {
    private static final String PREF = "hajimi_alarms";
    private static final String KEY_REMINDERS = "reminders";
    private static final String KEY_SCHEDULED = "scheduled";
    private static final String KEY_RINGTONE = "custom_ringtone";
    private static final String KEY_FIRED = "fired";

    private AlarmStore() {}

    static SharedPreferences prefs(Context context) {
        return context.getApplicationContext().getSharedPreferences(PREF, Context.MODE_PRIVATE);
    }

    static void saveReminders(Context context, JSONArray reminders) {
        prefs(context).edit().putString(KEY_REMINDERS, reminders == null ? "[]" : reminders.toString()).apply();
    }

    static JSONArray loadReminders(Context context) {
        try {
            return new JSONArray(prefs(context).getString(KEY_REMINDERS, "[]"));
        } catch (Exception e) {
            return new JSONArray();
        }
    }

    static void saveScheduled(Context context, JSONArray ids) {
        prefs(context).edit().putString(KEY_SCHEDULED, ids == null ? "[]" : ids.toString()).apply();
    }

    static JSONArray loadScheduled(Context context) {
        try {
            return new JSONArray(prefs(context).getString(KEY_SCHEDULED, "[]"));
        } catch (Exception e) {
            return new JSONArray();
        }
    }

    static void saveCustomRingtone(Context context, String dataUrl) {
        prefs(context).edit().putString(KEY_RINGTONE, dataUrl == null ? "" : dataUrl).apply();
    }

    static String getCustomRingtone(Context context) {
        return prefs(context).getString(KEY_RINGTONE, "");
    }

    static boolean isFired(Context context, String key) {
        try {
            JSONArray arr = new JSONArray(prefs(context).getString(KEY_FIRED, "[]"));
            for (int i = 0; i < arr.length(); i++) {
                if (key.equals(arr.optString(i))) return true;
            }
        } catch (Exception e) {}
        return false;
    }

    static void markFired(Context context, String key) {
        try {
            JSONArray arr = new JSONArray(prefs(context).getString(KEY_FIRED, "[]"));
            JSONArray next = new JSONArray();
            for (int i = 0; i < arr.length(); i++) {
                String item = arr.optString(i);
                if (!key.equals(item) && !item.startsWith(key.split("@", 2)[0] + "@")) {
                    next.put(item);
                }
            }
            next.put(key);
            while (next.length() > 200) {
                JSONArray trimmed = new JSONArray();
                for (int i = 1; i < next.length(); i++) trimmed.put(next.opt(i));
                next = trimmed;
            }
            prefs(context).edit().putString(KEY_FIRED, next.toString()).apply();
        } catch (Exception e) {
            prefs(context).edit().putString(KEY_FIRED, "[" + org.json.JSONObject.quote(key) + "]").apply();
        }
    }
}
