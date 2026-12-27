package com.hajimi.memo;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.media.Ringtone;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.PowerManager;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.text.TextUtils;
import android.util.Base64;

import java.io.File;
import java.io.FileOutputStream;

public class AlarmRingingService extends Service {
    private static final int NOTIFICATION_ID = 1001;
    private static final String CHANNEL_ID = "hajimi_alarm";

    private PowerManager.WakeLock wakeLock;
    private MediaPlayer mediaPlayer;
    private Ringtone ringtone;
    private boolean vibrating = false;
    private final Handler stopHandler = new Handler();

    static void createChannel(Context context) {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;
            NotificationChannel channel = new NotificationChannel(CHANNEL_ID, "闹钟提醒", NotificationManager.IMPORTANCE_HIGH);
            channel.setDescription("哈吉米备忘录的闹钟提醒");
            channel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            channel.enableVibration(false);
            channel.setSound(null, null);
            nm.createNotificationChannel(channel);
        }
    }

    @Override
    public void onCreate() {
        super.onCreate();
        createChannel(this);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent == null) {
            stopSelf();
            return START_NOT_STICKY;
        }
        String id = intent.getStringExtra(AlarmScheduler.EXTRA_ID);
        String text = intent.getStringExtra(AlarmScheduler.EXTRA_TEXT);
        String emoji = intent.getStringExtra(AlarmScheduler.EXTRA_EMOJI);
        boolean vibrate = intent.getBooleanExtra(AlarmScheduler.EXTRA_VIBRATE, true);
        boolean ringtoneOn = intent.getBooleanExtra(AlarmScheduler.EXTRA_RINGTONE, true);
        String tone = intent.getStringExtra(AlarmScheduler.EXTRA_TONE);

        stopEffects();

        Intent alarmIntent = new Intent(this, AlarmAlarmActivity.class);
        alarmIntent.putExtras(intent);
        alarmIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pendingIntent = PendingIntent.getActivity(this, NOTIFICATION_ID, alarmIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        Notification.Builder builder;
        if (Build.VERSION.SDK_INT >= 26) {
            builder = new Notification.Builder(this, CHANNEL_ID);
        } else {
            builder = new Notification.Builder(this);
        }
        builder.setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle((TextUtils.isEmpty(emoji) ? "🌸" : emoji) + " 哈吉米备忘录提醒")
                .setContentText(TextUtils.isEmpty(text) ? "该做这件事啦" : text)
                .setCategory(Notification.CATEGORY_ALARM)
                .setPriority(Notification.PRIORITY_MAX)
                .setOngoing(true)
                .setAutoCancel(false)
                .setVisibility(Notification.VISIBILITY_PUBLIC)
                .setContentIntent(pendingIntent)
                .setFullScreenIntent(pendingIntent, true);
        try {
            startForeground(NOTIFICATION_ID, builder.build());
        } catch (Exception e) {
            stopSelf();
            return START_NOT_STICKY;
        }

        PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
        if (pm != null) {
            wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "hajimi:alarm");
            try {
                wakeLock.acquire(70000);
            } catch (Exception e) {}
        }

        if (ringtoneOn) {
            boolean played = false;
            if ("custom".equals(tone)) {
                played = playCustomTone(AlarmStore.getCustomRingtone(this));
            }
            if (!played) playDefaultAlarmTone();
        }
        if (vibrate) startVibration();

        if (id != null && !id.isEmpty()) {
            MainActivity.notifyReminderTriggered(id);
        }

        stopHandler.removeCallbacksAndMessages(null);
        stopHandler.postDelayed(new Runnable() {
            @Override public void run() { stopSelf(); }
        }, 70000);
        return START_NOT_STICKY;
    }

    private boolean playCustomTone(String dataUrl) {
        if (TextUtils.isEmpty(dataUrl)) return false;
        try {
            String[] parts = dataUrl.split(",", 2);
            if (parts.length < 2) return false;
            byte[] bytes = Base64.decode(parts[1].replaceAll("\\s", ""), Base64.DEFAULT);
            File file = new File(getCacheDir(), "hajimi_custom_ringtone.bin");
            FileOutputStream out = new FileOutputStream(file);
            try {
                out.write(bytes);
            } finally {
                out.close();
            }
            mediaPlayer = new MediaPlayer();
            mediaPlayer.setAudioAttributes(new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                    .build());
            mediaPlayer.setDataSource(file.getAbsolutePath());
            mediaPlayer.setLooping(true);
            mediaPlayer.prepare();
            mediaPlayer.start();
            return true;
        } catch (Exception e) {
            stopCustomTone();
            return false;
        }
    }

    private void playDefaultAlarmTone() {
        try {
            Uri uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
            if (uri == null) uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
            if (uri == null) return;
            ringtone = RingtoneManager.getRingtone(this, uri);
            if (ringtone == null) return;
            if (Build.VERSION.SDK_INT >= 28) {
                ringtone.setLooping(true);
            }
            ringtone.play();
        } catch (Exception e) {}
    }

    private void startVibration() {
        try {
            Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (v == null || !v.hasVibrator()) return;
            long[] pattern = {400, 250, 400, 250, 400, 1000};
            if (Build.VERSION.SDK_INT >= 26) {
                v.vibrate(VibrationEffect.createWaveform(pattern, 0));
            } else {
                v.vibrate(pattern, 0);
            }
            vibrating = true;
        } catch (Exception e) {}
    }

    private void stopCustomTone() {
        if (mediaPlayer != null) {
            try {
                if (mediaPlayer.isPlaying()) mediaPlayer.stop();
                mediaPlayer.release();
            } catch (Exception e) {}
            mediaPlayer = null;
        }
    }

    private void stopEffects() {
        stopCustomTone();
        if (ringtone != null) {
            try {
                if (ringtone.isPlaying()) ringtone.stop();
            } catch (Exception e) {}
            ringtone = null;
        }
        if (vibrating) {
            try {
                Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
                if (v != null) v.cancel();
            } catch (Exception e) {}
            vibrating = false;
        }
        if (wakeLock != null) {
            try {
                if (wakeLock.isHeld()) wakeLock.release();
            } catch (Exception e) {}
            wakeLock = null;
        }
    }

    @Override
    public void onDestroy() {
        stopHandler.removeCallbacksAndMessages(null);
        stopEffects();
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
