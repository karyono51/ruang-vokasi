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
const OBL_MAX = 4;
function oblSlot() {
  const o = window.OB;
  return o.ds && o.ds.indexOf(o.d) > -1 ? o.ds : [o.d];
}
function oblJudulSlot(d) {
  const w = window;
  const m = w.ob2Mod(d.v2), R = w.obsRoster(d), n = d.pilih.length;
  const siapa = n === 0 ? "belum ada siswa" : n === 1 ? (R[d.pilih[0]] || {}).nama || "1 siswa" : n + " siswa";
  return "<b>" + w.esc(oblPendek(m ? m.title : d.v2, 40)) + '</b><span class="note">' + w.esc(siapa) + "</span>";
}
function oblBarHtml(d) {
  if (!d || d.id) return "";
  const L = oblSlot();
  const tab = L.length < 2 ? "" : '<div class="seg obu-slot" role="tablist" aria-label="Job yang diobservasi bersamaan">' + L.map((x, i) => '<button type="button" role="tab" aria-selected="' + (x === d) + '" aria-pressed="' + (x === d) + '" data-act="obl-slot" data-v="' + i + '">' + oblJudulSlot(x) + "</button>").join("") + "</div>";
  return tab + (L.length < OBL_MAX ? '<button type="button" class="btn small" data-act="obl-slot" data-v="job">+ Job lain</button>' : "");
}
function oblTambah() {
  const w = window, o = w.OB, asal = o.d, L = oblSlot();
  if (L.length >= OBL_MAX) return false;
  const d = w.obsBaru("siswa");
  ["guruSel", "guruNama", "kelas", "tanggal", "jam", "jenis"].forEach((k) => {
    d[k] = asal[k];
  });
  d.pilih = asal.pilih.slice();
  d.man = (asal.man || []).map((x) => ({ ...x }));
  const pakai = L.map((x) => x.v2), mods = w.ob2Mods();
  const m = mods.find((x) => pakai.indexOf(x.id) < 0 && x.kelas === d.kelas) || mods.find((x) => pakai.indexOf(x.id) < 0) || mods[0];
  Object.assign(d, { v2: m.id, mapel: m.title, materi: m.id, fmt: "", lembar: null, per: {}, nilai: {}, cat: {}, cur: "" });
  w.obsEnsure(d);
  o.ds = L.concat([d]);
  o.d = d;
  return true;
}
function oblLanjut() {
  const o = window.OB, L = oblSlot(), i = L.indexOf(o.d);
  const sisa = L.filter((x) => x !== o.d);
  o.ds = sisa.length ? sisa : null;
  if (!sisa.length) return false;
  o.d = sisa[Math.min(i, sisa.length - 1)];
  o.mode = "form";
  return true;
}
document.addEventListener("click", (e) => {
  const w = window, b = e.target.closest('[data-act="obl-slot"]'), o = w.OB;
  if (!b || !o || !o.d) return;
  w.obsFlush(o.d);
  if (b.dataset.v === "job") {
    if (!oblTambah()) return;
  } else {
    const L = oblSlot(), x = L[Number(b.dataset.v)];
    if (!x) return;
    o.ds = L;
    o.d = x;
    w.obsEnsure(x);
  }
  o.sq = "";
  w.render();
  window.scrollTo(0, 0);
});
