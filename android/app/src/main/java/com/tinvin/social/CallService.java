package com.tinvin.social;

import android.annotation.SuppressLint;
import android.annotation.TargetApi;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Person;
import android.content.Intent;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;

import com.google.androidbrowserhelper.trusted.DelegationService;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Chrome hands every TinVin web notification to this service. An incoming call is turned into a
 * ringing, full-screen notification; everything else is shown as usual.
 */
@SuppressLint("MissingPermission") // areNotificationsEnabled() is checked before posting
public class CallService extends DelegationService {
    static final String CHANNEL = "calls";
    private static final long RING_MS = 45000; // the caller gives up after 60 s

    @Override
    public boolean onNotifyNotificationWithChannel(String tag, int id, Notification n, String channelName) {
        CharSequence title = n.extras.getCharSequence(Notification.EXTRA_TITLE);
        CharSequence text = n.extras.getCharSequence(Notification.EXTRA_TEXT);
        if (Build.VERSION.SDK_INT < 26 || !isIncomingCall(tag, title, text)) { // Android 7: a normal notification
            IncomingCallActivity.close(tag); // e.g. "Missed call" replaces the ringing one
            getSystemService(NotificationManager.class).cancel(tag, id);
            return super.onNotifyNotificationWithChannel(tag, id, n, channelName);
        }
        return ring(tag, id, n, String.valueOf(title), String.valueOf(text));
    }

    @Override
    public void onCancelNotification(String tag, int id) {
        IncomingCallActivity.close(tag);
        super.onCancelNotification(tag, id);
    }

    /** sw.js tags calls "call-<user id>"; the server's "incoming" texts start with a phone and contain an ellipsis. */
    static boolean isIncomingCall(String tag, CharSequence title, CharSequence text) {
        if (title == null || text == null) return false;
        String s = text.toString();
        boolean phone = s.startsWith("\uD83D\uDCDE") || s.startsWith("\uD83D\uDCF9");
        boolean incoming = s.contains("\u2026") || s.contains("...");
        return phone && incoming && (tag.contains("call-") || title.toString().startsWith("@"));
    }

    @TargetApi(26)
    private boolean ring(String tag, int id, Notification original, String title, String text) {
        NotificationManager nm = getSystemService(NotificationManager.class);
        if (!nm.areNotificationsEnabled()) return false;

        NotificationChannel ch = new NotificationChannel(CHANNEL, "Calls", NotificationManager.IMPORTANCE_HIGH);
        ch.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE), new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
        ch.enableVibration(true);
        ch.setVibrationPattern(new long[]{0, 900, 700, 900, 700});
        ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        nm.createNotificationChannel(ch);

        Intent screen = new Intent(this, IncomingCallActivity.class)
                .setData(Uri.parse("tinvin-call:" + Uri.encode(tag)))
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP)
                .putExtra("tag", tag).putExtra("id", id)
                .putExtra("title", title).putExtra("text", text)
                .putExtra("open", original.contentIntent);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        PendingIntent full = PendingIntent.getActivity(this, 1, screen, flags);
        PendingIntent answer = PendingIntent.getActivity(this, 2, new Intent(screen).setAction(IncomingCallActivity.ANSWER), flags);
        PendingIntent decline = PendingIntent.getActivity(this, 3, new Intent(screen).setAction(IncomingCallActivity.DECLINE), flags);

        Notification.Builder b = new Notification.Builder(this, CHANNEL)
                .setSmallIcon(R.drawable.ic_notification)
                .setContentTitle(title)
                .setContentText(text)
                .setCategory(Notification.CATEGORY_CALL)
                .setVisibility(Notification.VISIBILITY_PUBLIC)
                .setOngoing(true)
                .setTimeoutAfter(RING_MS)
                .setContentIntent(full)
                .setFullScreenIntent(full, true);
        if (Build.VERSION.SDK_INT >= 31) {
            Person caller = new Person.Builder().setName(title).setImportant(true).build();
            b.setStyle(Notification.CallStyle.forIncomingCall(caller, decline, answer));
        } else {
            b.addAction(new Notification.Action.Builder(null, getString(R.string.decline), decline).build());
            b.addAction(new Notification.Action.Builder(null, getString(R.string.answer), answer).build());
        }
        Notification ringing = b.build();
        ringing.flags |= Notification.FLAG_INSISTENT; // keep ringing until answered, declined or timed out
        nm.notify(tag, id, ringing);
        return true;
    }

    static Uri answerUri(String tag, String title) {
        Matcher m = Pattern.compile("call-(\\d+)").matcher(tag);
        if (!m.find() || !title.matches("@\\w+")) return null;
        return Uri.parse("https://social.tin-vin.com/#chat=" + m.group(1) + ":" + title.substring(1) + "&answer=1");
    }
}
