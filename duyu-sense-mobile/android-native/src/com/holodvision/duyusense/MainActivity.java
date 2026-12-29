package com.holodvision.duyusense;

import android.Manifest;
import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.MediaStore;
import android.speech.tts.TextToSpeech;
import android.util.Base64;
import android.view.View;
import android.view.Window;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/**
 * Native Android Activity & Hardware Bridge for DUYU SENSE Mobile v4.5.
 * Serves assets/public/ over virtual HTTPS origin https://appassets.duyusense.local
 * for full Canvas/WebAudio/IndexedDB security compatibility, and bridges
 * Haptics, Turkish TTS, Camera/Gallery FileChooser, Scoped Downloads, and Share Sheet.
 */
public class MainActivity extends Activity {
    private static final String VIRTUAL_HOST = "appassets.duyusense.local";
    private static final String START_URL = "https://" + VIRTUAL_HOST + "/index.html";
    private static final int REQ_FILE_CHOOSER = 4501;
    private static final int REQ_PERMISSIONS = 4502;

    private WebView webView;
    private TextToSpeech tts;
    private boolean ttsReady = false;
    private ValueCallback<Uri[]> pendingFileCallback;
    private Uri pendingCameraUri;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        initTurkishTts();

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#12151B"));
        configureWebSettings(webView.getSettings());

        webView.addJavascriptInterface(new DuyuJsBridge(), "DuyuAndroid");
        webView.setWebViewClient(new LocalAssetWebViewClient());
        webView.setWebChromeClient(new NativeMediaChromeClient());

        setContentView(webView);

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState);
        } else {
            webView.loadUrl(START_URL);
        }
    }

    private void initTurkishTts() {
        tts = new TextToSpeech(getApplicationContext(), new TextToSpeech.OnInitListener() {
            @Override
            public void onInit(int status) {
                if (status == TextToSpeech.SUCCESS && tts != null) {
                    Locale tr = Locale.forLanguageTag("tr-TR");
                    int res = tts.setLanguage(tr);
                    ttsReady = (res != TextToSpeech.LANG_MISSING_DATA && res != TextToSpeech.LANG_NOT_SUPPORTED);
                    if (!ttsReady) {
                        tts.setLanguage(Locale.getDefault());
                        ttsReady = true;
                    }
                    tts.setSpeechRate(0.96f);
                }
            }
        });
    }

    private void configureWebSettings(WebSettings s) {
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(true);
        s.setAllowContentAccess(true);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
    }

    private static String guessMimeType(String path) {
        String lower = path.toLowerCase(Locale.ROOT);
        if (lower.endsWith(".html")) return "text/html";
        if (lower.endsWith(".css")) return "text/css";
        if (lower.endsWith(".js")) return "application/javascript";
        if (lower.endsWith(".json") || lower.endsWith(".webmanifest")) return "application/json";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        if (lower.endsWith(".webp")) return "image/webp";
        if (lower.endsWith(".svg")) return "image/svg+xml";
        if (lower.endsWith(".wav")) return "audio/wav";
        if (lower.endsWith(".mp3")) return "audio/mpeg";
        if (lower.endsWith(".mp4")) return "video/mp4";
        return "application/octet-stream";
    }

    private class LocalAssetWebViewClient extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (uri != null && VIRTUAL_HOST.equalsIgnoreCase(uri.getHost())) {
                String path = uri.getPath();
                if (path == null || path.isEmpty() || "/".equals(path)) {
                    path = "/index.html";
                }
                String assetPath = "public" + path;
                try {
                    InputStream stream = getAssets().open(assetPath);
                    String mime = guessMimeType(assetPath);
                    String encoding = (mime.startsWith("text/") || mime.contains("javascript") || mime.contains("json")) ? "UTF-8" : null;
                    Map<String, String> headers = new HashMap<>();
                    headers.put("Access-Control-Allow-Origin", "*");
                    headers.put("Cache-Control", "no-cache");
                    return new WebResourceResponse(mime, encoding, 200, "OK", headers, stream);
                } catch (IOException e) {
                    return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", null, null);
                }
            }
            return super.shouldInterceptRequest(view, request);
        }
    }

    private class NativeMediaChromeClient extends WebChromeClient {
        @Override
        public void onPermissionRequest(final PermissionRequest request) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    request.grant(request.getResources());
                }
            });
        }

        @Override
        public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> filePathCallback, FileChooserParams fileChooserParams) {
            if (pendingFileCallback != null) {
                pendingFileCallback.onReceiveValue(null);
            }
            pendingFileCallback = filePathCallback;

            boolean capture = fileChooserParams != null && fileChooserParams.isCaptureEnabled();
            if (capture && checkSelfPermission(Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
                requestPermissions(new String[]{Manifest.permission.CAMERA}, REQ_PERMISSIONS);
            }

            try {
                File sharedDir = new File(getCacheDir(), "shared");
                if (!sharedDir.exists()) sharedDir.mkdirs();
                File photoFile = new File(sharedDir, "camera_" + System.currentTimeMillis() + ".jpg");
                photoFile.createNewFile();
                pendingCameraUri = Uri.parse("content://" + DuyuShareProvider.AUTHORITY + "/" + photoFile.getName());

                Intent captureIntent = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
                captureIntent.putExtra(MediaStore.EXTRA_OUTPUT, pendingCameraUri);
                captureIntent.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);

                if (capture) {
                    startActivityForResult(captureIntent, REQ_FILE_CHOOSER);
                    return true;
                }

                Intent pickIntent = new Intent(Intent.ACTION_GET_CONTENT);
                pickIntent.addCategory(Intent.CATEGORY_OPENABLE);
                String[] accepts = fileChooserParams != null ? fileChooserParams.getAcceptTypes() : null;
                String mime = (accepts != null && accepts.length > 0 && accepts[0] != null && !accepts[0].isEmpty())
                        ? (accepts[0].contains("wav") ? "audio/*" : "image/*")
                        : "image/*";
                pickIntent.setType(mime);

                Intent chooser = Intent.createChooser(pickIntent, "Görsel veya Ses Seçin");
                if ("image/*".equals(mime)) {
                    chooser.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{captureIntent});
                }
                startActivityForResult(chooser, REQ_FILE_CHOOSER);
                return true;
            } catch (Exception e) {
                pendingFileCallback = null;
                return false;
            }
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQ_FILE_CHOOSER) {
            if (pendingFileCallback == null) return;
            Uri[] results = null;
            if (resultCode == Activity.RESULT_OK) {
                if (data != null && data.getData() != null) {
                    results = new Uri[]{data.getData()};
                } else if (pendingCameraUri != null) {
                    results = new Uri[]{pendingCameraUri};
                }
            }
            pendingFileCallback.onReceiveValue(results);
            pendingFileCallback = null;
        }
    }

    public class DuyuJsBridge {
        @JavascriptInterface
        public void haptic(String kind) {
            Vibrator vib = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (vib == null || !vib.hasVibrator()) return;
            String k = kind != null ? kind : "light";
            if ("scrub".equals(k)) {
                vib.vibrate(VibrationEffect.createOneShot(12, 85));
            } else if ("medium".equals(k)) {
                vib.vibrate(VibrationEffect.createOneShot(26, 150));
            } else if ("heavy".equals(k)) {
                vib.vibrate(VibrationEffect.createWaveform(new long[]{0, 45, 30, 65}, -1));
            } else if ("success".equals(k)) {
                vib.vibrate(VibrationEffect.createWaveform(new long[]{0, 35, 35, 75}, -1));
            } else if ("warning".equals(k) || "boundary".equals(k)) {
                vib.vibrate(VibrationEffect.createWaveform(new long[]{0, 35, 25, 35}, -1));
            } else {
                vib.vibrate(VibrationEffect.createOneShot(16, 110));
            }
        }

        @JavascriptInterface
        public void speak(final String text) {
            if (tts != null && ttsReady && text != null && !text.isEmpty()) {
                tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "duyu_utterance");
            }
        }

        @JavascriptInterface
        public void stopSpeak() {
            if (tts != null) {
                tts.stop();
            }
        }

        @JavascriptInterface
        public void setSystemBarColors(final String hexColor, final boolean lightSurface) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        int color = Color.parseColor(hexColor);
                        Window w = getWindow();
                        w.setStatusBarColor(color);
                        w.setNavigationBarColor(color);
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                            WindowInsetsController ic = w.getInsetsController();
                            if (ic != null) {
                                int mask = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                                        | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                                ic.setSystemBarsAppearance(lightSurface ? mask : 0, mask);
                            }
                        } else {
                            View decor = w.getDecorView();
                            int flags = decor.getSystemUiVisibility();
                            if (lightSurface) {
                                flags |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
                            } else {
                                flags &= ~View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
                            }
                            decor.setSystemUiVisibility(flags);
                        }
                    } catch (Exception ignored) {
                    }
                }
            });
        }

        @JavascriptInterface
        public void shareText(final String title, final String text) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    Intent send = new Intent(Intent.ACTION_SEND);
                    send.setType("text/plain");
                    send.putExtra(Intent.EXTRA_SUBJECT, title);
                    send.putExtra(Intent.EXTRA_TEXT, text);
                    startActivity(Intent.createChooser(send, title));
                }
            });
        }

        @JavascriptInterface
        public void shareFileBase64(final String title, final String text, final String filename, final String mimeType, final String base64Data) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        String safeName = filename.replaceAll("[^a-zA-Z0-9._-]", "_");
                        File dir = new File(getCacheDir(), "shared");
                        if (!dir.exists()) dir.mkdirs();
                        File outFile = new File(dir, safeName);
                        byte[] bytes = Base64.decode(base64Data, Base64.DEFAULT);
                        try (FileOutputStream fos = new FileOutputStream(outFile)) {
                            fos.write(bytes);
                        }
                        Uri contentUri = Uri.parse("content://" + DuyuShareProvider.AUTHORITY + "/" + safeName);
                        Intent send = new Intent(Intent.ACTION_SEND);
                        send.setType(mimeType != null && !mimeType.isEmpty() ? mimeType : "image/png");
                        send.putExtra(Intent.EXTRA_SUBJECT, title);
                        send.putExtra(Intent.EXTRA_TEXT, text);
                        send.putExtra(Intent.EXTRA_STREAM, contentUri);
                        send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        startActivity(Intent.createChooser(send, title));
                    } catch (Exception e) {
                        shareText(title, text);
                    }
                }
            });
        }

        @JavascriptInterface
        public void saveFileBase64(final String filename, final String mimeType, final String base64Data) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        byte[] bytes = Base64.decode(base64Data, Base64.DEFAULT);
                        String safeName = filename.replaceAll("[^a-zA-Z0-9._-]", "_");
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                            ContentValues values = new ContentValues();
                            values.put(MediaStore.Downloads.DISPLAY_NAME, safeName);
                            values.put(MediaStore.Downloads.MIME_TYPE, mimeType);
                            values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/DUYU_SENSE");
                            ContentResolver resolver = getContentResolver();
                            Uri uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                            if (uri != null) {
                                try (OutputStream os = resolver.openOutputStream(uri)) {
                                    if (os != null) os.write(bytes);
                                }
                            }
                        } else {
                            File dl = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                            if (!dl.exists()) dl.mkdirs();
                            try (FileOutputStream fos = new FileOutputStream(new File(dl, safeName))) {
                                fos.write(bytes);
                            }
                        }
                        Toast.makeText(MainActivity.this, "İndirilenler klasörüne kaydedildi: " + safeName, Toast.LENGTH_SHORT).show();
                    } catch (Exception e) {
                        Toast.makeText(MainActivity.this, "Dosya kaydedilemedi.", Toast.LENGTH_SHORT).show();
                    }
                }
            });
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) {
            webView.saveState(outState);
        }
    }

    @Override
    public void onBackPressed() {
        if (webView != null) {
            webView.evaluateJavascript(
                "(function(){ var d=document.getElementById('previewDialog'); if(d&&d.open){d.close();return 'dialog';} var s=document.getElementById('quickSheet'); if(s&&!s.hidden){s.hidden=true;return 'sheet';} var b=document.getElementById('tabbtn-studio'); if(b&&!b.classList.contains('is-active')){b.click();return 'tab';} return 'exit'; })()",
                new ValueCallback<String>() {
                    @Override
                    public void onReceiveValue(String value) {
                        if (value == null || value.contains("exit")) {
                            MainActivity.super.onBackPressed();
                        }
                    }
                }
            );
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onDestroy() {
        if (tts != null) {
            tts.stop();
            tts.shutdown();
        }
        if (webView != null) {
            webView.destroy();
        }
        super.onDestroy();
    }
}
