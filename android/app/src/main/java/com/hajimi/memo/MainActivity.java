package com.hajimi.memo;

import android.Manifest;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import androidx.core.content.ContextCompat;
import com.getcapacitor.BridgeActivity;
import org.json.JSONObject;

public class MainActivity extends BridgeActivity {
    static MainActivity instance;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(HajimiNativePlugin.class);
        super.onCreate(savedInstanceState);
        instance = this;
        AlarmRingingService.createChannel(this);
        AlarmScheduler.rescheduleStored(this);

        if (Build.VERSION.SDK_INT >= 33
                && ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS)
                    != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 2001);
        }
    }

    @Override
    public void onDestroy() {
        if (instance == this) instance = null;
        super.onDestroy();
    }

    static void notifyReminderTriggered(String id) {
        runJs("window.HajimiReminderTriggered([" + JSONObject.quote(id) + "])");
    }

    static void runJs(final String script) {
        MainActivity activity = instance;
        if (activity == null) return;
        activity.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                try {
                    activity.getBridge().getWebView().evaluateJavascript(script, null);
                } catch (Exception e) {}
            }
        });
    }
}
