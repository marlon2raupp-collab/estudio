package br.duelopalito;
import java.io.*;
import java.net.*;
import java.security.MessageDigest;
import java.util.*;

/** Os arquivos do jogo: vêm dentro do APK e se atualizam pelo site. Só troca de versão quando baixou tudo e conferiu. */
public class Arquivos {
  public interface Pacote { InputStream abre(String nome) throws IOException; }
  static final class Lista { long n; final Map<String,String> soma=new HashMap<String,String>(); }
  private static final long LIMITE=64L<<20;
  private final File pasta; private final Pacote apk; private Lista fabrica; private volatile Lista ativa;

  public Arquivos(File pasta, Pacote apk) throws IOException {
    this.pasta=pasta; this.apk=apk; pasta.mkdirs();
    fabrica=le(texto(apk.abre("versao.txt"))); ativa=fabrica;
    try { Lista l=le(texto(new FileInputStream(new File(pasta,"versao.txt")))); if(l.n>fabrica.n&&completa(l))ativa=l; } catch(IOException e) { }
    File[] f=pasta.listFiles(); // sobra de versões antigas
    if(f!=null)for(File x:f)if(!x.getName().equals("versao.txt")&&!(ativa!=fabrica&&ativa.soma.containsValue(x.getName())))x.delete();
  }
  public long versao() { return ativa.n; }

  /** primeira linha: "v número"; as outras: "sha256 nome" */
  static Lista le(String t) throws IOException {
    Lista l=new Lista(); String[] ls=t.trim().split("\n");
    if(!ls[0].matches("v \\d{1,15}"))throw new IOException("lista");
    l.n=Long.parseLong(ls[0].substring(2));
    for(int i=1;i<ls.length;i++){ if(!ls[i].matches("[0-9a-f]{64} [\\w./-]+"))throw new IOException("lista"); l.soma.put(ls[i].substring(65),ls[i].substring(0,64)); }
    if(!l.soma.containsKey("index.html"))throw new IOException("lista");
    return l;
  }
  private boolean tem(String nome,String soma) { return soma.equals(fabrica.soma.get(nome))||new File(pasta,soma).isFile(); }
  private boolean completa(Lista l) { for(Map.Entry<String,String> e:l.soma.entrySet())if(!tem(e.getKey(),e.getValue()))return false; return true; }

  public InputStream abre(String nome) throws IOException {
    String s=ativa.soma.get(nome); if(s==null)return null;
    return s.equals(fabrica.soma.get(nome))?apk.abre(nome):new FileInputStream(new File(pasta,s));
  }

  /** Baixa o que mudou no site. Devolve true quando há versão nova pronta em disco; use() passa a servir ela. */
  private Lista pronta;
  public boolean baixa(String base) throws Exception {
    byte[] b=pega(base+"versao.txt?t="+System.currentTimeMillis(),1<<20); Lista l=le(new String(b,"UTF-8"));
    if(l.n<=ativa.n)return false;
    for(Map.Entry<String,String> e:l.soma.entrySet()) {
      if(tem(e.getKey(),e.getValue()))continue;
      byte[] d=pega(base+e.getKey()+"?h="+e.getValue().substring(0,12),LIMITE);
      if(!soma(d).equals(e.getValue()))throw new IOException("arquivo diferente: "+e.getKey());
      grava(d,e.getValue());
    }
    grava(b,"versao.txt"); pronta=l; return true;
  }
  public void usa() { if(pronta!=null){ativa=pronta;pronta=null;} }

  private void grava(byte[] d,String nome) throws IOException {
    File t=new File(pasta,nome+".novo"); FileOutputStream o=new FileOutputStream(t);
    try { o.write(d); o.getFD().sync(); } finally { o.close(); }
    if(!t.renameTo(new File(pasta,nome)))throw new IOException("gravar");
  }
  static String soma(byte[] d) throws Exception { StringBuilder s=new StringBuilder(); for(byte x:MessageDigest.getInstance("SHA-256").digest(d))s.append(String.format(Locale.ROOT,"%02x",x)); return s.toString(); }
  private static byte[] pega(String u,long max) throws IOException {
    HttpURLConnection c=(HttpURLConnection)new URL(u).openConnection(); c.setConnectTimeout(5000); c.setReadTimeout(15000); c.setUseCaches(false);
    try { if(c.getResponseCode()!=200)throw new IOException("http "+c.getResponseCode()); return bytes(c.getInputStream(),max); } finally { c.disconnect(); }
  }
  private static byte[] bytes(InputStream i,long max) throws IOException {
    try { ByteArrayOutputStream o=new ByteArrayOutputStream(); byte[] b=new byte[65536]; int n; while((n=i.read(b))>0){o.write(b,0,n);if(o.size()>max)throw new IOException("grande demais");} return o.toByteArray(); } finally { i.close(); }
  }
  private static String texto(InputStream i) throws IOException { return new String(bytes(i,1<<20),"UTF-8"); }
}
