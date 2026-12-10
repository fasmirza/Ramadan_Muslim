package com.sizzlingfunworld.quranhadith;

import android.app.PendingIntent;
import android.content.Intent;
import androidx.annotation.NonNull;
import androidx.annotation.OptIn;
import androidx.media3.common.AudioAttributes;
import androidx.media3.common.C;
import androidx.media3.common.MediaItem;
import androidx.media3.common.util.UnstableApi;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.media3.session.DefaultMediaNotificationProvider;
import androidx.media3.session.MediaSession;
import androidx.media3.session.MediaSessionService;
import com.google.common.util.concurrent.Futures;
import com.google.common.util.concurrent.ListenableFuture;
import java.util.ArrayList;
import java.util.List;

/**
 * Plays the Quran recitation, so it goes on with the screen off or the app in the background
 * (Android silences a WebView there). Media3 adds the notification and lock screen controls.
 */
public class RecitationService extends MediaSessionService {

    /** Whether a player exists, so the app can look for one without starting it. */
    static boolean running = false;

    private MediaSession session;

    @Override
    @OptIn(markerClass = UnstableApi.class)
    public void onCreate() {
        super.onCreate();
        running = true;
        ExoPlayer player = new ExoPlayer.Builder(this)
            // Speech: pauses for calls and navigation prompts instead of playing quietly under them.
            .setAudioAttributes(
                new AudioAttributes.Builder().setUsage(C.USAGE_MEDIA).setContentType(C.AUDIO_CONTENT_TYPE_SPEECH).build(),
                true
            )
            .setHandleAudioBecomingNoisy(true)
            .setWakeMode(C.WAKE_MODE_NETWORK)
            .build();
        PendingIntent openApp = PendingIntent.getActivity(
            this,
            0,
            new Intent(this, MainActivity.class),
            PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT
        );
        session = new MediaSession.Builder(this, player).setSessionActivity(openApp).setCallback(new Callback()).build();

        DefaultMediaNotificationProvider notification = new DefaultMediaNotificationProvider.Builder(this).build();
        notification.setSmallIcon(R.drawable.ic_notification);
        setMediaNotificationProvider(notification);
    }

    @Override
    public MediaSession onGetSession(@NonNull MediaSession.ControllerInfo controller) {
        return session;
    }

    @Override
    public void onDestroy() {
        running = false;
        session.getPlayer().release();
        session.release();
        super.onDestroy();
    }

    private static class Callback implements MediaSession.Callback {

        /** Media3 drops an item's address on the way to the session; RecitationPlugin also sends it as metadata. */
        @NonNull
        @Override
        public ListenableFuture<List<MediaItem>> onAddMediaItems(
            @NonNull MediaSession mediaSession,
            @NonNull MediaSession.ControllerInfo controller,
            @NonNull List<MediaItem> items
        ) {
            List<MediaItem> playable = new ArrayList<>();
            for (MediaItem item : items) {
                playable.add(item.buildUpon().setUri(item.requestMetadata.mediaUri).build());
            }
            return Futures.immediateFuture(playable);
        }
    }
}
