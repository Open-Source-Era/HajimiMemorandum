package com.hajimi.memo;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

public class AlarmReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null) return;
        String id = intent.getStringExtra(AlarmScheduler.EXTRA_ID);
        if (id == null || id.isEmpty()) return;
        long at = intent.getLongExtra(AlarmScheduler.EXTRA_AT, 0L);
        AlarmStore.markFired(context, id + "@" + at);

        Intent service = new Intent(context, AlarmRingingService.class);
        service.putExtras(intent);
        if (Build.VERSION.SDK_INT >= 26) {
            context.startForegroundService(service);
        } else {
            context.startService(service);
        }
    }
}
