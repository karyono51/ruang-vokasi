/* Hasil build. Sumber: react/src/skrip/observasi-rekap.ts */
const obrG = () => window;
function obrKunci(r) {
  const p = window.obsPay(r);
  return p.v === 2 ? "v2:" + p.mod : "l:" + String(r.mapel || "-");
}
function obrNama(s) {
  return String(s || "").trim().replace(/\s+/g, " ").toLowerCase();
}
function obrData(kelas) {
  const w = window;
  const L = w.obsVisible("siswa").filter((r) => r.kelas === kelas);
  const akun = obrG().S.users.filter((u) => w.hasRole(u, "siswa") && u.kelas === kelas && u.aktif !== false && w.schAkunOk(u) && w.akunTampil(u));
  const baris = akun.map((u) => ({ id: u.id, nama: u.nama, sel: {} }));
  const perId = new Map(baris.map((b) => [b.id, b]));
  const perNama = new Map(baris.map((b) => [obrNama(b.nama), b]));
  const job = /* @__PURE__ */ new Map();
  let terisi = 0;
  L.forEach((r) => {
    const k = obrKunci(r);
    if (!job.has(k)) job.set(k, { k, judul: String(r.mapel || w.obsPay(r).mod || "-") });
    let b = r.guruId && perId.get(r.guruId) || perNama.get(obrNama(r.guru));
    if (!b) {
      b = { id: "", nama: r.guru, sel: {} };
      baris.push(b);
      perNama.set(obrNama(r.guru), b);
    }
    if (!b.sel[k]) {
      b.sel[k] = r;
      terisi++;
    }
  });
  const urut = (w.LKPD_MODULES || []).map((m) => "v2:" + m.id);
  const pos = (k) => {
    const i = urut.indexOf(k);
    return i < 0 ? urut.length : i;
  };
  const kolom = [...job.values()].sort((a, b) => pos(a.k) - pos(b.k) || a.judul.localeCompare(b.judul));
  baris.sort((a, b) => String(a.nama).localeCompare(String(b.nama)));
  baris.forEach((b) => {
    const v = kolom.filter((j) => b.sel[j.k]).map((j) => +b.sel[j.k].skor || 0);
    b.selesai = v.length;
    b.rata = v.length ? Math.round(v.reduce((t, x) => t + x, 0) / v.length) : null;
  });
  return { job: kolom, siswa: baris, terisi };
}
function obrKelas() {
  const w = window;
  if (obrG().OB.rk && obrG().KELAS[obrG().OB.rk]) return obrG().OB.rk;
  const ada = w.obsVisible("siswa").find((r) => obrG().KELAS[r.kelas]);
  return obrG().OB.rk = ada ? ada.kelas : Object.keys(obrG().KELAS)[0];
}
function obrView() {
  const w = window, e = w.esc, k = obrKelas(), D = obrData(k);
  const opsi = Object.keys(obrG().KELAS).map((x) => '<option value="' + x + '"' + (x === k ? " selected" : "") + ">Kelas " + x + "</option>").join("");
  const kepala = '<tr><th class="obr-nama">Siswa</th><th>Rata</th>' + D.job.map((j, i) => '<th title="' + e(j.judul) + '">J' + (i + 1) + "</th>").join("") + "</tr>";
  const isi = D.siswa.map((b) => '<tr><th class="obr-nama" scope="row">' + e(b.nama) + '</th><td class="obr-rata">' + (b.rata === null ? "–" : b.rata) + "</td>" + D.job.map((j, i) => {
    const r = b.sel[j.k];
    return "<td>" + (r ? '<button type="button" class="obr-n ' + w.obsKatCls(r.kategori) + '" data-act="ob-view" data-v="' + e(r.id) + '" aria-label="' + e(b.nama + ", J" + (i + 1) + ", nilai " + (+r.skor || 0)) + '">' + (+r.skor || 0) + "</button>" : '<span class="obr-kosong">–</span>') + "</td>";
  }).join("") + "</tr>").join("");
  const ket = D.job.map((j, i) => "<li><b>J" + (i + 1) + "</b> " + e(j.judul) + ' <span class="note">· ' + D.siswa.filter((b) => b.sel[j.k]).length + "/" + D.siswa.length + " siswa</span></li>").join("");
  return '<h2>Rekap nilai per kelas</h2><label class="f">Kelas<select id="obr-kelas">' + opsi + "</select></label>" + (D.job.length ? '<div class="obr-wrap" tabindex="0"><table class="obr"><thead>' + kepala + "</thead><tbody>" + isi + '</tbody></table></div><ul class="obr-ket">' + ket + '</ul><div class="row" style="flex-wrap:wrap;gap:6px"><button type="button" class="btn small primary" data-act="obr-xls">Unduh Excel</button><button type="button" class="btn small primary" data-act="obr-pdf">Unduh PDF</button></div><p class="note">Nilai tiap job diambil dari observasi terbaru. Rata-rata dihitung dari job yang sudah dinilai. Ketuk nilai untuk membuka lembarnya.' + (w.can("observasi-semua") ? "" : " Hanya observasi yang Anda isi sendiri.") + "</p>" : '<div class="card"><p class="muted">Belum ada observasi praktik untuk Kelas ' + e(k) + ".</p></div>");
}
function obrTabel(k) {
  const D = obrData(k);
  const head = ["No", "Nama siswa"].concat(D.job.map((_, i) => "J" + (i + 1)), ["Job dinilai", "Rata-rata"]);
  const body = D.siswa.map((b, n) => [n + 1, b.nama].concat(D.job.map((j) => b.sel[j.k] ? +b.sel[j.k].skor || 0 : ""), [b.selesai + "/" + D.job.length, b.rata === null ? "" : b.rata]));
  return { D, head, body };
}
function obrXls() {
  const w = window;
  if (!w.needX()) return;
  const k = obrKelas(), { D, head, body } = obrTabel(k);
  const judul = head.map((h, i) => i >= 2 && i < 2 + D.job.length ? h + " " + D.job[i - 2].judul : h);
  const ket = [["Kode", "Job"]].concat(D.job.map((j, i) => ["J" + (i + 1), j.judul]));
  w.book([
    ["Rekap Kelas " + k, [judul].concat(body), judul.map((_, i) => i === 0 ? 5 : i === 1 ? 28 : i < 2 + D.job.length ? 22 : 12)],
    ["Daftar job", ket, [8, 60]]
  ], "Rekap_Observasi_Kelas_" + k);
}
function obrPdf() {
  const w = window;
  if (!w.needP()) return;
  const k = obrKelas(), { D, head, body } = obrTabel(k);
  const doc = new w.jspdf.jsPDF({ unit: "mm", format: "a4", orientation: D.job.length > 5 ? "landscape" : "portrait" });
  w.kop(doc, "REKAP NILAI OBSERVASI PRAKTIK KELAS " + k);
  doc.autoTable({
    startY: 45,
    theme: "grid",
    head: [head],
    body: body.map((r) => r.map((x) => x === "" ? "-" : x)),
    headStyles: w.TH,
    styles: { fontSize: 9, cellPadding: 1.6, halign: "center", minCellWidth: 11 },
    columnStyles: { 0: { cellWidth: 9 }, 1: { cellWidth: 48, halign: "left" } },
    horizontalPageBreak: true,
    horizontalPageBreakRepeat: [0, 1]
  });
  const ket = D.job.map((j, i) => ["J" + (i + 1), j.judul]), dua = [], tengah = Math.ceil(ket.length / 2);
  for (let i = 0; i < tengah; i++) dua.push(ket[i].concat(ket[i + tengah] || ["", ""]));
  doc.autoTable({
    startY: doc.lastAutoTable.finalY + 4,
    theme: "grid",
    head: [["Kode", "Job", "Kode", "Job"]],
    body: dua,
    headStyles: w.TH,
    styles: { fontSize: 9, cellPadding: 1.4 },
    columnStyles: { 0: { cellWidth: 14, halign: "center" }, 2: { cellWidth: 14, halign: "center" } }
  });
  doc.setFontSize(9).setTextColor(90).text("Nilai tiap job dari observasi terbaru. Rata-rata dari job yang sudah dinilai.", 14, doc.lastAutoTable.finalY + 5);
  w.ttd(doc, doc.lastAutoTable.finalY + 10, [[w.obsDef("siswa").pengamat, obrG().S.user && obrG().S.user.nama || ""]]);
  w.foot(doc);
  doc.save("Rekap_Observasi_Kelas_" + k + ".pdf");
}
document.addEventListener("click", (ev) => {
  const b = ev.target.closest('[data-act="obr-xls"],[data-act="obr-pdf"]');
  if (!b || !window.can("observasi")) return;
  if (b.dataset.act === "obr-xls") obrXls();
  else obrPdf();
});
document.addEventListener("change", (ev) => {
  const t = ev.target;
  if (t.id !== "obr-kelas") return;
  obrG().OB.rk = t.value;
  window.render();
});
