package com.sizzlingfunworld.quranhadith;

import android.os.Bundle;
import android.view.View;
import android.view.ViewTreeObserver;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        showLogoUntilPageIsDrawn();
    }

    /**
     * Between Android's splash and the first web frame the WebView is blank, so it is transparent
     * (capacitor.config.ts) with the splash picture behind it. Not set as the window background:
     * Capacitor's SystemBars plugin repaints that.
     */
    private void showLogoUntilPageIsDrawn() {
        View content = findViewById(android.R.id.content);
        content.setBackgroundResource(R.drawable.splash);
        // Nothing is drawn while Android's splash is up, so count from the first real draw.
        content.getViewTreeObserver().addOnDrawListener(new ViewTreeObserver.OnDrawListener() {
            private boolean drawn;

            @Override
            public void onDraw() {
                if (drawn) {
                    return;
                }
                drawn = true;
                // A listener can't remove itself during onDraw.
                content.post(() -> content.getViewTreeObserver().removeOnDrawListener(this));
                // By then the web splash, which looks the same, has long covered it.
                content.postDelayed(() -> content.setBackground(null), 8000);
            }
        });
    }
}
