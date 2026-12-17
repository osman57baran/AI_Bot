package com.kivi.yildiz;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class MainActivity extends Activity {
    private WebView web;
    // Oyun bu adresten otomatik güncellenir; APK'yı yeniden kurmak gerekmez.
    private static final String UPDATE_URL =
            "https://raw.githubusercontent.com/osman57baran/AI_Bot/ccr-c2267eed-aletwb/piksel_oyun/android/app/src/main/assets/index.html";
    private static final String BASE = "file:///android_asset/index.html";
    private static final Pattern BUILD = Pattern.compile("<!--KIVI_BUILD:(\\d+)-->");
    private long curBuild = 0;
    private long startMs = 0;
    private volatile boolean checking = false;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(13, 11, 30));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(true);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(false);
        web.setWebViewClient(new WebViewClient());
        web.setWebChromeClient(new WebChromeClient());
        setContentView(web);
        hideBars();
        startMs = System.currentTimeMillis();
        if (state == null || web.restoreState(state) == null) loadBest();
        else curBuild = Math.max(buildOf(readAsset()), buildOf(readCache()));
        checkUpdate();
    }

    private File cacheFile() { return new File(getFilesDir(), "game.html"); }

    private static long buildOf(String html) {
        if (html == null) return -1;
        Matcher m = BUILD.matcher(html.length() > 200 ? html.substring(0, 200) : html);
        return m.find() ? Long.parseLong(m.group(1)) : 0;
    }

    private static String readAll(InputStream in) throws Exception {
        ByteArrayOutputStream bo = new ByteArrayOutputStream();
        byte[] b = new byte[16384];
        int n;
        while ((n = in.read(b)) > 0) bo.write(b, 0, n);
        in.close();
        return new String(bo.toByteArray(), StandardCharsets.UTF_8);
    }

    private String readAsset() {
        try { return readAll(getAssets().open("index.html")); } catch (Exception e) { return null; }
    }

    private String readCache() {
        try {
            File f = cacheFile();
            return f.exists() ? readAll(new java.io.FileInputStream(f)) : null;
        } catch (Exception e) { return null; }
    }

    /** Gömülü ve indirilmiş sürümden hangisi yeniyse onu yükler. */
    private void loadBest() {
        String a = readAsset(), c = readCache();
        long ba = buildOf(a), bc = buildOf(c);
        String html = bc > ba ? c : a;
        curBuild = Math.max(ba, bc);
        if (html == null) web.loadUrl(BASE);
        else web.loadDataWithBaseURL(BASE, html, "text/html", "utf-8", null);
    }

    /** Arka planda yeni sürümü indirir; açılışın ilk saniyelerindeyse hemen uygular, değilse sonraki açılışta. */
    private void checkUpdate() {
        if (checking) return;
        checking = true;
        new Thread(() -> {
            try {
                HttpURLConnection c = (HttpURLConnection) new URL(UPDATE_URL + "?t=" + System.currentTimeMillis()).openConnection();
                c.setConnectTimeout(6000);
                c.setReadTimeout(15000);
                c.setUseCaches(false);
                if (c.getResponseCode() == 200) {
                    String html = readAll(c.getInputStream());
                    long b = buildOf(html);
                    if (b > curBuild && html.length() > 50000 && html.contains("__kivi")) {
                        File tmp = new File(getFilesDir(), "game.tmp");
                        FileOutputStream fo = new FileOutputStream(tmp);
                        fo.write(html.getBytes(StandardCharsets.UTF_8));
                        fo.close();
                        if (tmp.renameTo(cacheFile())) {
                            final boolean early = System.currentTimeMillis() - startMs < 12000;
                            runOnUiThread(() -> {
                                if (early) {
                                    curBuild = b;
                                    web.loadDataWithBaseURL(BASE, html, "text/html", "utf-8", null);
                                    Toast.makeText(this, "Oyun güncellendi!", Toast.LENGTH_SHORT).show();
                                } else {
                                    Toast.makeText(this, "Güncelleme indirildi, sonraki açılışta aktif.", Toast.LENGTH_SHORT).show();
                                }
                            });
                        }
                    }
                }
                c.disconnect();
            } catch (Exception ignored) {
            } finally {
                checking = false;
            }
        }).start();
    }

    @SuppressWarnings("deprecation")
    private void hideBars() {
        Window w = getWindow();
        if (Build.VERSION.SDK_INT >= 30) {
            w.setDecorFitsSystemWindows(false);
            WindowInsetsController c = w.getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            w.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideBars();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    protected void onPause() {
        super.onPause();
        web.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        hideBars();
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        web.evaluateJavascript("(window.__kivi&&window.__kivi.back)?window.__kivi.back():'exit'", v -> {
            if (v == null || v.contains("exit")) finish();
        });
    }
}
