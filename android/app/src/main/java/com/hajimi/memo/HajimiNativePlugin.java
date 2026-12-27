package com.hajimi.memo;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONArray;

@CapacitorPlugin(name = "HajimiNative")
public class HajimiNativePlugin extends Plugin {
    @PluginMethod
    public void syncReminders(PluginCall call) {
        JSONArray reminders = call.getArray("reminders");
        JSObject ringtone = call.getObject("ringtone");
        AlarmScheduler.sync(getContext(), reminders, ringtone);
        call.resolve();
    }

    @PluginMethod
    public void setCustomRingtone(PluginCall call) {
        String dataUrl = call.getString("dataUrl");
        AlarmStore.saveCustomRingtone(getContext(), dataUrl);
        call.resolve();
    }
}
