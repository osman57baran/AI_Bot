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
import android.webkit.JavascriptInterface;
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
    // GitHub API önbelleksiz (anında) güncel dosyayı verir; olmazsa raw adrese düşülür.
    private static final String API_URL =
            "https://api.github.com/repos/osman57baran/AI_Bot/contents/piksel_oyun/android/app/src/main/assets/index.html?ref=ccr-c2267eed-aletwb";
    // Uygulamanın kendisi (APK): surum.json {"code":..,"name":".."} + Kivi.apk
    private static final String APK_API = "https://api.github.com/repos/osman57baran/AI_Bot/contents/piksel_oyun/apk/";
    private static final String APK_RAW = "https://raw.githubusercontent.com/osman57baran/AI_Bot/ccr-c2267eed-aletwb/piksel_oyun/apk/";
    private static final String ACT_INSTALL = "com.kivi.yildiz.KURULUM";
    private volatile boolean apkBusy = false;
    private int askedCode = 0;
    private static long lastGone = 0;
    private android.content.BroadcastReceiver installRx;
    private static final String BASE = "file:///android_asset/index.html";
    private static final Pattern BUILD = Pattern.compile("<!--KIVI_BUILD:(\\d+)-->");
    private long curBuild = 0;
    private long loadedBuild = 0;
    private boolean expectData = false;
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
        web.setWebViewClient(new WebViewClient() {
            // Bellek azalınca Android görüntüleyiciyi kapatabilir: uygulama çökmesin, ekran yeniden kurulsun
            @Override
            public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail d) {
                long now = android.os.SystemClock.elapsedRealtime();
                boolean dongu = lastGone > 0 && now - lastGone < 60000;
                lastGone = now;
                if (isFinishing() || isDestroyed()) return true;
                if (dongu) finish(); // üst üste kapanıyorsa döngüye girme
                else recreate();
                return true;
            }

            @Override
            public void onPageStarted(WebView v, String url, android.graphics.Bitmap fav) {
                super.onPageStarted(v, url, fav);
                // Sayfa yenilenirse gömülü eski dosya açılmasın: en yeni sürümü yeniden yükle
                if (expectData) { expectData = false; return; }
                if (BASE.equals(url) && buildOf(readCache()) > buildOf(readAsset())) v.post(() -> loadBest());
            }
        });
        web.setWebChromeClient(new WebChromeClient());
        web.addJavascriptInterface(new Bridge(), "KiviApp");
        setContentView(web);
        hideBars();
        startMs = System.currentTimeMillis();
        if (state == null || web.restoreState(state) == null) loadBest();
        else { curBuild = Math.max(buildOf(readAsset()), buildOf(readCache())); loadedBuild = curBuild; }
        registerInstallRx();
        checkApp(false);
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
        loadedBuild = curBuild;
        if (html == null) web.loadUrl(BASE);
        else { expectData = true; web.loadDataWithBaseURL(BASE, html, "text/html", "utf-8", null); }
    }

    /** Oyundan çağrılır: ayarlar > GÜNCELLE. */
    private class Bridge {
        @JavascriptInterface public void update() { runOnUiThread(() -> checkApp(true)); }
        @JavascriptInterface public String ver() { return BuildConfig.VERSION_NAME; }
        @JavascriptInterface public String build() { return String.valueOf(loadedBuild); }
        @JavascriptInterface public boolean canPublish() { return BuildConfig.COMM_TOKEN.length() > 10; }
        @JavascriptInterface public String repo() { return BuildConfig.COMM_REPO; }
        @JavascriptInterface public void publish(String title, String body) { publishLevel(title, body); }
        @JavascriptInterface public void post(String id, String url, String body) { httpPost(id, url, body); }
    }

    private static String jstr(String v) {
        StringBuilder o = new StringBuilder("\"");
        for (char ch : v.toCharArray()) {
            if (ch == '"' || ch == '\\') o.append('\\').append(ch);
            else if (ch == '\n') o.append("\\n");
            else if (ch < 32) o.append(' ');
            else o.append(ch);
        }
        return o.append('"').toString();
    }

    /** Atölye bölümünü topluluk reposuna issue olarak gönderir. */
    private void publishLevel(String title, String body) {
        if (BuildConfig.COMM_TOKEN.length() <= 10) { js2("__kiviPub", "notoken"); return; }
        new Thread(() -> {
            String st = "err";
            try {
                HttpURLConnection c = (HttpURLConnection) new URL("https://api.github.com/repos/" + BuildConfig.COMM_REPO + "/issues").openConnection();
                c.setRequestMethod("POST");
                c.setDoOutput(true);
                c.setConnectTimeout(8000);
                c.setReadTimeout(15000);
                c.setRequestProperty("Authorization", "Bearer " + BuildConfig.COMM_TOKEN);
                c.setRequestProperty("Accept", "application/vnd.github+json");
                c.setRequestProperty("Content-Type", "application/json; charset=utf-8");
                String json = "{\"title\":" + jstr(title) + ",\"body\":" + jstr(body) + "}";
                c.getOutputStream().write(json.getBytes(StandardCharsets.UTF_8));
                int code = c.getResponseCode();
                st = code == 201 ? "ok" : ("err" + code);
                c.disconnect();
            } catch (Exception ignored) {
            }
            js2("__kiviPub", st);
        }).start();
    }

    /** Tarayıcı kısıtı (CORS / null origin) olmadan POST; sonucu window.__kiviHttp(id, kod, metin) ile döner. */
    private void httpPost(String id, String url, String body) {
        new Thread(() -> {
            int code = 0;
            String text = "";
            try {
                if (!url.startsWith("https://ntfy.sh/")) throw new Exception("izin yok");
                HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
                c.setRequestMethod("POST");
                c.setDoOutput(true);
                c.setConnectTimeout(8000);
                c.setReadTimeout(15000);
                c.setRequestProperty("Content-Type", "text/plain; charset=utf-8");
                c.getOutputStream().write(body.getBytes(StandardCharsets.UTF_8));
                code = c.getResponseCode();
                InputStream in = code < 400 ? c.getInputStream() : c.getErrorStream();
                if (in != null) text = readAll(in);
                c.disconnect();
            } catch (Exception e) {
                text = String.valueOf(e.getMessage());
            }
            final String js = "window.__kiviHttp&&window.__kiviHttp(" + org.json.JSONObject.quote(id) + "," + code + "," + org.json.JSONObject.quote(text.length() > 2000 ? text.substring(0, 2000) : text) + ")";
            runOnUiThread(() -> web.evaluateJavascript(js, null));
        }).start();
    }

    private void js2(String fn, String status) {
        runOnUiThread(() -> web.evaluateJavascript("window." + fn + "&&window." + fn + "('" + status + "')", null));
    }

    private void js(String status) {
        runOnUiThread(() -> web.evaluateJavascript("window.__kiviUpd&&window.__kiviUpd('" + status + "')", null));
    }

    private void apply(String html, long b) {
        curBuild = b;
        loadedBuild = b;
        expectData = true;
        web.loadDataWithBaseURL(BASE, html, "text/html", "utf-8", null);
        Toast.makeText(this, "Oyun güncellendi!", Toast.LENGTH_SHORT).show();
    }

    private String fetch(String url, boolean api) {
        try {
            HttpURLConnection c = (HttpURLConnection) new URL(url + (api ? "&t=" : "?t=") + System.currentTimeMillis()).openConnection();
            c.setConnectTimeout(7000);
            c.setReadTimeout(20000);
            c.setUseCaches(false);
            c.setRequestProperty("Cache-Control", "no-cache");
            if (api) c.setRequestProperty("Accept", "application/vnd.github.raw");
            String html = null;
            if (c.getResponseCode() == 200) html = readAll(c.getInputStream());
            c.disconnect();
            return html;
        } catch (Exception e) { return null; }
    }

    /* ---------------- uygulamanın kendini güncellemesi ---------------- */

    private File apkFile() { return new File(getCacheDir(), "yeni.apk"); }

    private boolean canInstall() { return Build.VERSION.SDK_INT < 26 || getPackageManager().canRequestPackageInstalls(); }

    // İzin verilince Android uygulamayı yeniden başlatır; bekleyen kurulum bu yüzden kalıcı tutulur (en çok 10 dk)
    private void setWait(int code) {
        askedCode = code > 0 ? code : askedCode;
        getPreferences(MODE_PRIVATE).edit().putInt("bekleyen", code).putLong("ne_zaman", System.currentTimeMillis()).commit();
    }

    private boolean waitPerm() {
        android.content.SharedPreferences p = getPreferences(MODE_PRIVATE);
        int code = p.getInt("bekleyen", 0);
        if (code <= BuildConfig.VERSION_CODE) return false;
        askedCode = code;
        return System.currentTimeMillis() - p.getLong("ne_zaman", 0) < 600000 && goodApk(code);
    }

    private String apkUrl(String name, boolean api) {
        if (!BuildConfig.APK_BASE.isEmpty()) return BuildConfig.APK_BASE + name + (api ? "?a=1" : "");
        return api ? APK_API + name + "?ref=ccr-c2267eed-aletwb" : APK_RAW + name;
    }

    /** Önce uygulama sürümüne bakar; uygulama güncelse oyun dosyasını kontrol eder. */
    private void checkApp(boolean manual) {
        if (apkBusy) { if (manual) js("busy"); return; }
        apkBusy = true;
        new Thread(() -> {
            int code = 0;
            String name = "";
            try {
                String j = fetch(apkUrl("surum.json", true), true);
                if (j == null) j = fetch(apkUrl("surum.json", false), false);
                if (j != null) {
                    org.json.JSONObject o = new org.json.JSONObject(j);
                    code = o.getInt("code");
                    name = o.getString("name");
                }
            } catch (Exception ignored) {
            }
            apkBusy = false;
            final int c = code;
            final String n = name;
            runOnUiThread(() -> {
                if (isFinishing() || isDestroyed()) return;
                if (c > BuildConfig.VERSION_CODE && manual) { downloadApk(c); return; }
                if (c > BuildConfig.VERSION_CODE && c != askedCode) {
                    askedCode = c;
                    new android.app.AlertDialog.Builder(this)
                            .setTitle("Yeni sürüm hazır: v" + n)
                            .setMessage("Uygulama güncellensin mi? Kayıtların silinmez. Kurulum bitince oyunu yeniden aç.")
                            .setPositiveButton("GÜNCELLE", (d, w) -> downloadApk(c))
                            .setNegativeButton("SONRA", null)
                            .show();
                }
                checkUpdate(manual);
            });
        }).start();
    }

    private void downloadApk(int code) {
        if (apkBusy) { js("busy"); return; }
        apkBusy = true;
        js("apk");
        new Thread(() -> {
            boolean ok = false;
            for (int i = 0; i < 2 && !ok; i++) {
                try {
                    HttpURLConnection c = (HttpURLConnection) new URL(apkUrl("Kivi.apk", i == 0)).openConnection();
                    c.setConnectTimeout(8000);
                    c.setReadTimeout(30000);
                    c.setUseCaches(false);
                    if (i == 0) c.setRequestProperty("Accept", "application/vnd.github.raw");
                    if (c.getResponseCode() == 200) {
                        InputStream in = c.getInputStream();
                        FileOutputStream fo = new FileOutputStream(apkFile());
                        byte[] b = new byte[16384];
                        int n;
                        while ((n = in.read(b)) > 0) fo.write(b, 0, n);
                        fo.close();
                        in.close();
                        ok = goodApk(code);
                    }
                    c.disconnect();
                } catch (Exception ignored) {
                }
            }
            apkBusy = false;
            final boolean good = ok;
            runOnUiThread(() -> {
                if (isFinishing() || isDestroyed()) return;
                if (!good) { js("err"); return; }
                if (canInstall()) { installApk(); return; }
                new android.app.AlertDialog.Builder(this)
                        .setTitle("Bir kerelik izin gerekli")
                        .setMessage("Açılacak ekranda “Bu kaynaktan izin ver” seçeneğini aç, sonra geri dön. Kurulum kendiliğinden başlar.")
                        .setPositiveButton("AYARI AÇ", (d, w) -> {
                            setWait(code);
                            try {
                                startActivity(new android.content.Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                                        android.net.Uri.parse("package:" + getPackageName())));
                            } catch (Exception e) { setWait(0); js("apkerr"); }
                        })
                        .setNegativeButton("VAZGEÇ", null)
                        .show();
            });
        }).start();
    }

    /** İnen dosya gerçekten bu uygulamanın beklenen sürümü mü? (İmzayı kurulumda Android denetler.) */
    @SuppressWarnings("deprecation")
    private boolean goodApk(int code) {
        android.content.pm.PackageInfo i = getPackageManager().getPackageArchiveInfo(apkFile().getPath(), 0);
        return i != null && getPackageName().equals(i.packageName) && i.versionCode >= code;
    }

    private void installApk() {
        new Thread(() -> {
            try {
                android.content.pm.PackageInstaller pi = getPackageManager().getPackageInstaller();
                android.content.pm.PackageInstaller.SessionParams sp = new android.content.pm.PackageInstaller.SessionParams(
                        android.content.pm.PackageInstaller.SessionParams.MODE_FULL_INSTALL);
                sp.setAppPackageName(getPackageName());
                if (Build.VERSION.SDK_INT >= 31) sp.setRequireUserAction(android.content.pm.PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
                int id = pi.createSession(sp);
                try (android.content.pm.PackageInstaller.Session se = pi.openSession(id)) {
                    try (InputStream in = new java.io.FileInputStream(apkFile());
                         java.io.OutputStream out = se.openWrite("kivi", 0, apkFile().length())) {
                        byte[] b = new byte[16384];
                        int n;
                        while ((n = in.read(b)) > 0) out.write(b, 0, n);
                        se.fsync(out);
                    }
                    android.content.Intent it = new android.content.Intent(ACT_INSTALL).setPackage(getPackageName());
                    int fl = android.app.PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? android.app.PendingIntent.FLAG_MUTABLE : 0);
                    se.commit(android.app.PendingIntent.getBroadcast(this, id, it, fl).getIntentSender());
                }
            } catch (Exception e) {
                android.util.Log.e("Kivi", "kurulum", e);
                js("apkerr");
            }
        }).start();
    }

    /** Kurulumun sonucu: Android onay isterse onay ekranını açar. Alıcı dışarıya kapalıdır. */
    @SuppressLint("UnspecifiedRegisterReceiverFlag")
    @SuppressWarnings("deprecation")
    private void registerInstallRx() {
        installRx = new android.content.BroadcastReceiver() {
            @Override
            public void onReceive(android.content.Context c, android.content.Intent i) {
                int st = i.getIntExtra(android.content.pm.PackageInstaller.EXTRA_STATUS, -99);
                if (st == android.content.pm.PackageInstaller.STATUS_PENDING_USER_ACTION) {
                    android.content.Intent ask = i.getParcelableExtra(android.content.Intent.EXTRA_INTENT);
                    try { if (ask != null) startActivity(ask); } catch (Exception e) { js("apkerr"); }
                } else if (st != android.content.pm.PackageInstaller.STATUS_SUCCESS) {
                    android.util.Log.w("Kivi", "kurulum " + st + " " + i.getStringExtra(android.content.pm.PackageInstaller.EXTRA_STATUS_MESSAGE));
                    js(st == android.content.pm.PackageInstaller.STATUS_FAILURE_ABORTED ? "apkiptal" : "apkerr");
                }
            }
        };
        android.content.IntentFilter f = new android.content.IntentFilter(ACT_INSTALL);
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(installRx, f, android.content.Context.RECEIVER_NOT_EXPORTED);
        else registerReceiver(installRx, f, "com.kivi.yildiz.KURULUM_IZNI", null);
    }

    /** Yeni sürümü indirir. Elle istenirse ya da açılışın ilk saniyelerindeyse hemen uygular. */
    private void checkUpdate(boolean manual) {
        if (manual) {
            // daha önce indirilmiş ama henüz açılmamış sürüm varsa hemen yükle
            String c = readCache();
            long bc = buildOf(c);
            if (bc > loadedBuild && c != null && c.length() > 50000) { apply(c, bc); return; }
        }
        if (checking) { if (manual) js("busy"); return; }
        checking = true;
        new Thread(() -> {
            String status = "err";
            try {
                long best = 0;
                String bestHtml = null;
                for (int i = 0; i < 2; i++) {
                    String html = fetch(i == 0 ? API_URL : UPDATE_URL, i == 0);
                    long b = buildOf(html);
                    if (html != null && html.length() > 50000 && html.contains("__kivi") && b > best) { best = b; bestHtml = html; }
                    if (best > curBuild) break;
                }
                if (bestHtml == null) status = "err";
                else if (best <= curBuild) status = "none";
                else {
                    File tmp = new File(getFilesDir(), "game.tmp");
                    FileOutputStream fo = new FileOutputStream(tmp);
                    fo.write(bestHtml.getBytes(StandardCharsets.UTF_8));
                    fo.close();
                    if (tmp.renameTo(cacheFile())) {
                        status = "new";
                        final String h = bestHtml;
                        final long b = best;
                        final boolean now = manual || System.currentTimeMillis() - startMs < 12000;
                        curBuild = b;
                        runOnUiThread(() -> {
                            if (now) apply(h, b);
                            else Toast.makeText(this, "Güncelleme hazır! Ayarlar > GÜNCELLE ile hemen yükle.", Toast.LENGTH_LONG).show();
                        });
                    }
                }
            } catch (Exception ignored) {
            } finally {
                checking = false;
                if (manual && !"new".equals(status)) js(status);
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
        if (System.currentTimeMillis() - startMs > 600000) { startMs = System.currentTimeMillis() - 20000; checkApp(false); }
        if (waitPerm()) {
            // izin henüz yoksa kayıt silinmez: oyuncu sonra verirse kurulum yine sürer
            if (canInstall()) { setWait(0); installApk(); }
            else Toast.makeText(this, "İzin verilmedi, uygulama güncellenmedi.", Toast.LENGTH_LONG).show();
        }
    }

    @Override
    protected void onDestroy() {
        if (installRx != null) unregisterReceiver(installRx);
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
