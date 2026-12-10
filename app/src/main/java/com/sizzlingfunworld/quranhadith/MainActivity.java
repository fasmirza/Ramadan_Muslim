package com.sizzlingfunworld.quranhadith;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    private static final long COVER_CHECK_MS = 50;
    private static final long COVER_LIMIT_MS = 15000;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(RecitationPlugin.class);
        registerPlugin(DisplayPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        createVibratingChannel();
        if (savedInstanceState == null && bridge != null) {
            coverUntilPageIsDrawn();
        }
    }

    /** Reminders that vibrate without a sound. Capacitor's own channels can't be made silent. */
    private void createVibratingChannel() {
        NotificationChannel channel = new NotificationChannel("dhikr-vibrate", "Dhikr reminder (vibration)", NotificationManager.IMPORTANCE_HIGH);
        channel.setSound(null, null);
        channel.enableVibration(true);
        channel.setVibrationPattern(new long[] { 0, 500, 250, 500, 250, 500 });
        getSystemService(NotificationManager.class).createNotificationChannel(channel);
    }

    /**
     * The WebView is blank between Android's splash and the first web frame, so this keeps the
     * splash picture over it. The web splash starts with the same picture, so the change doesn't show.
     * A view, because the splash library and Capacitor both repaint the backgrounds behind the WebView.
     */
    private void coverUntilPageIsDrawn() {
        ViewGroup content = findViewById(android.R.id.content);
        View cover = new View(this);
        cover.setBackgroundResource(R.drawable.splash);
        content.addView(cover);
        removeWhenDrawn(content, cover, SystemClock.uptimeMillis() + COVER_LIMIT_MS);
    }

    /** Asks the page, which sets this flag from its first frames (muslim-companion/src/assets/splash.js). */
    private void removeWhenDrawn(ViewGroup content, View cover, long limit) {
        content.postDelayed(() -> {
            if (isDestroyed()) {
                return;
            }
            WebView web = bridge.getWebView();
            if (SystemClock.uptimeMillis() > limit) {
                content.removeView(cover);
                return;
            }
            // A hung page never answers, so don't rely on the callback to reach the limit.
            boolean[] removed = { false };
            web.evaluateJavascript("window.splashDrawn === true", drawn -> {
                if ("true".equals(drawn)) {
                    removed[0] = true;
                    // The frame still has to reach the screen.
                    content.postDelayed(() -> content.removeView(cover), 400);
                }
            });
            content.postDelayed(() -> {
                if (!removed[0]) {
                    removeWhenDrawn(content, cover, limit);
                }
            }, COVER_CHECK_MS);
        }, COVER_CHECK_MS);
    }
}
