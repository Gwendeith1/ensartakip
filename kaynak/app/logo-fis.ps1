param([int]$x = 0)
# Ensar Asistan - Logo yanı paneli: Logo'da AÇIK fişin (sipariş/fatura) satır tablosunu okur. Yalnızca OKUR (MSAA / IAccessible).
# Program "oku" satırı yolladıkça bir kez okur ve tek satır JSON yazar; boşta bekler (işlemci harcamaz). Program kapanınca (stdin kapanır) çıkar.
# Yalnızca GÖRÜNÜR pencerelere bakar (gizli sekmelerdeki büyük listeler okunmaz); bulunan tablonun penceresi hatırlanır, sonraki okumalar yalnız ona bakar.
$ErrorActionPreference = 'Continue'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$kod = @'
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.RegularExpressions;
using Accessibility;

public static class LogoFis {
  public delegate bool EnumProc(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc f, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumChildWindows(IntPtr p, EnumProc f, IntPtr l);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int InternalGetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern bool IsWindow(IntPtr h);
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out RECT r);
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; }
  [StructLayout(LayoutKind.Sequential)] public struct POINT { public int X, Y; public POINT(int x, int y) { X = x; Y = y; } }
  [DllImport("user32.dll")] static extern IntPtr WindowFromPoint(POINT p);
  [DllImport("user32.dll")] static extern bool IsChild(IntPtr ust, IntPtr alt);
  [DllImport("user32.dll")] static extern IntPtr GetParent(IntPtr h);
  [DllImport("user32.dll")] static extern bool SetProcessDpiAwarenessContext(IntPtr c);
  [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
  // Windows %125/%150 ölçekte bu süreç "ölçekten habersiz" sayılırsa bütün konumlar küçük gelir (1920 → 1536): gerçek piksele geç
  public static void Dpi() { try { if (!SetProcessDpiAwarenessContext(new IntPtr(-4))) SetProcessDPIAware(); } catch { try { SetProcessDPIAware(); } catch { } } }
  // Logo'nun kendi bildirdiği konumlar (accLocation) ile gerçek pencere konumu farklı ölçekte olabilir: pencerenin iki ölçüsünü karşılaştırıp çevir
  static double kX = 0, kY = 0, gX = 0, gY = 0, oX = 1, oY = 1;
  static void Kalibre(IntPtr h) {
    kX = kY = gX = gY = 0; oX = oY = 1; object o; RECT r; int x, y, w, b;
    try {
      if (!GetWindowRect(h, out r) || AccessibleObjectFromWindow(h, 0, ref G, out o) != 0 || !(o is IAccessible)) return;
      ((IAccessible)o).accLocation(out x, out y, out w, out b, 0); if (w < 50 || b < 20) return;
      double sx = (r.R - r.L) / (double)w, sy = (r.B - r.T) / (double)b; if (sx < 0.4 || sx > 4 || sy < 0.4 || sy > 4) return;
      kX = x; kY = y; gX = r.L; gY = r.T; oX = sx; oY = sy;
    } catch { }
  }
  static bool Yer(IAccessible k, object id, out int x, out int y, out int w, out int h) {
    x = y = w = h = 0; try { k.accLocation(out x, out y, out w, out h, id); } catch { return false; }
    x = (int)Math.Round(gX + (x - kX) * oX); y = (int)Math.Round(gY + (y - kY) * oY); w = (int)Math.Round(w * oX); h = (int)Math.Round(h * oY); return w > 0 && h > 0;
  }
  // Logo'da arka sekmelerin pencereleri de "görünür" sayılıyor: gerçekten EN ÖNDE mi? (penceredeki birkaç noktada en üstteki pencere bu ya da çocuğu)
  static readonly double[][] NOKTA = { new[] { .1, .5 }, new[] { .3, .5 }, new[] { .5, .5 }, new[] { .2, .2 }, new[] { .4, .8 }, new[] { .15, .85 } };
  static bool Onde(IntPtr h) {
    RECT r; if (!GetWindowRect(h, out r)) return false; int w = r.R - r.L, y = r.B - r.T;
    foreach (var n in NOKTA) { IntPtr hit = WindowFromPoint(new POINT(r.L + (int)(w * n[0]), r.T + (int)(y * n[1]))); if (hit == h || IsChild(h, hit)) return true; }
    return false;
  }
  [DllImport("oleacc.dll")] static extern int AccessibleObjectFromWindow(IntPtr h, uint id, ref Guid g, [MarshalAs(UnmanagedType.IUnknown)] out object o);
  [DllImport("oleacc.dll")] static extern int AccessibleChildren(IAccessible p, int start, int n, [Out] object[] arr, out int got);

  static readonly Regex SATIR = new Regex(@"^(Satır|Satir|Row)\s+\d+$", RegexOptions.IgnoreCase);
  static readonly Regex HUCRE1 = new Regex(@"^(.*)\s+(satır|satir|row)\s+1$", RegexOptions.IgnoreCase);
  static string J(string s) {
    if (s == null) return "";
    var b = new StringBuilder();
    foreach (char c in s) { if (c == '"' || c == '\\') { b.Append('\\'); b.Append(c); } else if (c < 32) b.Append(' '); else b.Append(c); }
    return b.ToString();
  }
  static string Ad(IAccessible a, object id) { try { return a.get_accName(id) ?? ""; } catch { return ""; } }
  static string Deger(IAccessible a, object id) { try { return a.get_accValue(id) ?? ""; } catch { return ""; } }
  static int Rol(IAccessible a, object id) { try { return Convert.ToInt32(a.get_accRole(id)); } catch { return 0; } }
  static int Durum(IAccessible a, object id) { try { return Convert.ToInt32(a.get_accState(id)); } catch { return 0; } }
  static object[] Cocuklar(IAccessible a, int sinir) {
    int n = 0; try { n = a.accChildCount; } catch { return new object[0]; }
    if (n <= 0) return new object[0];
    if (n > sinir) n = sinir;
    var arr = new object[n]; int got = 0;
    try { AccessibleChildren(a, 0, n, arr, out got); } catch { return new object[0]; }
    if (got < n) Array.Resize(ref arr, got);
    return arr;
  }
  class Tablo { public List<string> sutun = new List<string>(); public List<string> satir = new List<string>(); public List<int[]> hucre = new List<int[]>(); }
  static bool yerIste = false, yalnizFis = false, dur = false; // dur: tablo fiş değil, satırlarını okumadan çık
  static List<Tablo> tablolar;
  static IntPtr okunan = IntPtr.Zero; static string yImza = "", yerImza = ""; static bool yHazir = false; static int yerSatir = 0; static DateTime yerZ, baslikZ; static List<int[]> yerler = new List<int[]>();
  static readonly Dictionary<IntPtr, List<string>> basliklar = new Dictionary<IntPtr, List<string>>();
  static string KoseYer(IAccessible ca, object[] hc, int i) { if (i < 0 || i >= hc.Length) return "-"; IAccessible ha = hc[i] as IAccessible; int x, y, w, h; return Yer(ha ?? ca, ha != null ? (object)0 : hc[i], out x, out y, out w, out h) ? x + "," + y + "," + w + "," + h : "-"; }
  static System.Diagnostics.Stopwatch saat;
  static int dugum;
  static void Gez(IAccessible a, int d, Tablo t) {
    if (a == null || d > 14 || saat.ElapsedMilliseconds > 3000 || dugum > 6000) return;
    foreach (object c in Cocuklar(a, 400)) {
      if (dur || Kes()) return; dugum++;
      IAccessible ca = c as IAccessible; object id = ca != null ? (object)0 : c; IAccessible kaynak = ca ?? a;
      if ((Durum(kaynak, id) & 0x8000) != 0) continue; // görünmez
      string ad = Ad(kaynak, id); int rol = Rol(kaynak, id);
      if ((rol == 28 || rol == 34) && SATIR.IsMatch(ad.Trim())) {
        if (t == null) { t = new Tablo(); tablolar.Add(t); }
        if (t.satir.Count >= 200) continue;
        if (yalnizFis && t.satir.Count == 1 && t.sutun.Count > 0 && !FisTablosu(t)) { dur = true; return; }
        t.satir.Add(Deger(kaynak, id));
        if (yerIste && ca != null && t.satir.Count <= 12) {
          int sr = t.satir.Count - 1; object[] hc = null;
          if (sr == 0) { hc = Cocuklar(ca, 60); yImza = okunan + "|" + KoseYer(ca, hc, 0) + "|" + KoseYer(ca, hc, hc.Length - 1); yHazir = yalnizFis && yImza == yerImza && (DateTime.Now - yerZ).TotalSeconds < 6; }
          if (yHazir && sr < yerSatir) { foreach (var q in yerler) if (q[0] == sr) t.hucre.Add(q); } // tablo yerinden oynamadı: konumlar yeniden sorulmaz
          else { int si = 0; foreach (object h in hc ?? Cocuklar(ca, 60)) { IAccessible ha = h as IAccessible; object hid = ha != null ? (object)0 : h; int hx, hy, hw, hh; if ((Durum(ha ?? ca, hid) & 0x8000) == 0 && Yer(ha ?? ca, hid, out hx, out hy, out hw, out hh)) t.hucre.Add(new[] { sr, si, hx, hy, hw, hh }); si++; } }
        }
        List<string> bs; if (yalnizFis && t.sutun.Count == 0 && basliklar.TryGetValue(okunan, out bs) && (DateTime.Now - baslikZ).TotalSeconds < 20) t.sutun = bs;
        if (t.sutun.Count == 0 && ca != null) {
          foreach (object h in Cocuklar(ca, 200)) {
            IAccessible ha = h as IAccessible; object hid = ha != null ? (object)0 : h; IAccessible hk = ha ?? ca;
            var m = HUCRE1.Match(Ad(hk, hid).Trim()); t.sutun.Add(m.Success ? m.Groups[1].Value.Trim() : "");
          }
        }
        continue;
      }
      if (ca != null) Gez(ca, d + 1, rol == 24 || rol == 33 ? null : t);
    }
  }
  static bool FisTablosu(Tablo t) {
    string s = string.Join("|", t.sutun).ToUpperInvariant();
    return s.Contains("TOPLAM TUTAR") && (s.Contains("BİRİM FİYAT") || s.Contains("BIRIM FIYAT") || s.Contains("NET FİYAT") || s.Contains("NET FIYAT"));
  }
  static IntPtr hatirla = IntPtr.Zero; static int onSay = -1, arkaSay = -1;
  static Guid G = new Guid("618736E0-3C3D-11CF-810C-00AA00389B71");
  static List<Tablo> PencereOku(IntPtr h) {
    tablolar = new List<Tablo>(); dur = false; okunan = h; yHazir = false; if (yerIste) Kalibre(h);
    object o; try { if (AccessibleObjectFromWindow(h, 0xFFFFFFFC, ref G, out o) == 0 && o is IAccessible) Gez((IAccessible)o, 0, null); } catch { }
    return tablolar;
  }
  // Form okuma (Cari Kart ve açık fişin üst / alt alanları): etiket 41, kutu 42, işaret kutusu 44, açılır liste 46. Yalnızca OKUR.
  // 2.2: ağaç gezilmez (1 sn sürüyordu). Her alan ayrı bir Windows penceresi: görünen alt pencereler Win32 ile sayılır (Logo'ya mesaj gitmez),
  // yalnız ilk kez görülenlerin türü ve adı sorulur, sonraki okumalarda yalnız kutuların değeri alınır. Yer doğrudan GetWindowRect'ten gelir.
  class Oge { public IAccessible k; public object id; public int rol; public string ad; public int x, y, w, h; }
  class FormB { public IntPtr pen = IntPtr.Zero; public Dictionary<IntPtr, Oge> o = new Dictionary<IntPtr, Oge>(); public DateTime z; public bool agac; public List<Oge> l; public string imza = ""; }
  static readonly Dictionary<IntPtr, FormB> formlar = new Dictionary<IntPtr, FormB>();
  static StringBuilder ogeler; static int ogeSay;
  static int DurumH(Oge o) { try { return Convert.ToInt32(o.k.get_accState(o.id)); } catch { return 0x8000; } }
  static List<IntPtr> Gorunen(IntPtr pen) { var l = new List<IntPtr>(); EnumChildWindows(pen, (h, x) => { if (IsWindowVisible(h)) l.Add(h); return l.Count < 1500; }, IntPtr.Zero); return l; }
  static Oge OgeYap(IntPtr h) {
    object a; try { if (AccessibleObjectFromWindow(h, 0xFFFFFFFC, ref G, out a) != 0 || !(a is IAccessible)) return null; } catch { return null; }
    var k = (IAccessible)a; object id = 0; int rol = Rol(k, id); dugum++;
    if (rol != 41 && rol != 42 && rol != 44 && rol != 45 && rol != 46) return null;
    return new Oge { k = k, id = id, rol = rol, ad = Ad(k, id) };
  }
  // yedek yol: pencere pencere okuma alan bulamazsa eski ağaç gezme
  static void Topla(IAccessible a, int d, List<Oge> l) {
    if (a == null || d > 18 || saat.ElapsedMilliseconds > 3000 || dugum > 4000 || l.Count > 400) return;
    foreach (object c in Cocuklar(a, 300)) {
      dugum++;
      IAccessible ca = c as IAccessible; object id = ca != null ? (object)0 : c; IAccessible k = ca ?? a;
      if ((Durum(k, id) & 0x8000) != 0) continue;
      int rol = Rol(k, id);
      if (rol == 24 || rol == 28 || rol == 33 || rol == 34) continue;
      if (rol == 41 || rol == 42 || rol == 44 || rol == 45 || rol == 46) {
        int x, y, w, h; if (Yer(k, id, out x, out y, out w, out h)) l.Add(new Oge { k = k, id = id, rol = rol, ad = Ad(k, id), x = x, y = y, w = w, h = h });
      }
      if (ca != null) Topla(ca, d + 1, l);
    }
  }
  static string FormOku(string tur, IntPtr pen) {
    saat = System.Diagnostics.Stopwatch.StartNew(); dugum = 0; FormB f;
    if (formlar.Count > 12) formlar.Clear();
    if (!formlar.TryGetValue(pen, out f) || (DateTime.Now - f.z).TotalSeconds > 120) { f = new FormB { pen = pen, z = DateTime.Now }; formlar[pen] = f; }
    var l = new List<Oge>(); int kutu = 0, etiket = 0;
    if (!f.agac) {
      foreach (var h in Gorunen(pen)) {
        Oge o; if (!f.o.TryGetValue(h, out o)) { o = OgeYap(h); f.o[h] = o; }
        if (o == null) continue; RECT r; if (!GetWindowRect(h, out r) || r.R <= r.L || r.B <= r.T) continue;
        o.x = r.L; o.y = r.T; o.w = r.R - r.L; o.h = r.B - r.T; l.Add(o); if (o.rol == 42) kutu++; else if (o.rol == 41) etiket++;
      }
      if (kutu < 6 || etiket < 6) f.agac = true;
    }
    if (f.agac) {
      RECT pr; GetWindowRect(pen, out pr); long m = 17; foreach (var h in Gorunen(pen)) unchecked { m = m * 31 + h.ToInt64(); }
      string im = m + "|" + pr.L + "|" + pr.T + "|" + pr.R + "|" + pr.B; // görünen kutular ve yer aynıysa ağaç yeniden gezilmez
      if (f.l == null || f.imza != im) { f.l = new List<Oge>(); f.imza = im; Kalibre(pen); object a; try { if (AccessibleObjectFromWindow(pen, 0xFFFFFFFC, ref G, out a) == 0 && a is IAccessible) Topla((IAccessible)a, 0, f.l); } catch { } }
      l = f.l;
    }
    var sb = new StringBuilder("{\"" + tur + "\":true,\"yol\":\"" + (f.agac ? "agac" : "pencere") + "\",\"ogeler\":[");
    for (int i = 0; i < l.Count; i++) { var o = l[i]; string ad = o.ad.Length > 120 ? o.ad.Substring(0, 120) : o.ad, v = o.rol == 41 ? "" : o.rol == 44 || o.rol == 45 ? ((DurumH(o) & 0x10) != 0 ? "1" : "0") : Deger(o.k, o.id); if (v.Length > 300) v = v.Substring(0, 300);
      if (i > 0) sb.Append(","); sb.Append("[" + o.rol + ",\"" + J(ad) + "\",\"" + J(v) + "\"," + o.x + "," + o.y + "," + o.w + "," + o.h + "]"); }
    sb.Append("],\"ms\":" + saat.ElapsedMilliseconds + ",\"dugum\":" + dugum + "}"); return sb.ToString();
  }
  [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);
  [DllImport("user32.dll")] static extern IntPtr GetWindow(IntPtr h, uint k);
  [StructLayout(LayoutKind.Sequential)] public struct GUI { public int cb, flags; public IntPtr active, focus, capture, menu, move, caret; public RECT rc; }
  [DllImport("user32.dll")] static extern bool GetGUIThreadInfo(uint t, ref GUI g);
  [ThreadStatic] static IntPtr anaP; [ThreadStatic] static IntPtr mdiP; // nöbet ayrı iş parçacığında
  static IntPtr Ana() {
    if (anaP != IntPtr.Zero && IsWindow(anaP) && IsWindowVisible(anaP)) return anaP; anaP = IntPtr.Zero; mdiP = IntPtr.Zero;
    EnumWindows((h, l) => { if (!IsWindowVisible(h)) return true; var s = new StringBuilder(512); InternalGetWindowText(h, s, 512); if (s.ToString().Contains("Logo Asistan")) { anaP = h; return false; } return true; }, IntPtr.Zero);
    return anaP;
  }
  // en öndeki sekmenin sayfası: MDICLIENT'in z sırasında ilk görünen çocuğu
  static IntPtr Sayfa(IntPtr ana) {
    if (mdiP == IntPtr.Zero || !IsWindow(mdiP)) { mdiP = IntPtr.Zero; var c = new StringBuilder(128); EnumChildWindows(ana, (h, l) => { c.Length = 0; GetClassName(h, c, 128); if (c.ToString().ToUpperInvariant().Contains("MDICLIENT")) { mdiP = h; return false; } return true; }, IntPtr.Zero); }
    if (mdiP == IntPtr.Zero) return IntPtr.Zero;
    IntPtr ilk = IntPtr.Zero; int n = 0;
    for (IntPtr h = GetWindow(mdiP, 5); h != IntPtr.Zero && n < 40; h = GetWindow(h, 2), n++) { if (!IsWindowVisible(h)) continue; if (ilk == IntPtr.Zero) ilk = h; if (Onde(h)) return h; }
    return ilk;
  }
  [DllImport("user32.dll", EntryPoint = "GetWindowLong")] static extern int GetWindowLongA(IntPtr h, int i);
  // Hızlı nöbet: Logo öne mi, hangi sekme önde, hangi kutular görünüyor, imleç nerede, Cari Kart açık mı. Yalnız Win32 sorgusu: Logo'ya hiç mesaj gitmez.
  public static string Iz() {
    IntPtr ana = Ana(); if (ana == IntPtr.Zero) return "{\"iz\":\"\",\"on\":\"\"}";
    uint pid, onPid; uint tid = GetWindowThreadProcessId(ana, out pid); GetWindowThreadProcessId(GetForegroundWindow(), out onPid); RECT r; GetWindowRect(ana, out r);
    IntPtr sy = Sayfa(ana); long k = 17; int n = 0;
    if (pid == onPid && sy != IntPtr.Zero) EnumChildWindows(sy, (h, l) => { if (IsWindowVisible(h)) { unchecked { k = k * 31 + h.ToInt64(); } n++; } return n < 1500; }, IntPtr.Zero);
    // üstten alta sırayla: fişin (ya da açık Cari Kart'ın) üstünde duran Logo pencereleri 'engel' olur, oralara kutu çizilmez
    IntPtr cari = IntPtr.Zero; var engel = new List<string>();
    EnumWindows((h, l) => { if (!IsWindowVisible(h)) return true; uint p; GetWindowThreadProcessId(h, out p); if (p != pid) return true; if (h == ana) return false;
      var s = new StringBuilder(64); InternalGetWindowText(h, s, 64); if (s.ToString().Trim().StartsWith("Cari Kart")) { cari = h; return false; }
      RECT e; if ((GetWindowLongA(h, -20) & 0x20) == 0 && GetWindowRect(h, out e) && e.R - e.L >= 30 && e.B - e.T >= 20 && engel.Count < 12) engel.Add("[" + e.L + "," + e.T + "," + e.R + "," + e.B + "]"); return true; }, IntPtr.Zero);
    var g = new GUI(); g.cb = Marshal.SizeOf(typeof(GUI)); long od = GetGUIThreadInfo(tid, ref g) ? g.focus.ToInt64() : 0;
    return "{\"iz\":\"" + k + "\",\"sayfa\":\"" + sy.ToInt64() + "\",\"odak\":\"" + od + "\",\"cari\":\"" + cari.ToInt64() + "\",\"engel\":[" + string.Join(",", engel.ToArray()) + "],\"on\":\"" + (pid == onPid ? "1" : "0") + "|" + (IsIconic(ana) ? "1" : "0") + "|" + r.L + "|" + r.T + "|" + r.R + "|" + r.B + "\"}";
  }
  // Nöbet kendi iş parçacığında döner ve yalnız DEĞİŞİNCE satır yollar: uzun bir satır okuması sürerken de sekme / pencere değişimi anında bildirilir
  static volatile int degisim = 0; static int okuBas = 0, kesildi = 0;
  static bool Kes() { return yalnizFis && kesildi < 3 && degisim != okuBas; }
  public static void Nobet() {
    var t = new System.Threading.Thread(() => {
      string son = "", sonK = ""; var sa = System.Diagnostics.Stopwatch.StartNew();
      while (true) {
        int bekle = 1000;
        try {
          string v = Iz(); bool var = !v.Contains("\"on\":\"\""), onde = v.Contains("\"on\":\"1|"); bekle = !var ? 1000 : onde ? 40 : 90;
          int i = v.IndexOf(",\"odak\""); string k = i > 0 ? v.Substring(0, i) : v; if (k != sonK) { sonK = k; degisim++; }
          if (v != son || sa.ElapsedMilliseconds > 1500) { son = v; sa.Restart(); Console.Out.WriteLine("{\"nobet\":true," + v.Substring(1)); Console.Out.Flush(); }
        } catch { }
        System.Threading.Thread.Sleep(bekle);
      }
    });
    t.IsBackground = true; t.Start();
  }
  // açık fişin sayfasındaki alanlar
  public static string Form() {
    IntPtr ana = Ana(), sy = ana == IntPtr.Zero ? IntPtr.Zero : Sayfa(ana);
    if (sy == IntPtr.Zero || hatirla == IntPtr.Zero || !IsWindow(hatirla) || !IsChild(sy, hatirla)) return "{\"form\":true,\"yok\":true}"; // önde fiş yok
    return FormOku("form", sy);
  }
  // sayfa → o sayfadaki fiş tablosu: sekmeler arasında gidip gelince yeniden aranmaz
  static readonly Dictionary<IntPtr, IntPtr> tabloYeri = new Dictionary<IntPtr, IntPtr>();
  // Teşhis: görünen tüm alt pencereler (sınıf, boyut) + bulunan tüm tablolar (sütun + ilk satır) + en büyük pencerenin ilk öğeleri. Yalnızca OKUR.
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr h, StringBuilder s, int n);
  public static string Tani() {
    saat = System.Diagnostics.Stopwatch.StartNew(); dugum = 0; yalnizFis = false; yerIste = false;
    IntPtr ana = IntPtr.Zero;
    EnumWindows((h, l) => { if (!IsWindowVisible(h)) return true; var s = new StringBuilder(512); InternalGetWindowText(h, s, 512); if (s.ToString().Contains("Logo Asistan")) { ana = h; return false; } return true; }, IntPtr.Zero);
    if (ana == IntPtr.Zero) return "{\"tani\":true,\"hata\":\"Logo yok\"}";
    var pen = new List<KeyValuePair<long, IntPtr>>(); var sb = new StringBuilder("{\"tani\":true,\"pencereler\":[");
    int i = 0;
    EnumChildWindows(ana, (h, l) => { if (!IsWindowVisible(h)) return true; RECT r; GetWindowRect(h, out r); long w = r.R - r.L, y = r.B - r.T; if (w < 200 || y < 40) return true;
      var c = new StringBuilder(128); GetClassName(h, c, 128); bool on = Onde(h); if (on) pen.Add(new KeyValuePair<long, IntPtr>(w * y, h));
      if (i++ < 60) { if (i > 1) sb.Append(","); sb.Append("\"" + J(c.ToString().Replace("WindowsForms10.", "WF.")) + " " + w + "x" + y + (on ? " ÖN" : "") + "\""); } return true; }, IntPtr.Zero);
    sb.Append("],\"tablolar\":[");
    pen.Sort((p, q) => p.Key.CompareTo(q.Key)); int tn = 0; var gor = new HashSet<string>();
    foreach (var kv in pen) {
      if (saat.ElapsedMilliseconds > 8000) break;
      foreach (var t in PencereOku(kv.Value)) {
        string ilk = t.satir.Count > 0 ? t.satir[0] : ""; string anahtar = string.Join("|", t.sutun) + "#" + ilk; if (gor.Contains(anahtar)) continue; gor.Add(anahtar);
        if (tn++ > 0) sb.Append(","); if (tn > 12) break;
        sb.Append("{\"satirSay\":" + t.satir.Count + ",\"sutun\":\"" + J(string.Join("|", t.sutun)) + "\",\"ilk\":\"" + J(ilk.Length > 300 ? ilk.Substring(0, 300) : ilk) + "\"}");
      }
    }
    sb.Append("],\"ogeler\":[");
    // en büyük görünür pencerede ilk 150 öğe: rol:ad=değer (tablo neden tanınmadı)
    if (pen.Count > 0) { ogeler = new StringBuilder(); ogeSay = 0; object o; try { if (AccessibleObjectFromWindow(pen[pen.Count - 1].Value, 0xFFFFFFFC, ref G, out o) == 0 && o is IAccessible) TaniTopla((IAccessible)o, 0); } catch { } sb.Append(ogeler.ToString()); }
    sb.Append("],\"ms\":" + saat.ElapsedMilliseconds + "}");
    return sb.ToString();
  }
  static void TaniTopla(IAccessible a, int d) {
    if (a == null || d > 12 || ogeSay > 150 || saat.ElapsedMilliseconds > 12000) return;
    foreach (object c in Cocuklar(a, 60)) {
      IAccessible ca = c as IAccessible; object id = ca != null ? (object)0 : c; IAccessible k = ca ?? a;
      int rol = Rol(k, id), st = Durum(k, id); string ad = Ad(k, id), dg = Deger(k, id);
      if (ogeSay > 0) ogeler.Append(",");
      ogeler.Append("\"" + d + ":" + rol + ((st & 0x8000) != 0 ? "g" : "") + ":" + J(ad.Length > 40 ? ad.Substring(0, 40) : ad) + "=" + J(dg.Length > 60 ? dg.Substring(0, 60) : dg) + "\""); ogeSay++;
      if (ca != null) TaniTopla(ca, d + 1);
      if (ogeSay > 150) return;
    }
  }
  public static string Cari() {
    saat = System.Diagnostics.Stopwatch.StartNew(); dugum = 0;
    IntPtr pen = IntPtr.Zero;
    EnumWindows((h, l) => { if (!IsWindowVisible(h)) return true; var s = new StringBuilder(256); InternalGetWindowText(h, s, 256); if (s.ToString().Trim().StartsWith("Cari Kart")) { pen = h; return false; } return true; }, IntPtr.Zero);
    if (pen == IntPtr.Zero) return "{\"cari\":true,\"yok\":true}";
    return FormOku("cari", pen);
  }
  // Ziraat tahsilatı: "Cari Tahsilat Formu" (tarih) ve üstünde açılan "Kredi Kartı Tahsilatı" (tutar, banka, taksit, açıklama). Yalnızca OKUR.
  static readonly Dictionary<IntPtr, Oge> dugmeler = new Dictionary<IntPtr, Oge>();
  static string Dugmeler(IntPtr pen) { // teşhis: düğmelerin adı ve basılabilir mi (Yazdır kaydedince mi açılıyor)
    var sb = new StringBuilder("["); int n = 0; if (dugmeler.Count > 200) dugmeler.Clear();
    foreach (var h in Gorunen(pen)) {
      Oge o; if (!dugmeler.TryGetValue(h, out o)) { object a; o = null; try { if (AccessibleObjectFromWindow(h, 0xFFFFFFFC, ref G, out a) == 0 && a is IAccessible) { var k = (IAccessible)a; if (Rol(k, 0) == 43) o = new Oge { k = k, id = 0, rol = 43, ad = Ad(k, 0) }; } } catch { } dugmeler[h] = o; }
      if (o == null || n >= 12) continue; if (n++ > 0) sb.Append(","); sb.Append("[\"" + J(o.ad.Length > 40 ? o.ad.Substring(0, 40) : o.ad) + "\"," + ((DurumH(o) & 1) != 0 ? "0" : "1") + "]");
    }
    return sb.Append("]").ToString();
  }
  public static string Tahsilat() {
    IntPtr form = IntPtr.Zero, kart = IntPtr.Zero;
    EnumWindows((h, l) => { if (!IsWindowVisible(h)) return true; var s = new StringBuilder(128); InternalGetWindowText(h, s, 128); string t = s.ToString().Trim();
      if (form == IntPtr.Zero && t.StartsWith("Cari Tahsilat")) form = h; else if (kart == IntPtr.Zero && t.StartsWith("Kredi Kart") && t.Contains("Tahsilat")) kart = h; return true; }, IntPtr.Zero);
    string f = form == IntPtr.Zero ? "null" : FormOku("form", form), k2 = kart == IntPtr.Zero ? "null" : FormOku("kart", kart);
    return "{\"tahsilat\":true,\"form\":" + f + ",\"kart\":" + k2 + ",\"dugme\":" + (form == IntPtr.Zero ? "[]" : Dugmeler(form)) + "}";
  }
  public static string Oku(bool yer) {
    yerIste = yer; yalnizFis = true; okuBas = degisim;
    saat = System.Diagnostics.Stopwatch.StartNew(); dugum = 0;
    IntPtr ana = Ana(); if (ana == IntPtr.Zero) return "{\"hata\":\"Logo Asistan penceresi yok\"}";
    IntPtr sy = Sayfa(ana), kok = sy != IntPtr.Zero ? sy : ana; Tablo bulunan = null; string kaynak = "hafiza"; IntPtr bilinen;
    if (tabloYeri.TryGetValue(kok, out bilinen)) hatirla = bilinen;
    if (hatirla != IntPtr.Zero && IsWindow(hatirla) && IsWindowVisible(hatirla) && IsChild(kok, hatirla)) { foreach (var t in PencereOku(hatirla)) if (FisTablosu(t)) { bulunan = t; break; } }
    if (bulunan == null) {
      kaynak = "arama"; hatirla = IntPtr.Zero; if (tabloYeri.Count > 30) tabloYeri.Clear();
      var aday = new List<KeyValuePair<long, IntPtr>>(); int arka = 0;
      foreach (IntPtr h in Gorunen(kok)) { RECT r; GetWindowRect(h, out r); long w = r.R - r.L, y = r.B - r.T; if (w < 300 || y < 60) continue; if (sy == IntPtr.Zero && !Onde(h)) { arka++; continue; }
        // tablo pencereleri (rol 24) önce, sonra küçükten büyüğe
        int rol = 0; object o; try { if (AccessibleObjectFromWindow(h, 0xFFFFFFFC, ref G, out o) == 0 && o is IAccessible) rol = Rol((IAccessible)o, 0); } catch { }
        aday.Add(new KeyValuePair<long, IntPtr>((rol == 24 ? 0L : 1000000000L) + w * y, h)); }
      onSay = aday.Count; arkaSay = arka; aday.Sort((p, q) => p.Key.CompareTo(q.Key));
      foreach (var kv in aday) {
        if (saat.ElapsedMilliseconds > 3000) break;
        foreach (var t in PencereOku(kv.Value)) if (FisTablosu(t)) { bulunan = t; hatirla = kv.Value; tabloYeri[kok] = kv.Value; break; }
        if (bulunan != null) break;
      }
    }
    if (Kes()) { kesildi++; return "{\"kes\":true,\"ms\":" + saat.ElapsedMilliseconds + "}"; } // okurken sayfa değişti: yarım sonucu yollama
    kesildi = 0;
    if (bulunan != null && (!basliklar.ContainsKey(hatirla) || (DateTime.Now - baslikZ).TotalSeconds >= 20)) { basliklar.Clear(); basliklar[hatirla] = bulunan.sutun; baslikZ = DateTime.Now; }
    if (bulunan != null && yerIste && !yHazir) { yerler = bulunan.hucre; yerImza = yImza; yerSatir = Math.Min(12, bulunan.satir.Count); yerZ = DateTime.Now; }
    var sb = new StringBuilder();
    sb.Append("{\"s\":7,\"ms\":" + saat.ElapsedMilliseconds + ",\"dugum\":" + dugum + ",\"kaynak\":\"" + kaynak + "\",\"onde\":" + onSay + ",\"arka\":" + arkaSay);
    if (bulunan != null) {
      sb.Append(",\"sutun\":[");
      for (int i = 0; i < bulunan.sutun.Count; i++) { if (i > 0) sb.Append(","); sb.Append("\"" + J(bulunan.sutun[i]) + "\""); }
      sb.Append("],\"satir\":[");
      for (int i = 0; i < bulunan.satir.Count; i++) { if (i > 0) sb.Append(","); sb.Append("\"" + J(bulunan.satir[i]) + "\""); }
      sb.Append("]"); RECT yr; if (hatirla != IntPtr.Zero && GetWindowRect(hatirla, out yr)) sb.Append(",\"yer\":[" + yr.L + "," + yr.T + "," + (yr.R - yr.L) + "," + (yr.B - yr.T) + "]");
      if (bulunan.hucre.Count > 0) { sb.Append(",\"hucre\":["); for (int i = 0; i < bulunan.hucre.Count; i++) { if (i > 0) sb.Append(","); sb.Append("[" + string.Join(",", bulunan.hucre[i]) + "]"); } sb.Append("]"); }
    } else sb.Append(",\"yok\":true");
    sb.Append("}");
    return sb.ToString();
  }
}
'@
# -IgnoreWarnings: Windows PowerShell derleyici UYARISINI da hata sayar (2.1.0'da kullanılmayan bir alan yüzünden okuyucu hiç açılmadı)
try { Add-Type -TypeDefinition $kod -ReferencedAssemblies 'Accessibility' -IgnoreWarnings } catch { [Console]::Out.WriteLine('{"hata":"Add-Type: ' + ($_.Exception.Message -replace '["\\\r\n\t]', ' ').PadRight(160).Substring(0, 160).Trim() + '"}'); [Console]::Out.Flush(); exit 1 }
[LogoFis]::Dpi()
[Console]::Out.WriteLine('{"hazir":true}'); [Console]::Out.Flush()
try { [LogoFis]::Nobet() } catch { }
while ($true) {
  $l = [Console]::In.ReadLine()
  if ($l -eq $null) { exit }
  if ($l -eq 'iz') { $s = '{"iz":"hata"}'; try { $s = [LogoFis]::Iz() } catch { }; [Console]::Out.WriteLine($s); [Console]::Out.Flush(); continue }
  if ($l.Trim() -eq 'tani') { $s = '{"tani":true,"hata":"tani"}'; try { $s = [LogoFis]::Tani() } catch { $s = '{"tani":true,"hata":"' + ($_.Exception.Message -replace '["\\]', ' ') + '"}' }; [Console]::Out.WriteLine($s); [Console]::Out.Flush(); continue }
  if ($l.Trim() -eq 'cari') { $s = '{"hata":"cari"}'; try { $s = [LogoFis]::Cari() } catch { $s = '{"hata":"' + ($_.Exception.Message -replace '["\\]', ' ') + '"}' }; [Console]::Out.WriteLine($s); [Console]::Out.Flush(); continue }
  if ($l.Trim() -eq 'tahsilat') { $s = '{"hata":"tahsilat"}'; try { $s = [LogoFis]::Tahsilat() } catch { $s = '{"hata":"' + ($_.Exception.Message -replace '["\\]', ' ') + '"}' }; [Console]::Out.WriteLine($s); [Console]::Out.Flush(); continue }
  if ($l.Trim() -eq 'form') { $s = '{"form":true,"hata":"form"}'; try { $s = [LogoFis]::Form() } catch { $s = '{"form":true,"hata":"' + ($_.Exception.Message -replace '["\\]', ' ') + '"}' }; [Console]::Out.WriteLine($s); [Console]::Out.Flush(); continue }
  if ($l.Trim() -eq 'oku' -or $l.Trim() -eq 'oku yer') { $s = '{"hata":"okuma"}'; try { $s = [LogoFis]::Oku($l.Trim() -eq 'oku yer') } catch { $s = '{"hata":"' + ($_.Exception.Message -replace '["\\]', ' ') + '"}' }; [Console]::Out.WriteLine($s); [Console]::Out.Flush() }
}
