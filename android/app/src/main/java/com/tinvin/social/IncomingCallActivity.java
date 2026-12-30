package com.tinvin.social;

import android.app.Activity;
import android.app.KeyguardManager;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import com.google.androidbrowserhelper.trusted.LauncherActivity;

import java.lang.ref.WeakReference;

/** The full-screen "someone is calling" screen, shown over the lock screen. */
public class IncomingCallActivity extends Activity {
    static final String ANSWER = "com.tinvin.social.ANSWER";
    static final String DECLINE = "com.tinvin.social.DECLINE";
    private static WeakReference<IncomingCallActivity> shown = new WeakReference<>(null);
    private final Handler handler = new Handler(Looper.getMainLooper());

    static void close(String tag) {
        new Handler(Looper.getMainLooper()).post(() -> {
            IncomingCallActivity a = shown.get();
            if (a != null && tag.equals(a.getIntent().getStringExtra("tag"))) a.finish();
        });
    }

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        handle(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handle(intent);
    }

    private void handle(Intent i) {
        if (ANSWER.equals(i.getAction())) { answer(); return; }
        if (DECLINE.equals(i.getAction())) { stop(); return; }
        shown = new WeakReference<>(this);
        if (Build.VERSION.SDK_INT >= 27) {
            setShowWhenLocked(true);
            setTurnScreenOn(true);
        } else {
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
        }
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        setContentView(screen(i.getStringExtra("title"), i.getStringExtra("text")));
        handler.removeCallbacksAndMessages(null);
        handler.postDelayed(this::finish, 45000);
    }

    private void stop() {
        getSystemService(NotificationManager.class).cancel(getIntent().getStringExtra("tag"), getIntent().getIntExtra("id", 0));
        IncomingCallActivity a = shown.get();
        if (a != null && a != this) a.finish();
        finish();
    }

    private void answer() {
        KeyguardManager km = getSystemService(KeyguardManager.class);
        if (Build.VERSION.SDK_INT >= 26 && km.isKeyguardLocked()) {
            if (Build.VERSION.SDK_INT >= 27) setShowWhenLocked(true);
            km.requestDismissKeyguard(this, new KeyguardManager.KeyguardDismissCallback() {
                @Override public void onDismissSucceeded() { open(); }
                @Override public void onDismissCancelled() { finish(); }
                @Override public void onDismissError() { open(); }
            });
        } else open();
    }

    private void open() {
        Intent i = getIntent();
        Uri uri = CallService.answerUri(i.getStringExtra("tag"), i.getStringExtra("title"));
        if (uri != null) {
            startActivity(new Intent(this, LauncherActivity.class).setAction(Intent.ACTION_VIEW).setData(uri)
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        } else {
            PendingIntent open = i.getParcelableExtra("open");
            try { if (open != null) open.send(); } catch (PendingIntent.CanceledException ignored) { }
        }
        stop();
    }

    @Override
    protected void onDestroy() {
        handler.removeCallbacksAndMessages(null);
        super.onDestroy();
    }

    private View screen(String title, String text) {
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER_HORIZONTAL);
        root.setBackgroundColor(Color.BLACK);
        root.setPadding(dp(24), dp(96), dp(24), dp(64));

        ImageView logo = new ImageView(this);
        logo.setImageResource(R.mipmap.ic_launcher);
        root.addView(logo, new LinearLayout.LayoutParams(dp(128), dp(128)));
        root.addView(label(title, 30, Color.WHITE, 24));
        root.addView(label(text == null ? "" : text, 16, 0xFFD4AF37, 12));
        root.addView(new View(this), new LinearLayout.LayoutParams(1, 0, 1));

        LinearLayout row = new LinearLayout(this);
        row.setLayoutDirection(View.LAYOUT_DIRECTION_LTR);
        row.addView(button(R.string.decline, 0xFFE5484D, v -> stop()), weighted());
        row.addView(button(R.string.answer, 0xFF2FB86A, v -> answer()), weighted());
        root.addView(row, new LinearLayout.LayoutParams(-1, -2));
        return root;
    }

    private TextView label(String s, int sp, int color, int top) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTextSize(sp);
        t.setTextColor(color);
        t.setGravity(Gravity.CENTER);
        t.setPadding(0, dp(top), 0, 0);
        return t;
    }

    private Button button(int textId, int color, View.OnClickListener on) {
        Button b = new Button(this);
        b.setText(textId);
        b.setAllCaps(false);
        b.setTextSize(18);
        b.setTextColor(Color.WHITE);
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(color);
        bg.setCornerRadius(dp(36));
        b.setBackground(bg);
        b.setOnClickListener(on);
        return b;
    }

    private LinearLayout.LayoutParams weighted() {
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(0, dp(72), 1);
        p.setMargins(dp(10), 0, dp(10), 0);
        return p;
    }

    private int dp(int v) { return Math.round(v * getResources().getDisplayMetrics().density); }
}
