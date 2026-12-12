package ir.mehr.namaz;

import android.app.Activity;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public final class MainActivity extends Activity {
    private static final String START = "file:///android_asset/index.html";
    private WebView view;

    @Override public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        view = new WebView(this);
        view.setBackgroundColor(0xfff5f2ff);
        if (Build.VERSION.SDK_INT >= 35) {
            view.setOnApplyWindowInsetsListener((v, insets) -> {
                var bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return insets;
            });
        }
        setContentView(view);
        view.requestApplyInsets();
        WebSettings settings = view.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setBlockNetworkLoads(true);
        settings.setMediaPlaybackRequiresUserGesture(true);
        view.setWebViewClient(new WebViewClient() {
            private boolean block(String url) {
                return !(START.equals(url) || url.startsWith(START + "#"));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView web, WebResourceRequest request) {
                return block(request.getUrl().toString());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView web, String url) {
                return block(url);
            }
        });
        if (savedInstanceState == null || view.restoreState(savedInstanceState) == null) view.loadUrl(START);
    }

    @Override protected void onSaveInstanceState(Bundle state) {
        view.saveState(state);
        super.onSaveInstanceState(state);
    }

    @Override protected void onPause() {
        view.evaluateJavascript("if (typeof stop === 'function') stop()", null);
        view.onPause();
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        view.onResume();
    }

    @Override public void onBackPressed() {
        if (view.canGoBack()) view.goBack();
        else super.onBackPressed();
    }

    @Override protected void onDestroy() {
        setContentView(new android.widget.FrameLayout(this));
        view.destroy();
        super.onDestroy();
    }
}
