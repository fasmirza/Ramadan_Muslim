package com.sizzlingfunworld.quranhadith;

import android.content.ComponentName;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.media3.common.C;
import androidx.media3.common.MediaItem;
import androidx.media3.common.MediaMetadata;
import androidx.media3.common.PlaybackException;
import androidx.media3.common.Player;
import androidx.media3.session.MediaController;
import androidx.media3.session.SessionToken;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Logger;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.common.util.concurrent.ListenableFuture;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.function.Consumer;
import org.json.JSONException;

/**
 * Lets the web app (services/recitation-player.ts) drive RecitationService.
 * Events: "state" whenever playback changes, "failed" when a surah can't be played.
 */
@CapacitorPlugin(name = "Recitation")
public class RecitationPlugin extends Plugin {

    private static final long TICK_MS = 500;

    private final Handler main = new Handler(Looper.getMainLooper());
    private ListenableFuture<MediaController> connection;
    private boolean visible = true;

    /** Plays `surah` (1-based) of `titles`, then the ones after it; files are `server`001.mp3 and so on. */
    @PluginMethod
    public void play(PluginCall call) {
        String server = call.getString("server");
        String artist = call.getString("artist");
        JSArray titles = call.getArray("titles");
        int surah = call.getInt("surah", 1);
        if (server == null || titles == null) {
            call.reject("server and titles are required");
            return;
        }
        List<MediaItem> items = new ArrayList<>();
        try {
            for (int i = 0; i < titles.length(); i++) {
                Uri uri = Uri.parse(String.format(Locale.ROOT, "%s%03d.mp3", server, i + 1));
                items.add(
                    new MediaItem.Builder()
                        .setMediaId(String.valueOf(i + 1))
                        .setUri(uri)
                        .setRequestMetadata(new MediaItem.RequestMetadata.Builder().setMediaUri(uri).build())
                        .setMediaMetadata(
                            new MediaMetadata.Builder()
                                .setTitle(titles.getString(i))
                                .setArtist(artist)
                                .setArtworkUri(Uri.parse("asset:///public/assets/logo.png"))
                                .build()
                        )
                        .build()
                );
            }
        } catch (JSONException e) {
            call.reject("titles must be text", e);
            return;
        }
        withPlayer(call, player -> {
            player.setMediaItems(items, surah - 1, 0);
            player.prepare();
            player.play();
        });
    }

    @PluginMethod
    public void pause(PluginCall call) {
        withPlayer(call, Player::pause);
    }

    @PluginMethod
    public void resume(PluginCall call) {
        withPlayer(call, player -> {
            if (player.getPlaybackState() == Player.STATE_IDLE) {
                // After a failure, e.g. no internet.
                player.prepare();
            } else if (player.getPlaybackState() == Player.STATE_ENDED) {
                player.seekToDefaultPosition();
            }
            player.play();
        });
    }

    @PluginMethod
    public void seek(PluginCall call) {
        long position = (long) (call.getDouble("position", 0.0) * 1000);
        withPlayer(call, player -> player.seekTo(position));
    }

    @PluginMethod
    public void stop(PluginCall call) {
        withPlayer(call, player -> {
            player.stop();
            player.clearMediaItems();
            disconnect();
        });
    }

    /** Announces the state if something is loaded, e.g. when the app is reopened while it plays. */
    @PluginMethod
    public void sync(PluginCall call) {
        if (RecitationService.running) {
            withPlayer(call, player -> announce());
        } else {
            call.resolve();
        }
    }

    @Override
    protected void handleOnResume() {
        visible = true;
        announce();
        tick();
    }

    @Override
    protected void handleOnPause() {
        visible = false;
    }

    @Override
    protected void handleOnDestroy() {
        // Only this connection: the service goes on playing.
        disconnect();
    }

    private void withPlayer(PluginCall call, Consumer<MediaController> action) {
        main.post(() -> {
            if (connection == null) {
                SessionToken token = new SessionToken(getContext(), new ComponentName(getContext(), RecitationService.class));
                connection = new MediaController.Builder(getContext(), token)
                    .setListener(
                        new MediaController.Listener() {
                            @Override
                            public void onDisconnected(@NonNull MediaController controller) {
                                disconnect();
                                notifyListeners("state", new JSObject().put("playing", false).put("loading", false));
                            }
                        }
                    )
                    .buildAsync();
                ListenableFuture<MediaController> mine = connection;
                mine.addListener(
                    () -> {
                        if (connection == mine && player() != null) {
                            player().addListener(listener);
                        }
                    },
                    ContextCompat.getMainExecutor(getContext())
                );
            }
            connection.addListener(
                () -> {
                    MediaController player = player();
                    if (player == null) {
                        disconnect();
                        call.reject("The player is not available");
                        return;
                    }
                    action.accept(player);
                    call.resolve();
                },
                ContextCompat.getMainExecutor(getContext())
            );
        });
    }

    private MediaController player() {
        try {
            return connection != null && connection.isDone() ? connection.get() : null;
        } catch (Exception e) {
            Logger.error("Could not connect to the recitation player", e);
            return null;
        }
    }

    private void disconnect() {
        main.removeCallbacks(ticker);
        if (connection != null) {
            MediaController.releaseFuture(connection);
            connection = null;
        }
    }

    private final Player.Listener listener = new Player.Listener() {
        @Override
        public void onEvents(@NonNull Player player, @NonNull Player.Events events) {
            announce();
            tick();
        }

        @Override
        public void onPlayerError(@NonNull PlaybackException error) {
            notifyListeners("failed", new JSObject());
        }
    };

    /** Keeps the seek bar moving while someone can see it. */
    private void tick() {
        main.removeCallbacks(ticker);
        MediaController player = player();
        if (visible && player != null && player.isPlaying()) {
            main.postDelayed(ticker, TICK_MS);
        }
    }

    private final Runnable ticker = () -> {
        announce();
        tick();
    };

    private void announce() {
        MediaController player = player();
        if (player == null || player.getCurrentMediaItem() == null) {
            return;
        }
        long duration = player.getDuration();
        JSObject state = new JSObject();
        state.put("surah", Integer.parseInt(player.getCurrentMediaItem().mediaId));
        state.put("playing", player.isPlaying());
        state.put("loading", player.getPlayWhenReady() && player.getPlaybackState() == Player.STATE_BUFFERING);
        state.put("position", player.getCurrentPosition() / 1000.0);
        state.put("duration", duration == C.TIME_UNSET ? 0 : duration / 1000.0);
        notifyListeners("state", state);
    }
}
