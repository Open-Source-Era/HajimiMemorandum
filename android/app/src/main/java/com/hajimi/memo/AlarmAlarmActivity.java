package com.hajimi.memo;

import android.app.Activity;
import android.app.KeyguardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.os.Build;
import android.os.Bundle;
import android.text.TextUtils;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import org.json.JSONObject;

public class AlarmAlarmActivity extends Activity {
    private String currentId = "";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (Build.VERSION.SDK_INT >= 27) {
            setShowWhenLocked(true);
            setTurnScreenOn(true);
            KeyguardManager km = (KeyguardManager) getSystemService(Context.KEYGUARD_SERVICE);
            if (km != null) km.requestDismissKeyguard(this, null);
        } else {
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED
                    | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON
                    | WindowManager.LayoutParams.FLAG_DISMISS_KEYGUARD);
        }
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        render(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        render(intent);
    }

    private void render(Intent intent) {
        if (intent == null) return;
        currentId = intent.getStringExtra(AlarmScheduler.EXTRA_ID) == null
                ? "" : intent.getStringExtra(AlarmScheduler.EXTRA_ID);
        String text = intent.getStringExtra(AlarmScheduler.EXTRA_TEXT);
        String emoji = intent.getStringExtra(AlarmScheduler.EXTRA_EMOJI);

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER);
        root.setPadding(56, 80, 56, 80);
        root.setBackgroundColor(Color.parseColor("#FFF3F7"));

        TextView icon = new TextView(this);
        icon.setText(TextUtils.isEmpty(emoji) ? "⏰" : emoji);
        icon.setTextSize(64);
        icon.setGravity(Gravity.CENTER);
        root.addView(icon);

        TextView title = new TextView(this);
        title.setText("哈吉米备忘录提醒");
        title.setTextSize(24);
        title.setTypeface(null, Typeface.BOLD);
        title.setTextColor(Color.parseColor("#D81B60"));
        title.setGravity(Gravity.CENTER);
        title.setPadding(0, 16, 0, 20);
        root.addView(title);

        TextView body = new TextView(this);
        body.setText(TextUtils.isEmpty(text) ? "该做这件事啦" : text);
        body.setTextSize(22);
        body.setTextColor(Color.parseColor("#333333"));
        body.setGravity(Gravity.CENTER);
        body.setPadding(0, 0, 0, 48);
        root.addView(body);

        LinearLayout actions = new LinearLayout(this);
        actions.setOrientation(LinearLayout.HORIZONTAL);
        actions.setGravity(Gravity.CENTER);

        Button ok = new Button(this);
        ok.setText("知道了");
        ok.setBackgroundColor(Color.parseColor("#FF8FAB"));
        ok.setTextColor(Color.WHITE);
        ok.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { dismiss(); }
        });
        actions.addView(ok, new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f));

        Button done = new Button(this);
        done.setText("标记完成");
        done.setBackgroundColor(Color.parseColor("#D81B60"));
        done.setTextColor(Color.WHITE);
        done.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) {
                if (!TextUtils.isEmpty(currentId)) {
                    MainActivity.runJs("window.HajimiReminderTriggered([" + JSONObject.quote(currentId) + "]);"
                            + "var b=document.getElementById('remindModalDone'); if(b) b.click();");
                }
                dismiss();
            }
        });
        LinearLayout.LayoutParams doneParams = new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f);
        doneParams.setMargins(24, 0, 0, 0);
        actions.addView(done, doneParams);

        root.addView(actions, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT));
        setContentView(root);
    }

    private void dismiss() {
        stopService(new Intent(this, AlarmRingingService.class));
        finish();
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
    }
}
