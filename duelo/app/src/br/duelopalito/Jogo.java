package br.duelopalito;
import android.app.Activity;
import android.content.*;
import android.media.AudioManager;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.FrameLayout;
import java.io.*;
import java.util.*;

/** Abre o jogo em tela cheia. O endereço é o do site, mas os arquivos saem do próprio aparelho. */
public class Jogo extends Activity {
  static final String CASA="marlon2raupp-collab.github.io",RAIZ="/estudio/duelo/",BASE="https://"+CASA+RAIZ;
  private WebView web; private volatile Arquivos arq; private boolean aberto; private String sala="";

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); setVolumeControlStream(AudioManager.STREAM_MUSIC);
    ritmo(); borda();
    sala=sala(getIntent());
    web=new WebView(this); web.setBackgroundColor(0); web.setVisibility(View.INVISIBLE); web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    web.setHapticFeedbackEnabled(false); web.setLongClickable(true);
    web.setOnLongClickListener(new View.OnLongClickListener(){public boolean onLongClick(View v){return true;}});
    FrameLayout f=new FrameLayout(this); f.addView(web,-1,-1); setContentView(f); cheia();
    WebSettings s=web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setTextZoom(100); s.setSupportZoom(false); s.setUseWideViewPort(true);
    web.addJavascriptInterface(new Ponte(),"AppDuelo");
    web.setWebChromeClient(new WebChromeClient());
    web.setWebViewClient(new WebViewClient(){
      @Override public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest r) { return serve(r.getUrl()); }
      @Override public boolean shouldOverrideUrlLoading(WebView w,String u) { // WhatsApp e afins abrem fora
        if(u.startsWith(BASE))return false;
        if(u.startsWith("https://"))try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(u)));}catch(ActivityNotFoundException e){}
        return true;
      }
      @Override public void onPageFinished(WebView w,String u) { web.setVisibility(View.VISIBLE); }
    });
    final Handler h=new Handler(Looper.getMainLooper());
    final Runnable abre=new Runnable(){public void run(){abre();}};
    new Thread(){@Override public void run(){
      try {
        arq=new Arquivos(new File(getFilesDir(),"jogo"),new Arquivos.Pacote(){public InputStream abre(String n)throws IOException{return getAssets().open("jogo/"+n);}});
        h.postDelayed(abre,6000); // internet lenta não segura ninguém: a versão nova entra na próxima vez
        arq.baixa(BASE);
      } catch(Exception e) { } // sem internet: joga com o que já tem
      h.post(abre);
    }}.start();
  }
  private void abre() { if(aberto||isFinishing())return; aberto=true; if(arq!=null)arq.usa(); web.loadUrl(BASE+sala); }

  private WebResourceResponse serve(Uri u) {
    if(arq==null||!CASA.equals(u.getHost())||u.getPath()==null||!u.getPath().startsWith(RAIZ))return null;
    String n=u.getPath().substring(RAIZ.length()); if(n.length()==0)n="index.html";
    try {
      InputStream i=arq.abre(n); if(i==null)return null;
      Map<String,String> c=new HashMap<String,String>(); c.put("Cache-Control","no-store");
      boolean t=n.endsWith(".html")||n.endsWith(".js")||n.endsWith(".css");
      return new WebResourceResponse(n.endsWith(".html")?"text/html":n.endsWith(".js")?"text/javascript":n.endsWith(".css")?"text/css":n.endsWith(".woff2")?"font/woff2":"application/octet-stream",t?"utf-8":null,200,"OK",c,i);
    } catch(IOException e) { return null; }
  }

  /** o que a página pode pedir ao aparelho */
  final class Ponte {
    @JavascriptInterface public boolean copia(String t) { try{((ClipboardManager)getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Duelo Palito",t));return true;}catch(RuntimeException e){return false;} }
    @JavascriptInterface public String versao() { return arq==null?"":String.valueOf(arq.versao()); }
  }

  private static String sala(Intent i) { String f=i==null||i.getData()==null?null:i.getData().getFragment(); return f!=null&&f.matches("sala-\\d{4}")?"#"+f:""; }
  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); String s=sala(i); if(s.length()==0)return; sala=s; if(aberto)web.evaluateJavascript("location.hash='"+s+"';location.reload()",null); }

  /** o jogo mira 60 quadros por segundo: pede a maior taxa da tela que seja múltipla de 60 (120, senão 60), para nenhum quadro cair fora do compasso */
  private void ritmo() {
    try {
      Display d=getWindowManager().getDefaultDisplay(); Display.Mode a=d.getMode(),m=null;
      for(Display.Mode x:d.getSupportedModes()) {
        if(x.getPhysicalWidth()!=a.getPhysicalWidth()||x.getPhysicalHeight()!=a.getPhysicalHeight())continue;
        float r=x.getRefreshRate(),resto=Math.abs(r/60f-Math.round(r/60f)); if(r<55||r>125||resto>.03f)continue;
        if(m==null||r>m.getRefreshRate())m=x;
      }
      if(m!=null){WindowManager.LayoutParams l=getWindow().getAttributes(); l.preferredDisplayModeId=m.getModeId(); getWindow().setAttributes(l);}
    } catch(RuntimeException e) { }
  }

  /** usa a tela inteira, também a faixa ao lado da câmera (Android 9 em diante). A página sabe o tamanho do recorte e afasta os botões dele */
  private void borda() {
    if(Build.VERSION.SDK_INT<28)return;
    try { WindowManager.LayoutParams l=getWindow().getAttributes(); l.getClass().getField("layoutInDisplayCutoutMode").setInt(l,1); getWindow().setAttributes(l); } catch(Exception e) { }
  }

  private void cheia() { getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE|View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY); }
  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if(f)cheia(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); cheia(); }
  @Override protected void onPause() { web.onPause(); super.onPause(); }
  @Override protected void onDestroy() { ((ViewGroup)web.getParent()).removeView(web); web.destroy(); super.onDestroy(); if(isFinishing())System.exit(0); }
  /** voltar: fecha a janela aberta ou pausa; no menu, guarda o app */
  @Override public void onBackPressed() {
    if(!aberto){moveTaskToBack(true);return;}
    web.evaluateJavascript("window.voltar?voltar():0",new ValueCallback<String>(){public void onReceiveValue(String v){if(!"1".equals(v))moveTaskToBack(true);}});
  }
}
