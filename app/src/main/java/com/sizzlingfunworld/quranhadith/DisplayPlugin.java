package com.sizzlingfunworld.quranhadith;

import android.content.res.Configuration;
import android.view.WindowManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Screen settings a web page can't reach (muslim-companion/src/app/services/display.service.ts). */
@CapacitorPlugin(name = "Display")
public class DisplayPlugin extends Plugin {

    @PluginMethod
    public void setTextZoom(PluginCall call) {
        int percent = call.getInt("percent", 100);
        getActivity().runOnUiThread(() -> {
            // On top of the phone's own font size, which the WebView starts with.
            float system = getActivity().getResources().getConfiguration().fontScale;
            getBridge().getWebView().getSettings().setTextZoom(Math.round(percent * system));
            call.resolve();
        });
    }

    @PluginMethod
    public void keepScreenOn(PluginCall call) {
        boolean on = call.getBoolean("on", false);
        getActivity().runOnUiThread(() -> {
            if (on) {
                getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            } else {
                getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            }
            call.resolve();
        });
    }

    @PluginMethod
    public void isNight(PluginCall call) {
        // The application's configuration, as the activity's follows the app theme.
        int mode = getContext().getApplicationContext().getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
        JSObject result = new JSObject();
        result.put("night", mode == Configuration.UI_MODE_NIGHT_YES);
        call.resolve(result);
    }
}
