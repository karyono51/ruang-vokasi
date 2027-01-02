/* Hasil build. Sumber: react/src/skrip/observasi-lkpd.ts */
function oblPendek(s, n) {
  const t = String(s == null ? "" : s).replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n - 1).trim() + "…" : t;
}
function oblLangkah(m) {
  return (m.steps || []).filter((x) => oblPendek(x && x[0], 140) !== "");
}
function oblSusun(m) {
  const gabung = (a) => oblPendek((a || []).map((x) => String(x).trim()).filter(Boolean).join("; "), 160);
  const periksa = gabung((m.checks || []).map((r) => r && r[0]));
  const standar = gabung((m.checks || []).filter((r) => r && r[1]).map((r) => r[0] + ": " + r[1]));
  const grup = [
    ["a", "A. Persiapan", [
      ["Memakai pakaian kerja dan APD (wearpack, sepatu, sarung tangan)", ""],
      ["Menyiapkan alat dan bahan sesuai kebutuhan pekerjaan", gabung(m.tools)],
      ["Memeriksa kondisi alat ukur sebelum dipakai", ""],
      ["Memposisikan sepeda motor dengan aman (standar tengah/dudukan)", ""]
    ]],
    ["b", "B. Proses kerja", oblLangkah(m).map((x) => [oblPendek(x[0], 140), oblPendek(x[2], 160)])],
    ["c", "C. K3 dan lingkungan", [
      ["Menerapkan K3 selama bekerja", gabung(m.safety)],
      ["Menangani oli bekas dan limbah dengan benar", ""],
      ["Merapikan dan membersihkan area kerja serta alat setelah selesai", ""]
    ]],
    ["d", "D. Hasil dan waktu", [
      ["Menyelesaikan pekerjaan dalam " + (Number(m.duration) || 45) + " menit", ""],
      ["Mengisi hasil pemeriksaan dengan jujur dan lengkap", periksa],
      ["Menarik kesimpulan sesuai standar/spesifikasi", standar]
    ]]
  ];
  const aspek = [];
  grup.forEach(([p, g, t]) => t.forEach(([n, ket], i) => {
    aspek.push({ id: p + (i + 1), g, n, ket, d: {}, ...p === "c" && i === 0 ? { stop: true } : {} });
  }));
  aspek.forEach((a) => {
    a.b = 100 / aspek.length;
  });
  return { format: "ukk", mod: m.id, aspek, indikator: [], panduan: [], henti: "Hentikan praktik bila siswa mengabaikan K3 (skala 1 pada Menerapkan K3)." };
}
function oblPunyaRubrik(m) {
  return !!(m && m.v2 && m.v2.obs && m.v2.obs.aspek && m.v2.obs.aspek.length);
}
function oblBisa(m) {
  const w = window;
  if (oblPunyaRubrik(m)) return true;
  if (!m || m.active === false || typeof w.lkBuiltin === "function" && w.lkBuiltin(m.id)) return false;
  return oblLangkah(m).length > 0 && (typeof w.lkBolehLihat !== "function" || w.lkBolehLihat(m));
}
function oblFormatAwal(m) {
  const w = window;
  if (!oblPunyaRubrik(m)) return "ukk";
  if (typeof w.lkBuiltin !== "function" || w.lkBuiltin(m.id)) return "rubrik";
  const tanda = (o) => (o && o.aspek || []).map((a) => a.n + "|" + a.b).join("/");
  const asal = (w.LKPD_DEFAULT_MODULES || []).map((x) => tanda(x.v2 && x.v2.obs));
  if (typeof w.lksObsUmum === "function") asal.push(tanda(w.lksObsUmum("")));
  return asal.indexOf(tanda(m.v2.obs)) > -1 ? "ukk" : "rubrik";
}
function oblDraf(m, d) {
  const f = d && d.fmt || oblFormatAwal(m);
  if (f !== "ukk") return m.v2.obs;
  if (!d) return oblSusun(m);
  if (!d.lembar || d.lembar.mod !== m.id) d.lembar = oblSusun(m);
  return d.lembar;
}
function oblRekam(m, p) {
  return p && p.lembar || m && m.v2 && m.v2.obs || null;
}
