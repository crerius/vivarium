package com.crerius.vivarium;

import android.Manifest;
import android.app.Activity;
import android.content.ClipData;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebSettings;
import android.webkit.WebView;

import java.io.OutputStream;

/** Muestra el juego, que va completo dentro de la APK y no usa internet. */
public class Principal extends Activity {
    private WebView web;

    @Override
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        web = new WebView(this);
        web.setBackgroundColor(0xFF0D2023);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings a = web.getSettings();
        a.setJavaScriptEnabled(true);
        a.setDomStorageEnabled(true);
        a.setTextZoom(100);
        a.setMediaPlaybackRequiresUserGesture(false);
        a.setAllowContentAccess(false);
        web.addJavascriptInterface(new Movil(), "Movil");
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override
    public void onWindowFocusChanged(boolean foco) {
        super.onWindowFocusChanged(foco);
        if (foco) {
            web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                    | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override
    protected void onPause() {
        web.evaluateJavascript("window.pausar&&pausar(true)", null);
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        web.evaluateJavascript("window.pausar&&pausar(false)", null);
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    /** Guarda la foto del juego en la galería y ofrece compartirla. Devuelve un mensaje para mostrar, o nada. */
    private class Movil {
        @JavascriptInterface
        public String foto(String datos, String nombre) {
            try {
                if (Build.VERSION.SDK_INT < 29 && checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
                    requestPermissions(new String[] {Manifest.permission.WRITE_EXTERNAL_STORAGE}, 1);
                    return "Permite guardar fotos y vuelve a tocar el bot\u00f3n.";
                }
                ContentValues v = new ContentValues();
                v.put("_display_name", nombre);
                v.put("mime_type", "image/jpeg");
                if (Build.VERSION.SDK_INT >= 29) v.put("relative_path", "Pictures/Vivarium");
                final Uri u = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
                OutputStream s = getContentResolver().openOutputStream(u);
                s.write(Base64.decode(datos, Base64.DEFAULT));
                s.close();
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        Intent i = new Intent(Intent.ACTION_SEND);
                        i.setType("image/jpeg");
                        i.putExtra(Intent.EXTRA_STREAM, u);
                        i.setClipData(ClipData.newRawUri("", u));
                        i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        try {
                            startActivity(Intent.createChooser(i, "Compartir foto"));
                        } catch (Exception e) {
                            // La foto ya est\u00e1 en la galer\u00eda
                        }
                    }
                });
                return "Foto guardada en tu galer\u00eda.";
            } catch (Exception e) {
                return "No se pudo guardar la foto.";
            }
        }
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.atras?atras():false", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String r) {
                if (!"true".equals(r)) moveTaskToBack(true);
            }
        });
    }
}
