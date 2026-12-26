(function() {
  "use strict";
  function pkTgl(s) {
    if (!s) return "-";
    const d = /* @__PURE__ */ new Date(s + "T00:00:00");
    return isNaN(d.getTime()) ? String(s) : d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  }
  function pkTglRingkas(s) {
    if (!s) return "-";
    const d = /* @__PURE__ */ new Date(s + "T00:00:00");
    return isNaN(d.getTime()) ? String(s) : d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  }
  function pkPeriodeTeks(g) {
    return pkTglRingkas(g.mulai) + " s.d. " + pkTglRingkas(g.selesai);
  }
  function pkSedangJalan(g, t) {
    return !(g.mulai && g.mulai > t || g.selesai && g.selesai < t);
  }
  function pkTglHari(s) {
    if (!s) return "-";
    const d = /* @__PURE__ */ new Date(s + "T00:00:00");
    return isNaN(d.getTime()) ? String(s) : d.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "short", year: "numeric" });
  }
  function pkPdfSiap() {
    if (typeof needP === "function") return needP();
    if (window.jspdf && window.jspdf.jsPDF) return true;
    toast("Pustaka PDF belum termuat.");
    return false;
  }
  const PK_TH = { fillColor: [11, 107, 58], textColor: 255, fontStyle: "bold" };
  function pkAscii(x) {
    return PklInti.pdfNilai.ascii(x);
  }
  function pkKop(doc, judul) {
    PklInti.pdfNilai.kop(doc, judul, typeof schEf === "function" ? schEf() : { nama: "", alamat: "", program: "" });
  }
  function pkTtd(doc, y, kiri, kanan) {
    PklInti.pdfNilai.ttd(doc, y, kiri, kanan, typeof schEf === "function" ? schEf().kota : "Bandung");
  }
  function pkPdfFoot(doc) {
    PklInti.pdfNilai.kaki(doc, typeof schNama === "function" ? schNama() : "Praktik TBSM");
  }
  function pkPdfIdent(doc, rows, y) {
    return PklInti.pdfNilai.identitas(doc, rows, y);
  }
  function pkIdentSiswa(sid) {
    const u = pkUser(sid) || {}, tg = pkTugasSiswa(sid), tp = tg && pkById("tempat", tg.tempatId), gu = tg && tg.guruId && pkUser(tg.guruId), sc = typeof schEf === "function" ? schEf() : {};
    let nis = "";
    try {
      nis = typeof akNis === "function" ? akNis(u) : "";
    } catch {
    }
    return {
      u,
      tg,
      tp,
      guru: gu ? gu.nama : tg && tg.guruNama || "",
      instr: tg && tg.instruktur || tp && tp.instruktur || "",
      rows: [
        ["Nama peserta didik", u.nama || "-"],
        ["NISN/NIS", nis || "-"],
        ["Kelas", u.kelas || "-"],
        ["Semester", pkSemesterTeks(u.sekolah || (typeof schKode === "function" ? schKode() : ""))],
        ["Program keahlian", sc.program || "-"],
        ["Tempat PKL", tp ? tp.nama : "-"],
        ["Tanggal PKL", "Mulai: " + pkTgl(tg && tg.mulai) + "   Selesai: " + pkTgl(tg && tg.selesai)],
        ["Nama instruktur", tg && tg.instruktur || tp && tp.instruktur || "-"],
        ["Nama pembimbing", gu ? gu.nama : tg && tg.guruNama || "-"]
      ]
    };
  }
  function pkPdfNilaiHal(doc, sid) {
    const n = pkList("nilai").filter(function(x) {
      return x.sid === sid;
    })[0], I = pkIdentSiswa(sid);
    PklInti.pdfNilai.halamanNilai(doc, { nilai: n, rows: I.rows, guru: I.guru, instr: I.instr, tp: pkTP(), akhir: pkNilaiAkhir(n), hadir: pkRekap(sid) }, { kop: pkKop, ttd: pkTtd, kepala: PK_TH, predikat: pkPredikat });
  }
  function pkPdfNilai(sids) {
    if (!pkPdfSiap()) return;
    const L = sids.filter(function(sid) {
      return pkList("nilai").some(function(x) {
        return x.sid === sid;
      });
    });
    if (!L.length) {
      toast("Belum ada nilai PKL untuk dicetak.");
      return;
    }
    const doc = new window.jspdf.jsPDF({ unit: "mm", format: "a4" });
    L.forEach(function(sid, i) {
      if (i) doc.addPage();
      pkPdfNilaiHal(doc, sid);
    });
    pkPdfFoot(doc);
    const u = pkUser(L[0]);
    doc.save("Nilai-PKL-" + (L.length > 1 ? "semua" : pkSlug(u && u.nama || "siswa", 30)) + ".pdf");
  }
  function pkJurnalSiswa(sid) {
    return pkList("jurnal").filter(function(x) {
      return x.sid === sid;
    }).sort(function(a, b) {
      return String(a.tanggal).localeCompare(String(b.tanggal));
    });
  }
  function pkJurnalEnv() {
    return {
      jurnal: pkJurnalSiswa,
      identitas: pkIdentSiswa,
      kop: pkKop,
      identPdf: pkPdfIdent,
      gayaKepala: PK_TH,
      ascii: pkAscii,
      hariTgl: pkTglHari,
      ttd: pkTtd,
      siap: pkPdfSiap,
      toast,
      doc: function() {
        return new window.jspdf.jsPDF({ unit: "mm", format: "a4" });
      },
      kaki: pkPdfFoot,
      slug: pkSlug
    };
  }
  function pkPdfJurnalHal(doc, sid) {
    PklInti.cetak.halJurnal(pkJurnalEnv(), doc, sid);
  }
  function pkPdfJurnal(sid) {
    PklInti.cetak.pdfJurnal(pkJurnalEnv(), sid);
  }
  function pkXls() {
    if (typeof XLSX === "undefined") {
      toast("Pustaka Excel belum termuat.");
      return;
    }
    const wb = XLSX.utils.book_new();
    PklInti.lembarBuku({
      saya: pkListSaya,
      rekap: pkRekapBaris,
      guru: pkUser,
      nama: pkNm,
      kelas: pkKl,
      tempatNama: pkTempatNama,
      kunjunganAkhir: pkKunjunganAkhir,
      statusPks: pkPksStatus,
      nis: function(sid) {
        return pkNisSiswa(pkUser(sid));
      },
      tipe: PK_TIPE,
      selisih: pkSelisihMnt,
      cek: PK_CEK,
      cekOf: pkCekOf,
      tp: pkTP(),
      nilaiAkhir: pkNilaiAkhir,
      predikat: pkPredikat
    }).forEach(function(l) {
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(l[1].length ? l[1] : [{ Keterangan: "Belum ada data" }]), l[0]);
    });
    XLSX.writeFile(wb, "pkl-" + (typeof schKode === "function" && schKode() || "semua").toLowerCase() + "-" + pkToday() + ".xlsx");
  }
  const cetakPkl = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
    __proto__: null,
    PK_TH,
    pkAscii,
    pkIdentSiswa,
    pkJurnalEnv,
    pkJurnalSiswa,
    pkKop,
    pkPdfFoot,
    pkPdfIdent,
    pkPdfJurnal,
    pkPdfJurnalHal,
    pkPdfNilai,
    pkPdfNilaiHal,
    pkPdfSiap,
    pkPeriodeTeks,
    pkSedangJalan,
    pkTgl,
    pkTglHari,
    pkTglRingkas,
    pkTtd,
    pkXls
  }, Symbol.toStringTag, { value: "Module" }));
  function pkpCetak(tab) {
    PklInti.cetakPdf({
      staf: () => typeof isStaff !== "function" || isStaff(),
      siap: () => pkPdfSiap(),
      toast: (s) => toast(s),
      tabel: (t) => pkoTabel(t),
      doc: (o) => new window.jspdf.jsPDF(o),
      kop: (d, j) => pkKop(d, j),
      ascii: (s) => pkAscii(s),
      gayaKepala: () => PK_TH,
      ttd: (d, y, a, b) => pkTtd(d, y, a, b),
      kaki: (d) => pkPdfFoot(d),
      jurnal: () => pkoList("jurnal"),
      pengguna: (s) => pkUser(s),
      saringTeks: (t) => pkoSaringTeks(t),
      halaman: (d, s) => pkPdfJurnalHal(d, s),
      kode: () => pkoKode(),
      hariIni: () => pkToday()
    }, tab);
  }
  const cetakDaftar = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
    __proto__: null,
    pkpCetak
  }, Symbol.toStringTag, { value: "Module" }));
  const PKX = { busy: false };
  const PKX_MAKS = PklInti.xls.BATAS_BARIS;
  const PKX_TEKS = PklInti.xls.BATAS_TEKS;
  const PKX_KOL = PklInti.xls.KOL;
  const PKX_INFO = PklInti.xls.INFO;
  const pkxHdr = PklInti.xls.hdr;
  const pkxNorm = PklInti.xls.norm;
  const pkxKosong = PklInti.xls.kosong;
  const pkxTeks = PklInti.xls.teks;
  const pkxAngka = PklInti.xls.angka;
  function pkxSeri() {
    return window.XLSX && XLSX.SSF && XLSX.SSF.parse_date_code ? (n) => XLSX.SSF.parse_date_code(n) : null;
  }
  function pkxTgl(v) {
    return PklInti.xls.tgl(v, pkxSeri());
  }
  function pkxParse(raw, ada) {
    return PklInti.xls.urai(raw, ada, PK_HARI, pkxSeri());
  }
  function pkxRakit(it) {
    return PklInti.xls.rakit(it, uid, typeof S !== "undefined" && S.user && S.user.id || "");
  }
  function pkxRingkas(h) {
    return PklInti.xls.ringkas(h);
  }
  function pkxGalat(h) {
    return PklInti.xls.galat(h);
  }
  async function pkxTerapkan(items) {
    let baru = 0, ubah = 0, tunda = 0;
    for (let i = 0; i < items.length; i += 5) {
      await Promise.all(items.slice(i, i + 5).map((it) => pkPut("tempat", pkxRakit(it)).then((ok) => ok, () => false).then((ok) => {
        if (it.baru) baru++;
        else ubah++;
        if (!ok) tunda++;
      })));
    }
    return { baru, ubah, tunda };
  }
  function pkxLihat() {
    return typeof isLihat === "function" && isLihat();
  }
  async function pkxImpor(file) {
    if (!file) return;
    if (pkxLihat() || !isStaff()) {
      toast("Hanya Guru atau Admin yang dapat mengimpor data PKL.");
      return;
    }
    if (PKX.busy) return;
    if (!needX()) return;
    if (PK.loading || !PK.loaded) {
      toast("Data PKL masih dimuat. Coba lagi sebentar.");
      return;
    }
    PKX.busy = true;
    try {
      const raw = await PklInti.imporBerkas.bacaLembar(XLSX, file, (n) => /^tempat\s*pkl$/i.test(n));
      if (!raw) {
        toast("Berkas tidak berisi lembar data.");
        return;
      }
      await PklInti.imporBerkas.imporTempat(raw, {
        maks: PKX_MAKS,
        kolom: PklInti.xls.kolom,
        urai: (r) => pkxParse(r, pkList("tempat")),
        ringkas: pkxRingkas,
        galat: pkxGalat,
        info: typeof uiInfo === "function" ? uiInfo : null,
        tanya: typeof uiConfirm === "function" ? uiConfirm : null,
        toast,
        terapkan: pkxTerapkan,
        gambar: () => render()
      });
    } catch (e) {
      toast("Gagal membaca berkas: " + String((e == null ? void 0 : e.message) || e).slice(0, 100));
    } finally {
      PKX.busy = false;
    }
  }
  function pkxJudul() {
    return PklInti.xls.judul();
  }
  function pkxBaris(t) {
    return PklInti.xls.baris(t, PK_HARI);
  }
  function pkxPetunjuk() {
    return PklInti.xls.petunjuk();
  }
  function pkxLebar(extra) {
    return PklInti.xls.lebar(extra);
  }
  function pkxTulis(wb, nama) {
    const ws = XLSX.utils.aoa_to_sheet(wb.data);
    ws["!cols"] = wb.lebar;
    const ps = XLSX.utils.aoa_to_sheet(pkxPetunjuk());
    ps["!cols"] = [{ wch: 30 }, { wch: 110 }];
    const bk = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(bk, ws, "Tempat PKL");
    XLSX.utils.book_append_sheet(bk, ps, "Petunjuk");
    XLSX.writeFile(bk, nama);
  }
  function pkxEkspor() {
    if (!needX()) return;
    const E = PklInti.susunEkspor(pkList("tempat"), pkxJudul().concat(PKX_INFO), (t) => {
      const k = pkKunjunganAkhir(t.id);
      return pkxBaris(t).concat([pkTerisi(t.id, ""), pkPksStatus(t)[1], k ? k.tanggal : ""]);
    }, typeof schKode === "function" && schKode(), pkToday());
    if (!E) {
      toast("Belum ada tempat PKL untuk diekspor. Pakai Template untuk mengisi data awal.");
      return;
    }
    pkxTulis({ data: E.data, lebar: pkxLebar(true) }, E.nama);
  }
  function pkxTemplate() {
    if (!needX()) return;
    pkxTulis({ data: [pkxJudul(), PklInti.xls.contoh()], lebar: pkxLebar(false) }, "Template_Impor_Tempat_PKL.xlsx");
  }
  function pkxTombol() {
    return PklInti.tombol.tempat(pkxLihat());
  }
  function pasangExcelTempat() {
    document.addEventListener("click", (e) => {
      const t = e.target, b = t.closest && t.closest('[data-act^="pkl-"]');
      if (!b || !S.user) return;
      const a = b.dataset.act;
      if (a === "pkl-xls-tempat") pkxEkspor();
      else if (a === "pkl-tpl-tempat") {
        if (pkxLihat()) {
          toast("Peran ini hanya dapat melihat data.");
          return;
        }
        pkxTemplate();
      }
    });
    document.addEventListener("change", (e) => {
      const t = e.target;
      if (!t || !t.dataset || t.dataset.pkximp === void 0 || !S.user) return;
      const f = t.files && t.files[0];
      t.value = "";
      pkxImpor(f);
    });
  }
  const excel = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
    __proto__: null,
    PKX,
    PKX_INFO,
    PKX_KOL,
    PKX_MAKS,
    PKX_TEKS,
    pasangExcelTempat,
    pkxAngka,
    pkxBaris,
    pkxEkspor,
    pkxGalat,
    pkxHdr,
    pkxImpor,
    pkxJudul,
    pkxKosong,
    pkxLebar,
    pkxNorm,
    pkxParse,
    pkxPetunjuk,
    pkxRakit,
    pkxRingkas,
    pkxSeri,
    pkxTeks,
    pkxTemplate,
    pkxTerapkan,
    pkxTgl,
    pkxTombol,
    pkxTulis
  }, Symbol.toStringTag, { value: "Module" }));
  const PKO = { busy: false, spec: {} };
  const PKO_PENDEK = ["Pembekalan", "Naskah PKS", "Jaminan K3", "Persetujuan ortu", "Program TP-ATP", "Penyerahan", "Orientasi", "Laporan", "Presentasi", "Asesmen instruktur", "Sertifikat"];
  const PKO_NAMA = { tempat: "tempat-pkl", tugas: "penempatan-pkl", absen: "absensi-pkl", jurnal: "jurnal-pkl", kunjungan: "monitoring-pkl", nilai: "nilai-pkl", cek: "kelengkapan-pkl", rekap: "rekap-pkl" };
  const PKO_AKSI = { tugas: ["xls", "tpl", "imp", "pdf"], absen: ["xls", "pdf"], jurnal: ["xls", "pdf"], kunjungan: ["xls", "tpl", "imp", "pdf"], nilai: ["xls", "tpl", "imp", "pdf"], cek: ["xls", "tpl", "imp", "pdf"], rekap: ["xls", "pdf"], tempat: ["pdf"] };
  const PKO_PDFLABEL = { tugas: "Cetak PDF", absen: "Cetak PDF harian", jurnal: "PDF jurnal", kunjungan: "Cetak PDF", nilai: "PDF rekap nilai", cek: "Cetak PDF", rekap: "Cetak PDF", tempat: "Cetak PDF" };
  function pkoNis(u) {
    return typeof akNis === "function" && akNis(u) || u && u.username || "";
  }
  function pkoNo(s) {
    const t = String(s == null ? "" : s).trim(), d = t.replace(/[.\s-]/g, "");
    return /^\d+$/.test(d) ? d.replace(/^0+/, "") : pkxNorm(t);
  }
  function pkoGuruNama(g) {
    const u = g.guruId && pkUser(g.guruId);
    return u ? u.nama : g.guruNama || "";
  }
  function pkoKota(tid) {
    const t = pkById("tempat", tid);
    return t && t.kota || "";
  }
  function pkoUrutTN(a, b) {
    return pkTempatNama(a.tempatId).localeCompare(pkTempatNama(b.tempatId), "id") || pkNm(a).localeCompare(pkNm(b), "id");
  }
  function pkoAsc(a, b) {
    return String(a.tanggal).localeCompare(String(b.tanggal)) || (a.ts || 0) - (b.ts || 0);
  }
  function pkoStatusTeks(s) {
    return { aktif: "Aktif", selesai: "Selesai", dibatalkan: "Dibatalkan" }[s || "aktif"] || String(s);
  }
  function pkoPeserta(u) {
    return typeof pkPeserta === "function" ? pkPeserta(u) : true;
  }
  function pkoKepsek() {
    return typeof isLihat === "function" && isLihat();
  }
  function pkoTulis(sheets, nama) {
    const bk = XLSX.utils.book_new();
    sheets.forEach(function(s) {
      const ws = XLSX.utils.aoa_to_sheet(s[1]);
      ws["!cols"] = (s[2] || []).map(function(w) {
        return { wch: w };
      });
      XLSX.utils.book_append_sheet(bk, ws, s[0]);
    });
    XLSX.writeFile(bk, nama);
  }
  function pkoKode$1() {
    return (typeof schKode === "function" && schKode() || "semua").toLowerCase();
  }
  function pkoAbsenHari() {
    const d = PK.ft || pkToday(), F = PK.flt.absen || {}, A = pkListSaya("absen").filter(function(x) {
      return x.tanggal === d && !x.uji;
    }), akt = {}, sS = pkSidSaya(), R0 = pkRosterSiswa().filter(function(u) {
      return !sS || sS[u.id];
    });
    pkListSaya("tugas").filter(function(g) {
      return g.status === "aktif";
    }).forEach(function(g) {
      akt[g.sid] = g;
    });
    const G = R0.map(function(u) {
      return akt[u.id] || { sid: u.id, nama: u.nama, kelas: u.kelas, sekolah: u.sekolah || "", tempatId: "", status: "", stub: true };
    });
    Object.keys(akt).forEach(function(k) {
      if (!R0.some(function(u) {
        return u.id === k;
      }) && akunTampilNama(pkNm(akt[k]))) G.push(akt[k]);
    });
    return PklInti.absenHarian({
      kelas: pkKl,
      nama: pkNm,
      nis: function(sid) {
        return pkNisSiswa(pkUser(sid));
      },
      sudahSelesai: function(sid) {
        return pkList("tugas").some(function(x) {
          return x.sid === sid && x.status === "selesai";
        });
      },
      masukKerja: function(tgl, tid) {
        return pkMasukKerja(tgl, pkHariTempat(tid));
      }
    }, G, A, F, d).sort(pkBandingNis);
  }
  function pkoList$1(tab) {
    const L = pkoListSemua(tab);
    if (tab === "tempat" || tab === "kunjungan" || typeof akunContohByNama !== "function") return L;
    return L.filter(function(x) {
      return !akunContohByNama(x.g ? x.g.nama : x.nama);
    });
  }
  function pkoListSemua(tab) {
    if (tab === "tempat") return pkSaring("tempat", pkListSaya("tempat").sort(pkUrutNama)).list;
    if (tab === "tugas") return pkSaring("tugas", pkListSaya("tugas").sort(pkoUrutTN)).list;
    if (tab === "jurnal") return pkSaring("jurnal", pkListSaya("jurnal").sort(pkoAsc)).list;
    if (tab === "kunjungan") return pkSaring("kunjungan", pkListSaya("kunjungan").sort(pkoAsc)).list;
    if (tab === "nilai") return pkSaring("nilai", pkListSaya("nilai").sort(pkUrutNama)).list;
    if (tab === "cek") return pkSaring("cek", pkListSaya("tugas").filter(function(x) {
      return x.status !== "dibatalkan";
    }).sort(function(a, b) {
      return pkNm(a).localeCompare(pkNm(b), "id");
    })).list;
    if (tab === "rekap") return pkSaring("rekap", pkRekapBaris(), function(x) {
      return x.g;
    }).list;
    if (tab === "absen") return pkoAbsenHari();
    return [];
  }
  function pkoSaringTeks$1(tab) {
    return PklInti.pdfNilai.saringTeks(PK.flt[tab] || {}, { atribut: PK_SARING[tab] || [], tetap: PK_TETAP, label: PK_SL, tempatNama: pkTempatNama, user: pkUser });
  }
  function pkoCekItem(sid, key) {
    const c = pkCekOf(sid);
    return !!(c && c.items && c.items[key]);
  }
  function pkoEnv() {
    return {
      ft: PK.ft,
      pkoList: pkoList$1,
      pkoSaringTeks: pkoSaringTeks$1,
      pkoKode: pkoKode$1,
      pkToday,
      pkTP,
      pkTgl,
      pkTglHari,
      pkUser,
      pkoNis,
      pkNm,
      pkKl,
      pkTempatNama,
      pkoKota,
      pkoGuruNama,
      pkoStatusTeks,
      pkTerisi,
      pkPksStatus,
      pkKunjunganAkhir,
      pkSaring,
      pkListSaya,
      pkSelisihMnt,
      pkTugasSiswa,
      pkNilaiAkhir,
      pkPredikat,
      pkRekap,
      pkoCekItem,
      PK_TIPE,
      PK_CEK,
      PKO_PENDEK
    };
  }
  function pkoTabel$1(tab) {
    return PklInti.tabelEkspor(pkoEnv(), tab);
  }
  function pkoEkspor(tab) {
    if (!needX()) return;
    const T = pkoTabel$1(tab);
    if (!T.x.length) return;
    if (!T.n && tab !== "absen") {
      toast("Belum ada data untuk diekspor" + (T.saring ? " (cek saringan yang aktif)" : "") + ".");
      return;
    }
    if (tab === "absen" && !T.n && T.x[1][1].length < 2) {
      toast("Belum ada data absensi pada tanggal ini.");
      return;
    }
    const d = tab === "absen" ? PK.ft || pkToday() : pkToday();
    pkoTulis(T.x, PKO_NAMA[tab] + "-" + pkoKode$1() + "-" + d + ".xlsx");
  }
  function pkoCekKolom() {
    return PK_CEK.map(function(x, i) {
      return [x[0], PKO_PENDEK[i] || x[1], [x[1], x[0]]];
    });
  }
  function pkoSpec(tab) {
    if (PKO.spec[tab]) return PKO.spec[tab];
    const sp = {
      tugas: {
        dk: "tugas",
        judul: "Penempatan",
        sheet: "Penempatan",
        satuan: "penempatan",
        tpl: "Template_Impor_Penempatan_PKL.xlsx",
        wajib: ["tempat"],
        kol: [["nama", "Nama siswa", ["siswa", "namasiswa", "nama"]], ["nis", "NIS/Username", ["nis", "nisn", "username"]], ["kelas", "Kelas", []], ["tempat", "Tempat PKL", ["tempat", "duniakerja", "namaduniakerja"]], ["kota", "Kota tempat", ["kota", "kotakabupaten"]], ["guru", "Guru pembimbing", ["guru", "pembimbing"]], ["instruktur", "Instruktur", ["pembimbingduniakerja"]], ["mulai", "Mulai", ["mulaipkl", "tanggalmulai"]], ["selesai", "Selesai", ["selesaipkl", "tanggalselesai"]], ["status", "Status", []]],
        id: ["kelas", "kota"],
        parse: function(rows) {
          return pkoParseTugas(rows);
        }
      },
      kunjungan: {
        dk: "kunjungan",
        judul: "Monitoring",
        sheet: "Monitoring",
        satuan: "monitoring",
        tpl: "Template_Impor_Monitoring_PKL.xlsx",
        wajib: ["tempat"],
        kol: [["tanggal", "Tanggal", ["tanggalmonitoring", "tanggalkunjungan"]], ["tempat", "Tempat PKL", ["tempat", "duniakerja", "namaduniakerja"]], ["kota", "Kota tempat", ["kota", "kotakabupaten"]], ["guru", "Guru pembimbing", ["guru", "pembimbing"]], ["mode", "Cara", ["carakunjungan", "caramonitoring"]], ["temuan", "Temuan", []], ["tindak", "Tindak lanjut", ["tindaklanjut"]]],
        id: ["kota"],
        parse: function(rows) {
          return pkoParseKunjungan(rows);
        }
      },
      nilai: {
        dk: "nilai",
        judul: "Nilai",
        sheet: "Nilai",
        satuan: "nilai",
        tpl: "Template_Impor_Nilai_PKL.xlsx",
        wajib: ["nama", "nis"],
        kol: [["nama", "Nama siswa", ["siswa", "namasiswa", "nama"]], ["nis", "NIS/Username", ["nis", "nisn", "username"]], ["kelas", "Kelas", []], ["tempat", "Tempat PKL", ["tempat"]], ["catGuru", "Catatan guru", ["catatanguru", "catatanpembimbing"]], ["catInstr", "Catatan instruktur", ["catataninstruktur", "catatanduniakerja"]]],
        res: function(hn) {
          const m = hn.match(/^tp([1-4])/);
          return m ? "tp" + m[1] : "";
        },
        id: ["nama", "nis", "kelas", "tempat"],
        data: ["tp1", "tp2", "tp3", "tp4", "catGuru", "catInstr"],
        parse: function(rows) {
          return pkoParseNilai(rows);
        }
      },
      cek: {
        dk: "cek",
        judul: "Kelengkapan",
        sheet: "Kelengkapan",
        satuan: "siswa",
        tpl: "Template_Impor_Kelengkapan_PKL.xlsx",
        wajib: ["nama", "nis"],
        kol: [["nama", "Nama siswa", ["siswa", "namasiswa", "nama"]], ["nis", "NIS/Username", ["nis", "nisn", "username"]], ["kelas", "Kelas", []], ["tempat", "Tempat PKL", ["tempat"]]].concat(pkoCekKolom()),
        id: ["nama", "nis", "kelas", "tempat"],
        data: PK_CEK.map(function(x) {
          return x[0];
        }),
        parse: function(rows) {
          return pkoParseCek(rows);
        }
      }
    }[tab];
    if (!sp) return null;
    sp.tab = tab;
    sp.map = PklInti.berkas.petaKolom(sp.kol);
    return PKO.spec[tab] = sp;
  }
  function pkoBaris(raw, sp) {
    return PklInti.berkas.baris(raw, sp);
  }
  function pkoSiswaCari(r, pool) {
    return PklInti.cariSiswa({ teks: pkxTeks, norm: pkxNorm, no: pkoNo, nis: pkoNis }, r, pool);
  }
  function pkoTempatCari(nama, kota) {
    return PklInti.cariTempat(pkxNorm, pkList("tempat"), nama, kota);
  }
  function pkoGuruCari(nama) {
    return PklInti.cariGuru(pkxNorm, pkGuruAll(), nama);
  }
  function pkoHasil() {
    return { ok: [], err: [], same: 0, contoh: 0, kosong: 0 };
  }
  function pkoAkhir(h, rows) {
    h.kosong = rows.kosong || 0;
    h.ok.sort(function(a, b) {
      return a.line - b.line;
    });
    h.err.sort(function(a, b) {
      return a.line - b.line;
    });
    return h;
  }
  function pkoContoh(v) {
    return /^\(contoh\)/i.test(pkxTeks(v));
  }
  function pkoSama(ex, o, keys, def) {
    return keys.every(function(k) {
      let a = ex[k], b = o[k];
      if (a == null || a === "") a = def && def[k] !== void 0 ? def[k] : "";
      if (b == null || b === "") b = def && def[k] !== void 0 ? def[k] : "";
      return String(a) === String(b);
    });
  }
  function pkoLingkungan() {
    let pool = null;
    return {
      maksTeks: PKX_TEKS,
      tgl: pkxTgl,
      uid,
      daftar: pkList,
      cariSiswa: function(r) {
        return pkoSiswaCari(r, pool || (pool = pkSiswaAll()));
      },
      hariIni: pkToday(),
      cariTempat: pkoTempatCari,
      tempatNama: pkTempatNama,
      cariGuru: pkoGuruCari,
      peserta: pkoPeserta,
      user: pkUser,
      tugasSiswa: pkTugasSiswa,
      cekOf: pkCekOf,
      kolomCek: PK_CEK.map(function(x) {
        return x[0];
      }),
      labelCek: PKO_PENDEK
    };
  }
  function pkoParseTugas(rows) {
    return PklInti.impor.tugas(rows, pkoLingkungan());
  }
  function pkoParseKunjungan(rows) {
    return PklInti.impor.kunjungan(rows, pkoLingkungan());
  }
  function pkoParseNilai(rows) {
    return PklInti.impor.nilai(rows, pkoLingkungan());
  }
  function pkoParseCek(rows) {
    return PklInti.impor.cek(rows, pkoLingkungan());
  }
  function pkoDataTemplate() {
    function saya(k) {
      return pkListSaya(k);
    }
    return {
      maks: PKX_MAKS,
      tp: pkTP(),
      kolomCek: PK_CEK.map(function(x) {
        return x[0];
      }),
      judulCek: PKO_PENDEK,
      siswa: function() {
        return pkSiswaAll().filter(pkoPeserta);
      },
      guru: pkGuruAll,
      tempat: function() {
        return pkList("tempat").slice().sort(pkUrutNama);
      },
      nis: pkoNis,
      tempatNama: pkTempatNama,
      terisi: function(id) {
        return pkTerisi(id, "");
      },
      tugasSiswa: pkTugasSiswa,
      tugasAktif: function(sid) {
        return pkAktifTugas(sid, "");
      },
      penempatan: function() {
        return saya("tugas").filter(function(x) {
          return x.status !== "dibatalkan";
        }).sort(pkoUrutTN);
      },
      nilai: function() {
        return saya("nilai");
      },
      user: pkUser,
      nama: pkNm,
      kelas: pkKl,
      nilaiAkhir: pkNilaiAkhir,
      predikat: pkPredikat,
      cek: pkoCekItem
    };
  }
  function pkoTemplate(tab) {
    if (!needX()) return;
    if (pkoKepsek()) {
      toast("Peran ini hanya dapat melihat data.");
      return;
    }
    const sp = pkoSpec(tab);
    pkoTulis(PklInti.template.susun(tab, sp.sheet, pkoDataTemplate()), sp.tpl);
  }
  function pkoIo() {
    return {
      simpan: function(dk, o) {
        return pkPut(dk, o);
      },
      info: function(m) {
        if (typeof uiInfo === "function") return uiInfo(m);
        toast(m.split("\n")[0]);
      },
      tanya: function(m, t) {
        return typeof uiConfirm === "function" ? uiConfirm(m, { ok: t }) : true;
      },
      lapor: function(m) {
        toast(m);
      },
      gambar: function() {
        render();
      }
    };
  }
  async function pkoImpor(tab, file) {
    const sp = pkoSpec(tab);
    if (!sp || !file) return;
    if (pkoKepsek() || !isStaff()) {
      toast("Hanya Guru atau Admin yang dapat mengimpor data PKL.");
      return;
    }
    if (tab === "tugas" && !pkBolehTempatkan()) {
      toast("Penempatan hanya diatur Admin atau Wakasek Hubin.");
      return;
    }
    if (PKO.busy || PKX.busy) return;
    if (!needX()) return;
    if (PK.loading || !PK.loaded) {
      toast("Data PKL masih dimuat. Coba lagi sebentar.");
      return;
    }
    PKO.busy = true;
    try {
      const raw = await PklInti.imporBerkas.bacaLembar(XLSX, file, function(n) {
        return pkxHdr(n) === pkxHdr(sp.sheet);
      });
      if (!raw) {
        toast("Berkas tidak berisi lembar data.");
        return;
      }
      const salah = PklInti.berkas.periksa(raw, sp, PKX_MAKS);
      if (salah) {
        toast(salah);
        return;
      }
      const rows = pkoBaris(raw, sp), h = sp.parse(rows);
      await PklInti.lanjutkan(h, sp, pkoIo());
    } catch (e) {
      toast("Gagal membaca berkas: " + String(e && e.message || e).slice(0, 100));
    } finally {
      PKO.busy = false;
    }
  }
  function pkoTombol(tab) {
    return PklInti.tombol.tab(tab, PKO_AKSI[tab] || [], pkoKepsek() || tab === "tugas" && !pkBolehTempatkan(), PKO_PDFLABEL[tab]);
  }
  function pasangIo() {
    document.addEventListener("click", function(e) {
      const b = e.target.closest && e.target.closest('[data-act^="pkl-"]');
      if (!b || !S.user) return;
      const a = b.dataset.act, v = b.dataset.v;
      if (a === "pkl-xls-tab" && PKO_NAMA[v]) pkoEkspor(v);
      else if (a === "pkl-tpl-tab" && pkoSpec(v)) pkoTemplate(v);
      else if (a === "pkl-pdf-tab" && PKO_NAMA[v]) {
        if (typeof pkpCetak === "function") pkpCetak(v);
        else toast("Modul cetak PDF belum termuat.");
      }
    });
    document.addEventListener("change", function(e) {
      const t = e.target;
      if (!t || !t.dataset || t.dataset.pkoimp === void 0 || !S.user) return;
      const f = t.files && t.files[0], tab = t.dataset.pkoimp;
      t.value = "";
      pkoImpor(tab, f);
    });
  }
  const modIo = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
    __proto__: null,
    PKO,
    PKO_AKSI,
    PKO_NAMA,
    PKO_PDFLABEL,
    PKO_PENDEK,
    pasangIo,
    pkoAbsenHari,
    pkoAkhir,
    pkoAsc,
    pkoBaris,
    pkoCekItem,
    pkoCekKolom,
    pkoContoh,
    pkoDataTemplate,
    pkoEkspor,
    pkoEnv,
    pkoGuruCari,
    pkoGuruNama,
    pkoHasil,
    pkoImpor,
    pkoIo,
    pkoKepsek,
    pkoKode: pkoKode$1,
    pkoKota,
    pkoLingkungan,
    pkoList: pkoList$1,
    pkoListSemua,
    pkoNis,
    pkoNo,
    pkoParseCek,
    pkoParseKunjungan,
    pkoParseNilai,
    pkoParseTugas,
    pkoPeserta,
    pkoSama,
    pkoSaringTeks: pkoSaringTeks$1,
    pkoSiswaCari,
    pkoSpec,
    pkoStatusTeks,
    pkoTabel: pkoTabel$1,
    pkoTempatCari,
    pkoTemplate,
    pkoTombol,
    pkoTulis,
    pkoUrutTN
  }, Symbol.toStringTag, { value: "Module" }));
  const PK_SET0 = { tolak: "tolak", daftar: "belum", foto: { masuk: 1, pulang: 1, izin: 0, sakit: 0, jurnal: 1 } };
  function pkSet() {
    return PklInti.petaSetelan.setelan(pkList("setelan")[0] || {}, PK_SET0.foto);
  }
  function pkFotoWajib$1(k) {
    return !!pkSet().foto[k];
  }
  function pkSetSimpan(p) {
    if (actRole() !== "admin") return;
    const o = PklInti.lain2.setelan(pkList("setelan")[0], function() {
      return typeof schKode === "function" && schKode();
    }, p, function() {
      return pkSet().foto;
    });
    pkPut("setelan", o).then(function(ok) {
      toast(ok ? "Pengaturan tersimpan." : "Pengaturan tersimpan di perangkat, akan dikirim saat online.");
      render();
    });
    render();
  }
  function pkTabSetelan() {
    return pkReact("setelan", "pk-r-setelan", pkSetelanData);
  }
  function pkSetelanData() {
    return PklInti.petaSetelan.dataSetelan(pkSet());
  }
  const PK_LEAF = {
    css: "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css",
    js: "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js",
    cssSri: "sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=",
    jsSri: "sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo="
  };
  function pkLokData$1() {
    return { t: "lok", k: "_lok", ket: PK.lokMsg || "Atau tempel koordinat dari Google Maps (mis. -6.9175, 107.6191) ke kolom Lintang." };
  }
  function pkEnvLok() {
    return { pk: function() {
      return PK;
    }, render: function() {
      render();
    }, toast: function(m) {
      toast(m);
    }, galat: function(e) {
      return pkLokGalat(e);
    } };
  }
  function pkLokIsi(lat, lng, msg) {
    PklInti.tombolForm.lokIsi(pkEnvLok(), lat, lng, msg);
  }
  function pkLokGalat(e) {
    return PklInti.petaSetelan.galatLokasi(e);
  }
  function pkLokGps() {
    PklInti.tombolForm.lokGps(pkEnvLok());
  }
  function pkLokTempel$1(v) {
    return PklInti.lokTempel(v);
  }
  function pkLokPendek$1(v) {
    return /https?:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps)/i.test(String(v || ""));
  }
  function pkLokBuka$1(v) {
    if (typeof Cloud === "undefined" || !Cloud.on || typeof ldCall !== "function") return Promise.reject(new Error("Tautan pendek butuh koneksi ke server. Salin angka koordinatnya."));
    return pkRepoDrive({ action: "peta", url: String(v).trim() }).then(function(r) {
      return [r.lat, r.lng];
    }, function(e) {
      throw /Aksi tidak dikenal/.test(e.message) ? new Error("Fungsi foto-drive belum diperbarui. Deploy ulang dulu.") : e;
    });
  }
  function pkKoordSimpan(id) {
    return PklInti.tombolForm.koordSimpan({
      lihat: function() {
        return isLihat();
      },
      toast: function(m) {
        toast(m);
      },
      render: function() {
        render();
      },
      isian: function() {
        return PK.kq || (PK.kq = {});
      },
      tempat: function() {
        return pkById("tempat", id);
      },
      hitung: function(o, v) {
        return PklInti.lain2.koordinat(o, v, pkLokTempel$1, pkLokPendek$1);
      },
      bukaTautan: function(v) {
        return pkLokBuka$1(v);
      },
      ulang: function() {
        return pkKoordSimpan(id);
      },
      taruh: function(o) {
        return pkPut("tempat", o);
      }
    }, id);
  }
  function pkLeaflet(cb) {
    PklInti.petaPilih.muatLeaflet(PK, PK_LEAF, cb);
  }
  function pkPeta() {
    PklInti.petaPilih.pilih({ f: PK.f, muat: pkLeaflet, pakai: pkLokIsi });
  }
  function pkSuratData$1(f) {
    return { t: "surat", k: "_surat", ada: !!f.pksFile, hal: Number(f.pksHal) || 0, boleh: !isLihat() };
  }
  let suratBaru = null;
  function pkSuratUnggah(file) {
    PklInti.tombolForm.suratUnggah({
      pk: function() {
        return PK;
      },
      render: function() {
        render();
      },
      toast: function(m) {
        toast(m);
      },
      lihat: function() {
        return isLihat();
      },
      kirim: typeof ldCall === "function" ? function(p) {
        return pkRepoDrive(p).then(function(x) {
          suratBaru = { id: "drive:" + x.fileId, data: p.data };
          return x;
        });
      } : null
    }, file);
  }
  function pkBukaPdf(dataUrl, nama) {
    let a = String(dataUrl).split(","), b = atob(a[1] || ""), u = new Uint8Array(b.length), i;
    for (i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    const url = URL.createObjectURL(new Blob([u], { type: "application/pdf" })), w = window.open(url, "_blank");
    if (!w) {
      const l = document.createElement("a");
      l.href = url;
      l.download = nama || "surat-perjanjian.pdf";
      document.body.appendChild(l);
      l.click();
      l.remove();
    }
    setTimeout(function() {
      URL.revokeObjectURL(url);
    }, 6e4);
  }
  function pkSuratBuka(t) {
    if (!t) return;
    const H = PklInti.lanjut.sumberSurat(t, function(n) {
      return pkSlug(n, 30);
    }, typeof ldCall === "function");
    if (H.cara === "data") return pkBukaPdf(H.data, H.nama);
    if (H.cara === "drive" && suratBaru && t.pksFile === suratBaru.id) return pkBukaPdf(suratBaru.data, H.nama);
    if (H.cara === "drive") {
      toast("Mengambil surat perjanjian…");
      pkRepoDrive({ action: "getpks", docId: t.id, fileId: H.fileId }).then(function(r) {
        pkBukaPdf(r.data, H.nama);
      }).catch(function(e) {
        toast(e && e.message || "Surat tidak bisa dibuka.");
      });
      return;
    }
    toast("Belum ada surat perjanjian terlampir.");
  }
  function pkAlatGps() {
    return { geo: navigator.geolocation, isi: function(g, pesan) {
      PK.gps = g;
      PK.gpsMsg = pesan;
    }, gambar: function() {
      render();
    }, diAbsen: function() {
      return S.tab === "pkl" && PK.mode === "absen";
    } };
  }
  function pkGps() {
    PklInti.perangkat.gps(pkAlatGps());
  }
  function pkCompress$1(file, cb, cap) {
    PklInti.perangkat.kecilkan(file, cb, cap || pkToday() + " " + pkJam(), PKFOTO);
  }
  function pkMasukMalam(sid) {
    return PklInti.masukMalam(pkList("absen"), sid, pkToday(), Date.now());
  }
  function pkSedangPkl(sid, tgl) {
    if (pkSiswaBukanXII(sid)) return null;
    return PklInti.lanjut.sedangPkl(pkTugasSiswa(sid), tgl || pkToday());
  }
  function pkMasaPkl(sid, tgl) {
    return PklInti.lanjut.masaPkl(pkList("tugas"), sid, tgl);
  }
  function pkAbsenKunci(sid) {
    const t = pkToday();
    return PklInti.kunci.absen({
      hariIni: t,
      tugas: pkTugasSiswa(sid),
      malam: pkMasukMalam(sid),
      absen: pkList("absen").filter(function(x) {
        return x.sid === sid;
      }),
      sedangPkl: function() {
        return pkSedangPkl(sid, t);
      },
      label: PK_TIPE
    });
  }
  function pkBolehJurnal$1(sid, tgl) {
    return PklInti.bolehJurnal({
      tugas: pkTugasSiswa(sid),
      hariIni: pkToday(),
      tanggal: tgl,
      sedangPkl: function(t) {
        return pkSedangPkl(sid, t);
      },
      malam: function() {
        return pkMasukMalam(sid);
      },
      sudahMasuk: function(t) {
        return pkList("absen").some(function(x) {
          return x.sid === sid && x.tanggal === t && x.tipe === "masuk" && !x.uji;
        });
      }
    });
  }
  function pkAbsenTerbuka(K) {
    return ["masuk", "pulang", "izin", "sakit"].filter(function(k) {
      return !K[k];
    });
  }
  const PK_DRAF$1 = "tbsm-pkl-draf", PK_DRAFNAMA = { jurnal: "Jurnal kegiatan", jurnalcat: "Catatan jurnal", tempat: "Tempat PKL", tugas: "Penempatan", kunjungan: "Kunjungan", nilai: "Nilai" };
  function pkDrafBaca() {
    try {
      return PklInti.lain2.drafSah(localStorage.getItem(PK_DRAF$1), S.user ? S.user.id : void 0);
    } catch {
      return null;
    }
  }
  function pkDrafHapus$1() {
    clearTimeout(PK.drafT);
    PK.drafKotor = 0;
    try {
      localStorage.removeItem(PK_DRAF$1);
    } catch {
    }
  }
  function pkDrafSimpan() {
    PklInti.sesiForm.drafSimpan(pkSesi());
  }
  function pkDrafTunda() {
    PK.drafKotor = 1;
    clearTimeout(PK.drafT);
    PK.drafT = setTimeout(pkDrafSimpan, 500);
  }
  function pkDrafData() {
    return PklInti.isiForm.draf(pkDrafBaca(), PK_DRAFNAMA);
  }
  function pkDrafKartu() {
    const d = pkDrafData();
    if (!d) return "";
    return isStaff() ? pkReact("draf", "pk-draf", function() {
      return d;
    }) : pkReactMod("js/pkl-siswa-react.js", "PklSiswa", "draf", "pk-draf", d);
  }
  function pkDrafLanjut() {
    PklInti.isiForm.lanjutDraf(PK, pkDrafBaca(), pkFormBuka, function() {
      render();
    });
  }
  function pkAbsenBuka() {
    const me = S.user.id;
    PklInti.layarAbsen.buka(PK, PklInti.perangkat.pilihBuka(me, pkToday(), pkAbsenKunci(me), pkList("absen"), function() {
      return !!pkMasukMalam(me);
    }), toast, pkGps, function() {
      render();
    });
  }
  function pkAbsenFormData() {
    const f = PK.f || {}, tg = pkTugasSiswa(S.user.id), tp = tg && pkById("tempat", tg.tempatId);
    return PklInti.dataFormAbsen({
      sesi: PK.absenSesi,
      tanggal: pkToday(),
      jam: pkJam(),
      f,
      tempat: tp,
      wajib: pkFotoWajib$1(f.tipe),
      tolak: pkSet().tolak,
      berkoordinat: pkTempatBerkoordinat(tp),
      gps: PK.gps,
      gpsPesan: PK.gpsMsg,
      jenis: PK_TIPE,
      ikonKamera: svg(ICO.camera || "", 18),
      pesan: PK.msg,
      kirim: PK.kirim,
      kunci: pkAbsenKunci(S.user.id),
      jarak: pkJarak
    });
  }
  function pkAbsenView() {
    return pkReactMod("js/pkl-siswa-react.js", "PklSiswa", "absenform", "pk-absenform", pkAbsenFormData);
  }
  function pkTempatBerkoordinat(tp) {
    return !!(tp && tp.lat && tp.lng && !isNaN(+tp.lat) && !isNaN(+tp.lng));
  }
  function pkGpsSegar(cb) {
    PklInti.perangkat.gpsSegar(pkAlatGps(), cb);
  }
  function pkAbsenKirim() {
    PklInti.layarAbsen.kirim({
      PK,
      user: function() {
        return S.user;
      },
      hariIni: pkToday,
      jam: function() {
        return pkJam();
      },
      peran: actRole,
      tugas: pkTugasSiswa,
      tempat: function(id) {
        return pkById("tempat", id);
      },
      wajib: pkFotoWajib$1,
      tolak: function() {
        return pkSet().tolak;
      },
      berkoordinat: pkTempatBerkoordinat,
      kunci: pkAbsenKunci,
      malam: pkMasukMalam,
      absen: function() {
        return pkList("absen");
      },
      nama: PK_TIPE,
      jarak: pkJarak,
      id: pkAbsId,
      simpan: function(o) {
        return pkPut("absen", o);
      },
      muat: function() {
        pkLoad();
      },
      gpsSegar: function(cb) {
        pkGpsSegar(cb);
      },
      gambar: function() {
        render();
      },
      toast: function(m) {
        toast(m);
      },
      tunggu: function(cb, ms) {
        setTimeout(cb, ms);
      }
    });
  }
  const modAlat = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
    __proto__: null,
    PK_DRAF: PK_DRAF$1,
    PK_DRAFNAMA,
    PK_LEAF,
    PK_SET0,
    pkAbsenBuka,
    pkAbsenFormData,
    pkAbsenKirim,
    pkAbsenKunci,
    pkAbsenTerbuka,
    pkAbsenView,
    pkAlatGps,
    pkBolehJurnal: pkBolehJurnal$1,
    pkBukaPdf,
    pkCompress: pkCompress$1,
    pkDrafBaca,
    pkDrafData,
    pkDrafHapus: pkDrafHapus$1,
    pkDrafKartu,
    pkDrafLanjut,
    pkDrafSimpan,
    pkDrafTunda,
    pkEnvLok,
    pkFotoWajib: pkFotoWajib$1,
    pkGps,
    pkGpsSegar,
    pkKoordSimpan,
    pkLeaflet,
    pkLokBuka: pkLokBuka$1,
    pkLokData: pkLokData$1,
    pkLokGalat,
    pkLokGps,
    pkLokIsi,
    pkLokPendek: pkLokPendek$1,
    pkLokTempel: pkLokTempel$1,
    pkMasaPkl,
    pkMasukMalam,
    pkPeta,
    pkSedangPkl,
    pkSet,
    pkSetSimpan,
    pkSetelanData,
    pkSuratBuka,
    pkSuratData: pkSuratData$1,
    pkSuratUnggah,
    pkTabSetelan,
    pkTempatBerkoordinat
  }, Symbol.toStringTag, { value: "Module" }));
  function pkToday() {
    return ymd(Date.now());
  }
  function pkJam(ts) {
    return PklInti.bagian3.jam(ts);
  }
  function pkAbsId(sid, tgl, tipe) {
    return PklInti.bagian3.absId(sid, tgl, tipe, uid);
  }
  function pkSelisihMnt(a) {
    return PklInti.tanda.selisihMenit(a);
  }
  function pkFmtMnt(m) {
    return PklInti.tanda.fmtMenit(m);
  }
  function pkOk(o) {
    return typeof schAkunOk === "function" ? schAkunOk({ sekolah: o.sekolah || "" }) : true;
  }
  function pkListAsli(k) {
    return PK.D[k].filter(pkOk);
  }
  function pkByIdAsli(k, id) {
    return PK.D[k].filter(function(x) {
      return x.id === id;
    })[0] || null;
  }
  function pkSaveLocal() {
    const out = PklInti.muatData.salinan(PK.D, Cloud.on);
    try {
      localStorage.setItem(PKKEY, out);
    } catch {
      toast("Penyimpanan perangkat penuh: data PKL tidak tersalin di perangkat.");
    }
  }
  function pkLoadLocal() {
    try {
      PklInti.muatData.pulihkan(PK.D, localStorage.getItem(PKKEY));
    } catch {
    }
  }
  function pkPack(k, o) {
    return PklInti.antrean.kemas(k, o, S.user && S.user.id);
  }
  function pkParse(d) {
    return PklInti.antrean.urai(d);
  }
  function pkSlug(x, n) {
    return PklInti.bagian3.slug(x, n);
  }
  function pkFotoOk(s) {
    return PklInti.foto.fotoOk(s);
  }
  function pkAlatFoto() {
    return {
      antre: PKD,
      bisaUnduh: function() {
        return typeof ldCall === "function";
      },
      ambil: function(docId, id, tgl) {
        return pkRepoDrive({ action: "getpkl", docId, fileId: id, tanggal: tgl });
      },
      segarkan: function() {
        if (S.tab === "pkl" && PK.mode !== "form") render();
      }
    };
  }
  function pkFotoSrc(a) {
    return PklInti.foto.sumber(pkAlatFoto(), a);
  }
  function pkPump() {
    PklInti.foto.pompa(pkAlatFoto());
  }
  function pkRemote(k, o) {
    return PklInti.alur.remote(pkAlur(), k, o);
  }
  function pkAlur() {
    return {
      aktif: function() {
        return Cloud.on;
      },
      siap: function() {
        return !!(Cloud.on && Cloud.db);
      },
      data: function() {
        return PK.D;
      },
      koleksi: PKC,
      staf: function() {
        return isStaff();
      },
      foto: pkUploadFoto,
      ambil: pkRepoAmbil,
      timpa: pkRepoTimpa,
      baru: pkRepoBaru,
      ubah: pkRepoUbah,
      urai: pkParse,
      kemas: pkPack,
      simpan: pkSaveLocal,
      bukanMilik: pkBukanMilik,
      remote: pkRemote,
      saya: function() {
        return S.user && S.user.id;
      },
      sekolah: function() {
        return typeof schKode === "function" ? schKode() : "";
      }
    };
  }
  function pkBukanMilik(o) {
    return PklInti.antrean.bukanMilik(o, S.user && S.user.id, actRole());
  }
  function pkFlush() {
    return PklInti.alur.kuras(pkAlur());
  }
  const PK_PENUH = 24 * 36e5;
  const PK_INC = "tbsm-pkl-inc3";
  function pkIncBaca() {
    try {
      return JSON.parse(localStorage.getItem(PK_INC) || "null");
    } catch {
      return null;
    }
  }
  function pkIncTulis(o) {
    try {
      localStorage.setItem(PK_INC, JSON.stringify(o));
    } catch {
    }
  }
  function pkPeriksa(rows) {
    if (typeof PklInti === "undefined" || !PklInti.periksa) return;
    const m = PklInti.periksa(rows);
    if (!m.length) return;
    console.warn("PKL: dokumen tidak sesuai skema", m);
    if (actRole() === "admin") toast(m.length + " data PKL tidak sesuai format. Data tetap ditampilkan.");
  }
  function pkLoad() {
    return PklInti.muatData.muat({
      PK,
      saya: function() {
        return S.user && S.user.id;
      },
      cloud: function() {
        return Cloud.on;
      },
      siap: function() {
        return Cloud.on && Cloud.db && navigator.onLine !== false;
      },
      lokal: pkLoadLocal,
      kuras: pkFlush,
      staf: function() {
        return isStaff();
      },
      inc: pkIncBaca,
      tulisInc: pkIncTulis,
      hapusInc: function() {
        try {
          localStorage.removeItem(PK_INC);
        } catch {
        }
      },
      db: CFG.DB,
      penuh: PK_PENUH,
      koleksi: PKC,
      semua: PK_KOLEKSI,
      kueri: function(a, b, c) {
        return pkRepoKueri(a, b, c);
      },
      daftar: function(c, q) {
        return pkRepoDaftar(c, q);
      },
      urai: pkParse,
      periksa: pkPeriksa,
      simpan: pkSaveLocal,
      selesai: function() {
        if (typeof pkSalinKoreksiLama === "function") pkSalinKoreksiLama();
        if (typeof pkCatatBimbingan === "function") pkCatatBimbingan();
        if (S.tab === "pkl") render();
      }
    });
  }
  function pkPut(k, o) {
    const p = PklInti.alur.taruh(pkAlur(), k, o);
    return k === "koreksi" ? pkDenganSalinan(p, o) : p;
  }
  function pkDenganSalinan(p, o) {
    return Promise.all([p, pkSalinKoreksi([o])]).then(function(r) {
      return r[0] && r[1];
    });
  }
  async function pkSalinKoreksi(K) {
    let beres = true;
    for (const k of K) {
      const lama = PK.D.koreksisiswa.filter(function(x) {
        return x.id === k.id;
      })[0], s = Object.assign({}, PklInti.lain.salinanKoreksi(k), lama && lama.r ? { r: lama.r } : null);
      if (!await PklInti.alur.taruh(pkAlur(), "koreksisiswa", s)) beres = false;
    }
    return beres;
  }
  function pkSalinKoreksiLama() {
    if (!PK.D.koreksisiswa || !S.user || !isStaff() || typeof isLihat === "function" && isLihat() || PK.err.length) return;
    const K = PklInti.lain.koreksiBelumDisalin(pkListAsli("koreksi"), pkListAsli("koreksisiswa"));
    if (K.length) pkSalinKoreksi(K).catch(function() {
    });
  }
  async function pkDelAsli(k, id) {
    if (typeof isLihat === "function" && isLihat()) {
      toast("Peran ini hanya dapat melihat data.");
      return;
    }
    const hapus = function(j) {
      return PklInti.muat.hapus(function() {
        return PK.D[j];
      }, id, { server: !!Cloud.on, hapusServer: function() {
        return pkRepoHapus(PKC[j], id);
      }, simpan: pkSaveLocal, pesan: toast });
    };
    await hapus(k);
    if (k === "koreksi" && !PK.D.koreksi.some(function(x) {
      return x.id === id;
    })) await hapus("koreksisiswa");
  }
  function pkSiswaAll() {
    return S.users.filter(function(u) {
      return hasRole(u, "siswa") && u.aktif !== false && (typeof schAkunOk !== "function" || schAkunOk(u)) && akunTampil(u);
    }).sort(function(a, b) {
      return String(a.nama).localeCompare(String(b.nama), "id");
    });
  }
  function pkContohTersembunyi(g) {
    return !akunTampilNama(pkNm(g));
  }
  function pkAkunUmum(nama) {
    return akunContohByNama(nama);
  }
  function pkNisSiswa(u) {
    if (!u) return "";
    let n = "";
    try {
      n = typeof pkoNis === "function" ? pkoNis(u) : typeof akNis === "function" ? akNis(u) : "";
    } catch {
    }
    return n || "";
  }
  function pkBandingNis(a, b) {
    return PklInti.bagian3.bandingNis(a, b);
  }
  function pkRosterSiswa() {
    return pkSiswaAll().filter(pkPeserta);
  }
  function pkGuruAll() {
    return S.users.filter(function(u) {
      return hasRole(u, "guru") && u.aktif !== false && (typeof schAkunOk !== "function" || schAkunOk(u));
    }).sort(function(a, b) {
      return String(a.nama).localeCompare(String(b.nama), "id");
    });
  }
  function pkUser(id) {
    return S.users.filter(function(u) {
      return u.id === id;
    })[0] || null;
  }
  function pkTugasSiswa(sid) {
    return PklInti.tugasSiswa(pkList("tugas"), sid);
  }
  function pkNm(o) {
    const u = pkUser(o.sid);
    return u && u.nama || o.nama || "(siswa tidak ditemukan)";
  }
  function pkKl(o) {
    const u = pkUser(o.sid);
    return u && u.kelas || o.kelas || "";
  }
  function pkTempatNama(id) {
    const t = pkById("tempat", id);
    return t ? t.nama : "(tempat dihapus)";
  }
  function pkJarak(a, b, c, d) {
    return PklInti.jarak(a, b, c, d);
  }
  function pkPksStatus(t) {
    return PklInti.statusPks(t, pkToday());
  }
  function pkKunjunganAkhir(tid) {
    return PklInti.kunjunganAkhir(pkList("kunjungan"), tid);
  }
  function pkHariSejak(tgl) {
    return PklInti.bagian3.hariSejak(tgl, tgl && pkToday());
  }
  const PK_HARI = [["12345", "Senin - Jumat"], ["123456", "Senin - Sabtu"], ["234560", "Selasa - Minggu (libur Senin)"], ["012346", "Libur hari Jumat saja"], ["0123456", "Setiap hari"]];
  function pkIso(d) {
    return PklInti.iso(d);
  }
  function pkTglLibur(teks) {
    return PklInti.tglLibur(teks);
  }
  function pkHariTempat(tid) {
    const t = pkById("tempat", tid), l = pkTglLibur((typeof pkSet === "function" ? pkSet().libur || "" : "") + "\n" + (t && t.libur || ""));
    return (t && t.hari || "12345") + (l.length ? "|" + l.join(",") : "");
  }
  function pkMasukKerja(tgl, jadwal) {
    return PklInti.masukKerja(tgl, jadwal);
  }
  function pkHariKerja(a, b, hari) {
    return PklInti.hariKerja(a, b, hari);
  }
  function pkRekap(sid) {
    const t = pkTugasSiswa(sid), A = pkList("absen").filter(function(x) {
      return x.sid === sid && !x.uji;
    });
    return PklInti.rekap(t, A, pkToday(), pkHariTempat(t && t.tempatId));
  }
  function pkAlpa(sid) {
    const t = pkTugasSiswa(sid), A = pkList("absen").filter(function(x) {
      return x.sid === sid && !x.uji;
    });
    return PklInti.tanggalAlpa(t, A, pkToday(), pkHariTempat(t && t.tempatId));
  }
  function pkNilaiAkhir(n) {
    return PklInti.nilaiAkhir(n);
  }
  function pkPredikat(v) {
    return PklInti.predikat(v);
  }
  function pkO(v, l, ket, off) {
    return bpO(v, l, ket, off);
  }
  function pkG(g, o) {
    return bpG(g, o);
  }
  function pkNorm(L) {
    return bpNorm(L);
  }
  function pkFlat(L) {
    return bpFlat(L);
  }
  function pkSelectHtml(attr, L, cur, opt) {
    return bpSelect(attr, L, cur, opt);
  }
  function pkUrutNama(a, b) {
    return String(a.nama).localeCompare(String(b.nama), "id");
  }
  function pkAktifTugas(sid, exc) {
    return pkList("tugas").filter(function(t) {
      return t.sid === sid && t.status === "aktif" && t.id !== exc;
    })[0] || null;
  }
  function pkTerisi(tid, exc) {
    return PklInti.terisi(pkList("tugas"), tid, exc);
  }
  function pkTerisiJalan(tid, exc) {
    const t = pkToday();
    return pkList("tugas").filter(function(g) {
      return g.tempatId === tid && g.status === "aktif" && g.id !== exc && pkSedangJalan(g, t);
    }).length;
  }
  function pkBimbing(gid, exc) {
    return PklInti.bimbingan(pkList("tugas"), gid, exc);
  }
  function pkOptSiswa(ctx, f) {
    return PklInti.bagian3.optSiswa({ ctx, id: f && f.id, sid: f && f.sid, bimbingan: pkSidSaya(), siswa: pkSiswaAll(), peserta: pkPeserta, nilai: function(s) {
      return pkList("nilai").filter(function(x) {
        return x.sid === s;
      })[0];
    }, akhir: function(n) {
      return pkNilaiAkhir(n);
    }, tugas: pkTugasSiswa, aktif: pkAktifTugas, tempat: pkTempatNama, user: pkUser, o: pkO, g: pkG });
  }
  function pkOptTempat(ctx, f) {
    const exc = ctx === "tugas" && f && f.id || "";
    const R = PklInti.pilihanTempat(ctx, ctx === "kunjungan" && pkTempatSaya() || pkList("tempat"), function(t) {
      const k = pkKunjunganAkhir(t.id);
      return { n: pkTerisi(t.id, exc), jalan: pkTerisiJalan(t.id, exc), pks: pkPksStatus(t), kunjungan: !!k, hari: k ? pkHariSejak(k.tanggal) : null };
    });
    return [pkO("", "(pilih tempat PKL)")].concat(R.map(function(g) {
      return pkG(g.judul, g.isi.map(function(x) {
        return pkO(x.v, x.l, x.ket, x.off);
      }));
    }));
  }
  function pkGuruPilihan(cur) {
    return pkHanyaBimbingan() ? pkGuruAll().filter(function(u) {
      return u.id === S.user.id || u.id === cur;
    }) : pkGuruAll();
  }
  function pkOptGuru(f) {
    return [pkO("", "(pilih guru pembimbing)")].concat(pkGuruPilihan(f && f.guruId).map(function(u) {
      return pkO(u.id, u.nama, PklInti.bagian3.ketBimbing(pkBimbing(u.id, "")));
    }));
  }
  const PK_NEGERI = [["dalam", "Dalam negeri"], ["luar", "Luar negeri"]];
  const PK_STATUS = [["aktif", "Aktif", "Dihitung dalam kuota tempat"], ["selesai", "Selesai", "Tidak dihitung dalam kuota"], ["dibatalkan", "Dibatalkan", "Tidak dihitung dalam kuota dan rekap"]];
  const PK_VERIF = [["", "Belum diketahui"], ["instruktur", "Instruktur"], ["guru", "Guru pembimbing"], ["keduanya", "Instruktur dan guru"]];
  const PK_MODE = [["luring", "Kunjungan langsung", "Datang ke tempat PKL"], ["daring", "Daring (telepon/video)", "Tanpa datang ke tempat PKL"]];
  const dataOrang = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
    __proto__: null,
    PK_HARI,
    PK_INC,
    PK_MODE,
    PK_NEGERI,
    PK_PENUH,
    PK_STATUS,
    PK_VERIF,
    pkAbsId,
    pkAktifTugas,
    pkAkunUmum,
    pkAlatFoto,
    pkAlpa,
    pkAlur,
    pkBandingNis,
    pkBimbing,
    pkBukanMilik,
    pkByIdAsli,
    pkContohTersembunyi,
    pkDelAsli,
    pkDenganSalinan,
    pkFlat,
    pkFlush,
    pkFmtMnt,
    pkFotoOk,
    pkFotoSrc,
    pkG,
    pkGuruAll,
    pkGuruPilihan,
    pkHariKerja,
    pkHariSejak,
    pkHariTempat,
    pkIncBaca,
    pkIncTulis,
    pkIso,
    pkJam,
    pkJarak,
    pkKl,
    pkKunjunganAkhir,
    pkListAsli,
    pkLoad,
    pkLoadLocal,
    pkMasukKerja,
    pkNilaiAkhir,
    pkNisSiswa,
    pkNm,
    pkNorm,
    pkO,
    pkOk,
    pkOptGuru,
    pkOptSiswa,
    pkOptTempat,
    pkPack,
    pkParse,
    pkPeriksa,
    pkPksStatus,
    pkPredikat,
    pkPump,
    pkPut,
    pkRekap,
    pkRemote,
    pkRosterSiswa,
    pkSalinKoreksi,
    pkSalinKoreksiLama,
    pkSaveLocal,
    pkSelectHtml,
    pkSelisihMnt,
    pkSiswaAll,
    pkSlug,
    pkTempatNama,
    pkTerisi,
    pkTerisiJalan,
    pkTglLibur,
    pkToday,
    pkTugasSiswa,
    pkUrutNama,
    pkUser
  }, Symbol.toStringTag, { value: "Module" }));
  const PKC = { tempat: "pkl", tugas: "pkl_tugas", absen: "pkl_catat", jurnal: "pkl_catat", kunjungan: "pkl_nilai", nilai: "pkl_nilai", cek: "pkl_nilai", koreksi: "pkl_nilai", koreksisiswa: "pkl", setelan: "pkl", info: "pkl" };
  const PK_KOLEKSI = ["pkl", "pkl_tugas", "pkl_catat", "pkl_nilai"];
  function pkRepoEnv() {
    return {
      db: CFG.DB,
      staf: () => isStaff(),
      norm: (s) => schNorm(s),
      cloud: Cloud,
      appwrite: () => Appwrite,
      server: typeof ldCall === "function" ? ldCall : void 0,
      timpa: pkRepoTimpa
    };
  }
  function pkRepoKueri(staf, me, sejak) {
    return PklInti.repoKueri(Appwrite.Query, staf, me, sejak);
  }
  function pkBuat(col, id, data) {
    return PklInti.repoBuat(pkRepoEnv(), col, id, data);
  }
  function pkLewatServer(p) {
    return PklInti.repoLewatServer(pkRepoEnv(), p);
  }
  function pkRepoAmbil(col, id) {
    return PklInti.repoAmbil(CFG.DB, Cloud, col, id);
  }
  function pkRepoTimpa(col, id, data) {
    return PklInti.repoTimpa(CFG.DB, Cloud, col, id, data);
  }
  function pkRepoBaru(col, id, data) {
    return PklInti.repoBaru(pkRepoEnv(), col, id, data);
  }
  function pkRepoUbah(col, id, data) {
    return PklInti.repoUbah(pkRepoEnv(), col, id, data);
  }
  function pkRepoHapus(col, id) {
    return PklInti.repoHapus(pkRepoEnv(), col, id);
  }
  function pkRepoDrive(p) {
    return ldCall(p);
  }
  function pkRepoDaftar(col, q) {
    return Cloud.list(col, q);
  }
  async function pkUploadFoto(o) {
    await PklInti.repoUnggahFoto({
      aktif: () => Cloud.on && !PKD.off && typeof ldCall === "function",
      kirim: pkRepoDrive,
      pengguna: (sid) => pkUser(sid) || S.user || {},
      slug: pkSlug,
      jam: pkJam,
      simpan: (id, foto) => {
        PKD.cache[id] = foto;
      },
      matikan: () => {
        PKD.off = true;
      }
    }, o);
  }
  const repo = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
    __proto__: null,
    PKC,
    PK_KOLEKSI,
    pkBuat,
    pkLewatServer,
    pkRepoAmbil,
    pkRepoBaru,
    pkRepoDaftar,
    pkRepoDrive,
    pkRepoEnv,
    pkRepoHapus,
    pkRepoKueri,
    pkRepoTimpa,
    pkRepoUbah,
    pkUploadFoto
  }, Symbol.toStringTag, { value: "Module" }));
  const PKMG = { sid: "", senin: "", jml: "6" };
  const PKMG_HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const PKMG_CAT1 = "Jurnal kegiatan disusun oleh peserta didik sebagai dokumen pekerjaan yang dilaksanakan.";
  const PKMG_CAT2 = "*) Catatan diberikan oleh pembimbing dunia kerja pada setiap kegiatan atau waktu tertentu.";
  function pkmgTambah(tgl, n) {
    return PklInti.tambahHari(tgl, n);
  }
  function pkmgSenin(tgl) {
    return PklInti.senin(tgl);
  }
  function pkmgTglPendek(s) {
    return PklInti.tglPendek(s);
  }
  function pkmgTglPanjang(s) {
    return PklInti.tglPanjang(s);
  }
  function pkmgHariTgl(s) {
    return PklInti.hariTgl(s, PKMG_HARI);
  }
  function pkmgAwal(sid) {
    return PklInti.awalJurnal(pkTugasSiswa(sid), pkJurnalSiswa(sid), pkToday());
  }
  function pkmgNomor(sid, senin) {
    return PklInti.selisihMinggu(pkmgSenin(pkmgAwal(sid)), senin) + 1;
  }
  function pkmgRentang(R) {
    return pkmgTglPanjang(R[0].tgl) + " s.d. " + pkmgTglPanjang(R[R.length - 1].tgl);
  }
  function pkmgDaftarSenin(sids) {
    return PklInti.daftarSenin(sids.map((sid) => {
      const tg = pkTugasSiswa(sid), J = pkJurnalSiswa(sid);
      return { awal: pkmgAwal(sid), selesai: tg && tg.selesai, jurnalAkhir: J.length ? J[J.length - 1].tanggal : "" };
    }), pkToday());
  }
  function absenSiswa(sid) {
    return pkList("absen").filter((x) => x.sid === sid && !x.uji);
  }
  function pkmgBaris(sid, senin) {
    const hari = [];
    for (let i = 0; i < 7; i++) hari.push(pkmgTambah(senin, i));
    return PklInti.barisMinggu(hari, PKMG.jml, pkJurnalSiswa(sid), absenSiswa(sid));
  }
  function pkmgTinggi(n) {
    return PklInti.tinggiBaris(n);
  }
  function pkmgRekap(sid, senin) {
    const tg = pkTugasSiswa(sid), hr = pkHariTempat(tg && tg.tempatId);
    return PklInti.rekapMinggu(senin, absenSiswa(sid), { mulai: tg && tg.mulai, selesai: tg && tg.selesai }, pkToday(), (t) => pkMasukKerja(t, hr));
  }
  function pkmgKota() {
    return typeof schEf === "function" ? schEf().kota : "Bandung";
  }
  function pkmgEnv() {
    return {
      ascii: pkAscii,
      kop: pkKop,
      identPdf: pkPdfIdent,
      gayaKepala: PK_TH,
      cat: [PKMG_CAT1, PKMG_CAT2],
      hari: PKMG_HARI,
      nis: pkNisSiswa,
      identitas: pkIdentSiswa,
      nomor: pkmgNomor,
      baris: pkmgBaris,
      rekap: pkmgRekap,
      rentang: pkmgRentang,
      hariTgl: pkmgHariTgl,
      tglPanjang: pkmgTglPanjang,
      hariIni: pkToday,
      kota: pkmgKota,
      tinggi: pkmgTinggi
    };
  }
  function pkmgHalIsi(doc, sid, senin) {
    return PklInti.halamanIsi(pkmgEnv(), doc, sid, senin);
  }
  function pkmgHalKosong(doc, sid, jml) {
    return PklInti.halamanKosong(pkmgEnv(), doc, sid, jml);
  }
  function pkmgCetakEnv() {
    return {
      st: PKMG,
      masuk: () => !!S.user,
      saya: () => S.user.id,
      staf: () => isStaff(),
      tugas: pkTugasSiswa,
      jurnal: pkJurnalSiswa,
      tugasSaya: () => pkListSaya("tugas"),
      contoh: pkContohTersembunyi,
      nama: (id) => pkNm({ sid: id }),
      daftar: pkmgDaftarSenin,
      senin: pkmgSenin,
      hariIni: pkToday,
      siap: pkPdfSiap,
      toast,
      doc: pkmgBuatDoc,
      nomor: pkmgNomor,
      baris: pkmgBaris,
      isi: pkmgHalIsi,
      kosong: pkmgHalKosong,
      kaki: pkPdfFoot,
      user: pkUser,
      slug: pkSlug,
      kode: () => pkoKode(),
      tambah: pkmgTambah,
      pendek: pkmgTglPendek,
      opsi: pkO,
      pilihHtml: (a, L, c, o) => bpSelect(a, L, c, o).html,
      tempat: pkTempatNama
    };
  }
  function env() {
    return pkmgCetakEnv();
  }
  function pkmgSiswaBoleh() {
    return PklInti.cetak.siswaBoleh(env());
  }
  function pkmgPilih() {
    return PklInti.cetak.pilih(env());
  }
  function pkMingguKartu() {
    return PklInti.cetak.kartu(env());
  }
  function pkmgBuatDoc() {
    return new window.jspdf.jsPDF({ unit: "mm", format: "a4" });
  }
  function pkmgIsi() {
    return PklInti.cetak.isi(env());
  }
  function pkmgSemua() {
    return PklInti.cetak.semua(env());
  }
  function pkmgKosong() {
    return PklInti.cetak.kosong(env());
  }
  function pasangMingguan() {
    document.addEventListener("click", (e) => {
      const t = e.target, b = t.closest && t.closest('[data-act^="pkl-mg-"]');
      if (!b || !S.user) return;
      const a = b.dataset.act;
      if (a === "pkl-mg-isi") pkmgIsi();
      else if (a === "pkl-mg-semua") pkmgSemua();
      else if (a === "pkl-mg-kosong") pkmgKosong();
    });
    document.addEventListener("change", (e) => {
      const t = e.target;
      if (!t || !t.dataset || t.dataset.pkmg === void 0 || !S.user) return;
      const k = t.dataset.pkmg;
      if (k === "sid") {
        PKMG.sid = t.value;
        PKMG.senin = "";
        render();
      } else if (k === "senin") PKMG.senin = t.value;
      else if (k === "jml") PKMG.jml = t.value;
    });
  }
  const mingguan = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
    __proto__: null,
    PKMG,
    PKMG_CAT1,
    PKMG_CAT2,
    PKMG_HARI,
    pasangMingguan,
    pkMingguKartu,
    pkmgAwal,
    pkmgBaris,
    pkmgBuatDoc,
    pkmgCetakEnv,
    pkmgDaftarSenin,
    pkmgEnv,
    pkmgHalIsi,
    pkmgHalKosong,
    pkmgHariTgl,
    pkmgIsi,
    pkmgKosong,
    pkmgKota,
    pkmgNomor,
    pkmgPilih,
    pkmgRekap,
    pkmgRentang,
    pkmgSemua,
    pkmgSenin,
    pkmgSiswaBoleh,
    pkmgTambah,
    pkmgTglPanjang,
    pkmgTglPendek,
    pkmgTinggi
  }, Symbol.toStringTag, { value: "Module" }));
  const PKBR = { t: void 0, maks: 40 };
  const PKB_BACA = "tbsm-pkl-baca.";
  function pkbBaca() {
    try {
      return +localStorage.getItem(PKB_BACA + (S.user && S.user.id || "")) || 0;
    } catch {
      return 0;
    }
  }
  function pkbTandaiBaca(ts) {
    try {
      if (S.user) localStorage.setItem(PKB_BACA + S.user.id, String(ts));
    } catch {
    }
  }
  function pkbPesanSaya() {
    const me = S.user.id;
    return pkList("info").filter(function(x) {
      return x.sid === me;
    }).sort(function(a, b) {
      return (b.ts || 0) - (a.ts || 0);
    });
  }
  function pkbTgl(s) {
    return s ? pkTglRingkas(s) : "";
  }
  function pkbSiswaData() {
    const me = S.user, tg = pkTugasSiswa(me.id), tp = tg && pkById("tempat", tg.tempatId), mg = tg && typeof pkmgNomor === "function" ? "Minggu ke-" + pkmgNomor(me.id, pkmgSenin(pkToday())) : "";
    return PklInti.beranda.siswa(!!tg, [mg, tp ? tp.nama : ""], pkbPesanSaya(), pkList("jurnal").filter(function(x) {
      return x.sid === me.id;
    }), pkbBaca(), pkbTgl);
  }
  function pkbSiswaTandai() {
    clearTimeout(PKBR.t);
    PKBR.t = setTimeout(function() {
      if (!S.user || S.tab !== "pkl") return;
      let m = 0;
      pkbPesanSaya().forEach(function(x) {
        if ((x.ts || 0) > m) m = x.ts || 0;
      });
      if (m > pkbBaca()) pkbTandaiBaca(m);
    }, 6e3);
  }
  function pkbSiswaView() {
    pkbSiswaTandai();
    return pkReactMod("js/pkl-siswa-react.js", "PklSiswa", "beranda", "pk-beranda", pkbSiswaData);
  }
  function pkbBimbingan() {
    return pkListSaya("tugas").filter(function(g) {
      return g.status === "aktif" && !pkContohTersembunyi(g);
    }).sort(function(a, b) {
      return pkNm(a).localeCompare(pkNm(b), "id");
    });
  }
  function pkbStatusHari(g, tgl, A, hr) {
    return PklInti.statusHari(g, tgl, A.map(function(x) {
      return x.tipe;
    }), function() {
      return pkMasukKerja(tgl, hr);
    });
  }
  function pkbStafData() {
    const tgl = pkToday(), G = pkbBimbingan(), Aall = pkListSaya("absen").filter(function(x) {
      return x.tanggal === tgl && !x.uji;
    }), Jall = pkListSaya("jurnal"), me = S.user.id, adm = actRole() === "admin";
    const R = PklInti.beranda.staf(
      { tugas: G, absen: Aall, jurnal: Jall, tempat: pkListSaya("tempat"), info: pkList("info").filter(function(x) {
        return adm || x.dari === me;
      }) },
      tgl,
      { nama: pkNm, kelas: pkKl, namaTempat: pkTempatNama, status: function(g, A) {
        return pkbStatusHari(g, tgl, A, pkHariTempat(g.tempatId));
      }, kunjunganAkhir: pkKunjunganAkhir, hariSejak: pkHariSejak, tgl: pkbTgl }
    );
    return {
      peran: "staf",
      tanggal: pkbTgl(tgl),
      boleh: !isLihat(),
      ringkas: R.ringkas,
      perhatian: R.perhatian,
      baris: R.baris.slice(0, PKBR.maks),
      sisa: Math.max(0, R.baris.length - PKBR.maks),
      terkirim: R.terkirim,
      kosong: pkHanyaBimbingan() ? "Anda belum membimbing siswa. Minta Admin atau Wakasek Hubin menetapkan siswa bimbingan Anda." : "Belum ada siswa PKL aktif."
    };
  }
  function pkTabBeranda() {
    return pkReact("beranda", "pk-r-beranda", pkbStafData) + (typeof pkMingguKartu === "function" ? pkMingguKartu() : "");
  }
  function pkbOptUntuk$1() {
    return PklInti.daftar.opsiPenerima(pkbBimbingan(), { opsi: pkO, grup: pkG, nama: pkNm, namaTempat: pkTempatNama });
  }
  function pkbPenerima(untuk) {
    return PklInti.daftar.penerima(pkbBimbingan(), untuk);
  }
  function pkbUntukTeks(untuk, R) {
    return PklInti.daftar.untukTeks(untuk, R, pkNm, pkTempatNama);
  }
  function pkbKirim$1(o) {
    if (!isStaff() || isLihat()) {
      PK.msg = "Hanya guru, Wakasek Hubin, atau admin yang dapat mengirim pesan.";
      return render();
    }
    const R = pkbPenerima(o.untuk);
    if (!R.length) {
      PK.msg = "Tidak ada siswa penerima. Pilih penerima lain.";
      return render();
    }
    if (R.length > 60) {
      PK.msg = "Terlalu banyak penerima (" + R.length + "). Kirim per tempat PKL (maks 60 siswa).";
      return render();
    }
    const judul = String(o.judul || "").trim().slice(0, 80), isi = String(o.isi || "").trim().slice(0, 800);
    if (!judul || !isi) {
      PK.msg = "Lengkapi: judul dan isi pesan";
      return render();
    }
    const me = S.user, grup = uid(), untuk = pkbUntukTeks(o.untuk, R), tgl = pkToday();
    PK.simpan = 1;
    render();
    Promise.all(R.map(function(g) {
      return pkPut("info", { id: uid(), grup, sid: g.sid, judul, isi, penting: o.prioritas === "penting" ? 1 : 0, dari: me.id, dariNama: me.nama || "", untuk, jml: R.length, tanggal: tgl });
    })).then(function(r) {
      PK.simpan = 0;
      PK.mode = "list";
      PK.f = null;
      PK.msg = "";
      PK.tab = "beranda";
      if (r.some(function(x) {
        return !x;
      })) toast("Sebagian pesan tersimpan di perangkat dan dikirim saat online.");
      else toast("Pesan terkirim ke " + R.length + " siswa.");
      render();
    }, function() {
      PK.simpan = 0;
      PK.msg = "Gagal mengirim. Coba lagi.";
      render();
    });
  }
  function pkbHapusGrup(grup) {
    const me = S.user.id, adm = actRole() === "admin", L = pkList("info").filter(function(x) {
      return (x.grup || x.id) === grup && (adm || x.dari === me);
    });
    if (!L.length) return;
    const kerja = function() {
      Promise.all(L.map(function(x) {
        return pkDel("info", x.id);
      })).then(render);
    };
    if (typeof uiConfirm === "function") uiConfirm("Hapus pesan ini untuk semua penerima (" + L.length + " siswa)?\nPesan yang dihapus hilang dari Beranda siswa.").then(function(ok) {
      if (ok) kerja();
    });
    else kerja();
  }
  function pasangBeranda() {
    document.addEventListener("click", function(e) {
      const b = e.target.closest && e.target.closest('[data-act^="pkl-pesan"]');
      if (!b || !S.user) return;
      const a = b.dataset.act, v = b.dataset.v;
      if (a === "pkl-pesan-baru" || a === "pkl-pesan-siswa") {
        if (!isStaff() || isLihat()) {
          toast("Peran ini tidak dapat mengirim pesan.");
          return;
        }
        PK.pesanUntuk = a === "pkl-pesan-siswa" ? v : "";
        pkFormBuka("info");
      } else if (a === "pkl-pesan-hapus") {
        if (isStaff() && !isLihat()) pkbHapusGrup(v);
      }
    });
  }
  const modBeranda = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
    __proto__: null,
    PKBR,
    PKB_BACA,
    pasangBeranda,
    pkTabBeranda,
    pkbBaca,
    pkbBimbingan,
    pkbHapusGrup,
    pkbKirim: pkbKirim$1,
    pkbOptUntuk: pkbOptUntuk$1,
    pkbPenerima,
    pkbPesanSaya,
    pkbSiswaData,
    pkbSiswaTandai,
    pkbSiswaView,
    pkbStafData,
    pkbStatusHari,
    pkbTandaiBaca,
    pkbTgl,
    pkbUntukTeks
  }, Symbol.toStringTag, { value: "Module" }));
  function pkJamPulang(tp) {
    return PklInti.lain.jamPulang(tp);
  }
  function pkPerluJurnal(sid) {
    if (typeof pkSiswaBukanXII === "function" && pkSiswaBukanXII(sid)) return null;
    const g = pkTugasSiswa(sid), d = pkToday(), sama = function(x) {
      return x.sid === sid && x.tanggal === d;
    };
    const tipe = pkList("absen").filter(function(x) {
      return sama(x) && !x.uji;
    }).map(function(x) {
      return x.tipe;
    });
    return PklInti.perluJurnal(g, d, tipe, pkList("jurnal").some(sama)) ? { tugas: g, tempat: pkById("tempat", g.tempatId) } : null;
  }
  function pkIngatData() {
    return { perlu: !!pkPerluJurnal(S.user.id), izin: typeof Notification !== "undefined" && Notification.permission === "default" };
  }
  function pkIngatHtml() {
    if (!S.user || !pkTugasSiswa(S.user.id)) return "";
    return pkReactMod("js/pkl-siswa-react.js", "PklSiswa", "ingat", "pk-ingat", pkIngatData);
  }
  function pkIcs(g, tp, jadwal) {
    return PklInti.lain.ics(g, tp, jadwal, pkToday(), /* @__PURE__ */ new Date());
  }
  function pkKalender() {
    const g = pkTugasSiswa(S.user.id);
    if (!g) return;
    const a = document.createElement("a"), url = URL.createObjectURL(new Blob([pkIcs(g, pkById("tempat", g.tempatId), pkHariTempat(g.tempatId))], { type: "text/calendar" }));
    a.href = url;
    a.download = "pengingat-jurnal-pkl.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function() {
      URL.revokeObjectURL(url);
    }, 6e4);
    toast("Buka berkas yang terunduh, lalu simpan ke kalender.");
  }
  function pkIngatCek() {
    try {
      if (!S.user || isStaff() || typeof Notification === "undefined" || Notification.permission !== "granted" || !navigator.serviceWorker) return;
      if (!PK.loaded && !PK.loading) pkLoadLocal();
      const p = pkPerluJurnal(S.user.id), kunci = "tbsm-ingat-jurnal-" + S.user.id;
      if (!PklInti.lanjut.waktunyaIngat(!!p, pkJam(), function() {
        return pkJamPulang(p.tempat);
      }, localStorage.getItem(kunci), pkToday())) return;
      localStorage.setItem(kunci, pkToday());
      const cek = Cloud.on && Cloud.db && navigator.onLine !== false ? pkRepoDaftar("pkl_catat", [Appwrite.Query.equal("sid", [S.user.id]), Appwrite.Query.equal("jenis", ["jurnal"]), Appwrite.Query.equal("tanggal", [pkToday()])]) : Promise.resolve([]);
      cek.catch(function() {
        return [];
      }).then(function(L) {
        if (!L.length) pkIngatKirim();
      });
    } catch {
    }
  }
  function pkIngatKirim() {
    try {
      navigator.serviceWorker.ready.then(function(r) {
        r.showNotification("Jurnal PKL belum diisi", { body: "Tulis kegiatan hari ini sebelum lupa.", icon: "assets/icon-192.png", tag: "jurnal-pkl" });
      });
    } catch {
    }
  }
  const PK_KOREKSI$1 = [["masuk", "Hadir"], ["izin", "Izin"], ["sakit", "Sakit"], ["alpa", "Tanpa keterangan (batalkan absen)"]];
  function pkOptKoreksi$1() {
    return PklInti.lanjut.pilihanKoreksi(pkList("tugas"), pkTempatSaya() ? S.user.id : null, function(v, l, ket) {
      return pkO(v, l, ket);
    }, pkNm, pkTempatNama);
  }
  function pkTerapkanKoreksi(A, K) {
    return PklInti.lain.terapkanKoreksi(A, K);
  }
  function pkKoreksiData(d) {
    const baris = PklInti.lanjut.barisKoreksi(pkList("koreksi"), d, PK_KOREKSI$1, pkNm);
    if (typeof pkById !== "function") return { boleh: !isLihat(), baris };
    return { boleh: !isLihat(), baris: baris.map((b) => {
      const s = pkById("koreksisiswa", b.id);
      const status = s && s.r && !s.d ? "Terkirim ke siswa" : "BELUM terkirim ke siswa" + (s && s.err ? " (" + s.err + ")" : "");
      return { ...b, cat: [pkTglRingkas(d), b.cat, status].filter(Boolean).join(" · ") };
    }) };
  }
  function pklFotoTerima(file, inp) {
    PklInti.foto.terima({ pk: function() {
      return PK;
    }, render: function() {
      render();
    }, kecilkan: pkCompress, hariIni: pkToday }, file, inp);
  }
  const pengingat = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
    __proto__: null,
    PK_KOREKSI: PK_KOREKSI$1,
    pkIcs,
    pkIngatCek,
    pkIngatData,
    pkIngatHtml,
    pkIngatKirim,
    pkJamPulang,
    pkKalender,
    pkKoreksiData,
    pkOptKoreksi: pkOptKoreksi$1,
    pkPerluJurnal,
    pkTerapkanKoreksi,
    pklFotoTerima
  }, Symbol.toStringTag, { value: "Module" }));
  function pkAlatSaring() {
    return { kelas: pkKl, namaSiswa: pkNm, namaTempat: pkTempatNama, guru: pkUser, berkoordinat: pkTempatBerkoordinat, statusPks: pkPksStatus, kunjunganAkhir: pkKunjunganAkhir, hariSejak: pkHariSejak, terisiJalan: function(id) {
      return pkTerisiJalan(id, "");
    } };
  }
  function pkSaring$1(tab, recs, get) {
    const sat = PK_SATUAN[tab] || "data", H = PklInti.saring(pkAlatSaring(), { atribut: PK_SARING[tab] || [], label: PK_SL, tetap: PK_TETAP, satuan: sat }, PK.flt[tab] = PK.flt[tab] || {}, recs, get), item = H.item, aktif = H.aktif, out = H.list;
    (PK.sar = PK.sar || {})[tab] = item;
    return { list: out, aktif, bar: item.length ? '<details class="pk-sar" data-pksar="' + tab + '"' + ((PK.sarBuka || {})[tab] ? " open" : "") + "><summary>Saring" + (aktif ? '<span class="pk-sar-n">' + aktif + " aktif</span>" : "") + "</summary>" + pkReact("saring", "pk-saring-" + tab, { tab, item }) + "</details>" + (aktif ? '<div class="note">Menampilkan ' + out.length + " dari " + recs.length + " " + sat + '. <button type="button" class="btn small" data-act="pkl-flt-reset" data-v="' + tab + '">Setel ulang saringan</button></div>' : "") : "" };
  }
  function pkPill(c, t) {
    return '<span class="pill ' + c + '">' + esc(t) + "</span>";
  }
  function pkTempatCard(t, kecil) {
    const ps = pkPksStatus(t), n = pkList("tugas").filter(function(x) {
      return x.tempatId === t.id && x.status === "aktif";
    }).length;
    return '<div class="note"><b>' + esc(t.nama) + "</b>" + (t.bidang ? " · " + esc(t.bidang) : "") + "<br>" + esc([t.alamat, t.kota].filter(Boolean).join(", ")) + (t.instruktur ? "<br>Instruktur: " + esc(t.instruktur) + (t.instrTelp ? " (" + esc(t.instrTelp) + ")" : "") : "") + (t.jam ? "<br>Jam kerja: " + esc(t.jam) : "") + "<br>Hari kerja: " + esc((PK_HARI.filter(function(x) {
      return x[0] === (t.hari || "12345");
    })[0] || PK_HARI[0])[1]) + (kecil ? "" : "<br>" + pkPill(ps[0], ps[1]) + " " + pkPill("plain", n + (t.kuota ? "/" + t.kuota : "") + " siswa")) + "</div>";
  }
  function pkSiswaData() {
    const me = S.user, tg = pkTugasSiswa(me.id), tp = tg && pkById("tempat", tg.tempatId), t = pkToday(), mine = pkList("absen").filter(function(x) {
      return x.sid === me.id;
    }).sort(function(a, b) {
      return b.ts - a.ts;
    }), hr = mine.filter(function(x) {
      return x.tanggal === t;
    }), jr = pkList("jurnal").filter(function(x) {
      return x.sid === me.id;
    }).sort(function(a, b) {
      return String(b.tanggal).localeCompare(String(a.tanggal)) || b.ts - a.ts;
    }), mulai = tg && tg.mulai || "", selesai = tg && tg.selesai || "", luar = function(a) {
      return PklInti.siswaData.luarPeriode(a, mulai, selesai);
    }, d = {
      idSiswa: me.id,
      ikonKamera: svg(ICO.camera || "", 18),
      tempat: null,
      guru: "",
      instruktur: "",
      periode: "",
      belum: "Anda belum ditempatkan. Guru pembimbing akan menetapkan tempat PKL Anda" + (pkSet().daftar === "tidak" ? "." : "; daftar tempat ada di bawah."),
      hariIni: null,
      rekap: null
    };
    if (tg && tp) {
      const gu = tg.guruId && pkUser(tg.guruId);
      d.tempat = {
        nama: tp.nama || "",
        bidang: tp.bidang || "",
        alamat: [tp.alamat, tp.kota].filter(Boolean).join(", "),
        instruktur: tp.instruktur || "",
        instrTelp: tp.instrTelp || "",
        jam: tp.jam || "",
        hari: (PK_HARI.filter(function(x) {
          return x[0] === (tp.hari || "12345");
        })[0] || PK_HARI[0])[1]
      };
      d.guru = gu ? gu.nama : tg.guruNama || "-";
      d.instruktur = tg.instruktur || "";
      d.periode = pkPeriodeTeks(tg);
    }
    if (tg) {
      d.hariIni = { tanggal: t, chips: Object.keys(PK_TIPE).map(function(k) {
        const a = hr.filter(function(x) {
          return x.tipe === k;
        })[0];
        return a ? { label: PK_TIPE[k], jam: a.jam || "" } : null;
      }).filter(Boolean) };
      const r = pkRekap(me.id);
      const al = pkAlpa(me.id);
      if (al.length) d.alpa = al;
      d.rekap = { hadir: r.hadir, izin: r.izin, sakit: r.sakit, alpa: r.alpa, mulai, selesai, luarPeriode: mine.filter(luar).length };
    }
    const Kk = pkAbsenKunci(me.id), buka = pkAbsenTerbuka(Kk);
    d.absen = { boleh: !Kk.mulai && buka.length > 0, alasan: Kk.mulai || (buka.length ? "" : "Absen hari ini sudah lengkap.") };
    const bj0 = tg ? pkBolehJurnal$1(me.id, void 0) : "Anda belum ditempatkan di tempat PKL.";
    d.jurnalBuka = { boleh: !bj0, alasan: Kk.mulai ? "" : bj0 };
    d.riwayat = PklInti.siswaData.riwayat(mine, PK_TIPE, pkFotoSrc, luar);
    d.jurnal = PklInti.siswaData.jurnalSaya(jr, pkFotoSrc, Date.now());
    return d;
  }
  function pkBerandaTambahan() {
    const me = S.user, tg = pkTugasSiswa(me.id);
    if (!tg) return null;
    const tp = pkById("tempat", tg.tempatId), t = pkToday(), jr = pkList("jurnal").filter(function(x) {
      return x.sid === me.id;
    }), tipe = pkList("absen").filter(function(x) {
      return x.sid === me.id && x.tanggal === t && !x.uji;
    }).map(function(x) {
      return x.tipe;
    });
    const titik = tp && tp.lat !== "" && tp.lat != null && tp.lng !== "" && tp.lng != null ? tp.lat + "," + tp.lng : tp ? [tp.nama, tp.alamat, tp.kota].filter(Boolean).join(" ") : "";
    return {
      kemajuan: PklInti.siswaData.kemajuan(tg.mulai || "", tg.selesai || "", t),
      jurnalHariIni: jr.some(function(x) {
        return x.tanggal === t;
      }),
      jumlahJurnal: jr.length,
      masuk: tipe.indexOf("masuk") >= 0,
      pulang: tipe.indexOf("pulang") >= 0,
      libur: !pkMasukKerja(t, pkHariTempat(tg.tempatId)),
      peta: titik ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(titik) : "",
      telp: String(tp && tp.instrTelp || "").replace(/[^\d+]/g, "")
    };
  }
  const PKISI = { u: "", t: 0, st: 0, n: null };
  function pkIsiTempat() {
    const hitung = function(L) {
      const n = {};
      L.forEach(function(x) {
        if (x.status === "aktif") n[x.tempatId] = (n[x.tempatId] || 0) + 1;
      });
      return n;
    };
    if (!Cloud.on) return { st: 2, n: hitung(pkList("tugas")) };
    if (PKISI.u !== S.user.id) {
      PKISI.u = S.user.id;
      PKISI.st = 0;
      PKISI.n = null;
    }
    if (PKISI.st !== 1 && (!PKISI.st || Date.now() - PKISI.t > 3e5)) {
      PKISI.st = 1;
      const u = S.user.id;
      Promise.resolve(pkRepoDaftar("pkl_tugas", [])).then(function(d) {
        if (PKISI.u !== u) return;
        PKISI.n = hitung(d.map(pkParse).filter(pkOk));
        PKISI.st = 2;
      }, function() {
        PKISI.st = 3;
      }).then(function() {
        PKISI.t = Date.now();
        if (S.tab === "pkl" && PK.tab === "tempat" && PK.mode === "list") render();
      });
    }
    return { st: PKISI.st, n: PKISI.n };
  }
  function pkTempatSiswa(t, isi) {
    const k = PklInti.siswaData.kuotaTempat(t.kuota, isi);
    return '<div class="dv"><div class="note"><b>' + esc(t.nama) + "</b><br>" + esc([t.bidang, t.kota].filter(Boolean).join(" · ")) + "<br>" + pkPill(k.nada, k.teks) + "</div></div>";
  }
  function pkSiswaView() {
    const tg = pkTugasSiswa(S.user.id), sd = pkSet().daftar, adaDaftar = sd === "selalu" || sd === "belum" && !tg;
    const tabs = [["beranda", "Beranda", "saya"], ["absen", "Absen", "absen"], ["jurnal", "Jurnal", "jurnal"]].concat(adaDaftar ? [["tempat", "Tempat PKL", "tempat"]] : []);
    const tab = tabs.some(function(x) {
      return x[0] === PK.tab;
    }) ? PK.tab : "beranda";
    let h = pkReactMod("js/pkl-siswa-react.js", "PklSiswa", "menu", "pk-tab-siswa", { tab, daftar: tabs.map(function(x) {
      return { k: x[0], l: x[1], ikon: pkIkon(x[2], 16) };
    }) });
    if (tab !== "tempat") h += pkReactMod("js/pkl-siswa-react.js", "PklSiswa", "siswa", "pk-siswa", Object.assign(pkSiswaData(), { bagian: tab }, tab === "beranda" ? { lanjutan: pkBerandaTambahan() } : {}));
    if (tab === "beranda") h += (typeof pkbSiswaView === "function" ? pkbSiswaView() : "") + pkIngatHtml();
    if (tab === "jurnal" && typeof pkMingguKartu === "function") h += pkMingguKartu();
    if (tab === "tempat") {
      const T0 = pkList("tempat").sort(pkUrutNama), Z = pkSaring$1("daftar", T0), I = pkIsiTempat();
      const isi = function(x) {
        return I.n ? I.n[x.id] || 0 : null;
      };
      const penuh = function(x) {
        return PklInti.siswaData.kuotaTempat(x.kuota, isi(x)).sisa === 0 ? 1 : 0;
      };
      const T = Z.list.slice().sort(function(a, b) {
        return penuh(a) - penuh(b);
      });
      h += '<div class="card"><b>Daftar tempat PKL (' + T.length + (Z.aktif ? " dari " + T0.length : "") + ")</b>" + (I.st === 1 && !I.n ? '<div class="note">Memuat jumlah siswa…</div>' : I.st === 3 && !I.n ? '<div class="note">Jumlah siswa belum bisa dimuat. Periksa internet, lalu buka lagi nanti.</div>' : "") + Z.bar + (T.length ? T.map(function(x) {
        return pkTempatSiswa(x, isi(x));
      }).join("") : '<div class="note">' + (T0.length ? "Tidak ada tempat PKL yang cocok dengan saringan." : "Belum ada tempat PKL.") + "</div>") + "</div>";
    }
    return h;
  }
  function pkThumb(a) {
    const src = pkFotoSrc(a);
    return src ? '<img class="pk-th" data-act="pkl-zoom" data-v="' + esc(a.id) + '" src="' + src + '" alt="Foto">' : a.foto || a.fotoAda ? '<div class="pk-th pk-kosong">foto</div>' : "";
  }
  function pkAksi(k, id) {
    return '<div class="row" style="gap:6px"><button type="button" class="btn small" data-act="pkl-edit" data-k="' + k + '" data-v="' + esc(id) + '">Ubah</button><button type="button" class="btn small danger" data-act="pkl-del" data-k="' + k + '" data-v="' + esc(id) + '">Hapus</button></div>';
  }
  function pkRingkasData() {
    const t = pkToday(), T = pkListSaya$1("tempat"), G = pkListSaya$1("tugas").filter(function(x) {
      return x.status === "aktif" && !pkContohTersembunyi(x);
    }), bel = pkHanyaBimbingan$1() ? null : pkSiswaAll().filter(pkPeserta$1).filter(function(u) {
      return !pkTugasSiswa(u.id);
    }).length;
    return PklInti.siswaData.ringkas(
      { tempat: T, tugas: G, absen: pkListSaya$1("absen"), jurnal: pkListSaya$1("jurnal"), nilai: pkListSaya$1("nilai").length, belum: bel },
      t,
      { jalan: function(g) {
        return pkSedangJalan(g, t);
      }, masuk: function(g) {
        return pkMasukKerja(t, pkHariTempat(g.tempatId));
      }, kunjunganAkhir: pkKunjunganAkhir, hariSejak: pkHariSejak }
    );
  }
  function pkTempatSaya$1() {
    if (actRole() !== "guru" || !S.user) return null;
    return PklInti.daftar.tempatGuru(S.user.id, pkList("tugas"), pkList("kunjungan"), pkList("tempat"));
  }
  function pkSidSaya$1() {
    return pkHanyaBimbingan$1() ? PklInti.daftar.sidGuru(S.user.id, pkList("tugas")) : null;
  }
  function pkListSaya$1(k) {
    let L = pkList(k);
    if (k === "jurnal" && isStaff()) L = L.filter(function(x) {
      return akunTampilNama(x.nama);
    });
    if (!pkHanyaBimbingan$1()) return L;
    return PklInti.daftar.lingkupGuru(k, L, S.user.id, { tempat: pkTempatSaya$1, sid: pkSidSaya$1 });
  }
  function pkKoordData(L) {
    const n = L.filter(function(t) {
      return !pkTempatBerkoordinat(t);
    }).length;
    return PklInti.absenTab.koord(n, L.length, !!n && isLihat(), (PK.flt.tempat || {}).koord);
  }
  function pkAlatTab() {
    return {
      nama: pkNm,
      kelas: pkKl,
      namaTempat: pkTempatNama,
      guru: pkUser,
      tglRingkas: pkTglRingkas,
      hari: PK_HARI,
      cek: PK_CEK,
      tipe: PK_TIPE,
      statusPks: pkPksStatus,
      aktifDi: function(id) {
        return pkList("tugas").filter(function(x) {
          return x.tempatId === id && x.status === "aktif";
        }).length;
      },
      terisiJalan: function(id) {
        return pkTerisiJalan(id, "");
      },
      kunjunganAkhir: pkKunjunganAkhir,
      hariSejak: pkHariSejak,
      esc,
      aksi: pkAksi,
      thumb: pkThumb,
      tanda: pkTandaAbsen,
      periode: pkPeriodeTeks,
      nilaiAkhir: pkNilaiAkhir,
      predikat: pkPredikat,
      rekap: pkRekap,
      cekSiswa: pkCekOf$1
    };
  }
  function pkTempatData() {
    const L = PK._tempat || { T: [], kosong: "" };
    return { kosong: L.kosong, tempat: PklInti.tab.tempat(pkAlatTab(), L.T, !isLihat(), PK.kq || {}) };
  }
  function pkTabTempatData() {
    const sy = pkTempatSaya$1(), T0 = PklInti.daftar.urut.tempat(sy || pkList("tempat")), Z = pkSaring$1("tempat", T0), T = Z.list;
    const K = PklInti.judul.tempat(T.length, T0.length, Z.aktif, !!sy);
    PK._tempat = { T, kosong: K.kosong };
    return {
      judul: K.judul,
      bimbingan: !!sy,
      tombol: typeof pkxTombol === "function" ? pkxTombol() : [],
      koord: pkKoordData(T0),
      saring: pkKotakSaring("tempat", Z, T0.length),
      daftar: pkTempatData()
    };
  }
  function pkTugasData() {
    const L = PK._tugas || { G: [], kosong: "" };
    return { kosong: L.kosong, tugas: PklInti.tab.tugas(pkAlatTab(), L.G, pkToday(), pkBolehTempatkan$1()) };
  }
  function pkTabTugasData() {
    const G0 = PklInti.daftar.urut.tugas(pkListSaya$1("tugas"), pkTempatNama, pkNm), Z = pkSaring$1("tugas", G0), G = Z.list, bel = pkHanyaBimbingan$1() ? [] : pkSiswaAll().filter(pkPeserta$1).filter(function(u) {
      return !pkTugasSiswa(u.id);
    });
    const K = PklInti.judul.tugas(G.length, G0.length, Z.aktif);
    PK._tugas = { G, kosong: K.kosong };
    return {
      judul: K.judul,
      cepat: pkBolehTempatkan$1() ? pkCepatData() : null,
      tombol: pkTombolEkspor("tugas"),
      saring: pkKotakSaring("tugas", Z, G0.length),
      belum: bel.length ? { jumlah: bel.length, nama: bel.map(function(u) {
        return u.nama + (u.kelas ? " (" + u.kelas + ")" : "");
      }).join(", ") } : null,
      daftar: pkTugasData()
    };
  }
  function pkAbsenData() {
    const L = PK._absen || { A: [], blm: [], total: 0 }, H = typeof pkoAbsenHari === "function" ? pkoAbsenHari() : [];
    return PklInti.tab.absen(pkAlatTab(), L, H, isStaff(), actRole() === "admin");
  }
  function pkTabAbsenData() {
    const d = PK.ft || pkToday(), A0 = PklInti.absenTab.padaTanggal(pkListSaya$1("absen"), d, function(x) {
      return akunTampilNama(x.nama);
    }), Z = pkSaring$1("absen", A0), A = Z.list, G = pkListSaya$1("tugas").filter(function(x) {
      return x.status === "aktif" && !pkContohTersembunyi(x);
    }), blm = PklInti.absenTab.belum(G, A, d, function(g) {
      return pkMasukKerja(d, pkHariTempat(g.tempatId));
    });
    PK._absen = { A, blm, total: A0.length, aktif: Z.aktif };
    return {
      uji: pkUjiData(),
      tanggal: d,
      koreksi: pkKoreksiData(d),
      alpa: pkAlpaData(),
      tombol: pkTombolEkspor("absen"),
      saring: pkKotakSaring("absen", Z, A0.length),
      absen: pkAbsenData()
    };
  }
  function pkAlpaData() {
    const G = pkListSaya$1("tugas").filter(function(g) {
      return g.status !== "dibatalkan" && !pkContohTersembunyi(g);
    });
    const L = G.filter(function(g, i) {
      return G.findIndex(function(y) {
        return y.sid === g.sid;
      }) === i;
    }).map(function(g) {
      return { sid: g.sid, nama: pkNm(g), tanggal: pkAlpa(g.sid) };
    });
    return { boleh: !isLihat(), hari: PklInti.lain.alpaPerTanggal(L) };
  }
  function pkTandaAbsen(a) {
    const t = PklInti.tanda.peringatan(a);
    return t ? '<div class="note"><span class="pill warn">' + t[0] + "</span> " + esc(t[1]) + "</div>" : "";
  }
  function pkUjiData() {
    if (actRole() !== "admin") return null;
    const G = pkList("tugas").filter(function(g) {
      return g.status === "aktif" && !pkContohTersembunyi(g);
    });
    return { hari: pkToday(), siswa: G.map(function(g) {
      return { sid: g.sid, nama: pkNm(g) };
    }) };
  }
  function pkJurnalData() {
    const L = PK._jurnal || { J: [], kosong: "" };
    return { kosong: L.kosong, jurnal: PklInti.tab.jurnal(pkAlatTab(), L.J) };
  }
  function pkTombolEkspor(tab) {
    return typeof pkoTombol === "function" ? pkoTombol(tab) : [];
  }
  function pkKotakSaring(tab, Z, total) {
    return PklInti.tombol.kotak(tab, (PK.sar || {})[tab], (PK.sarBuka || {})[tab], Z.aktif, Z.list.length, total, PK_SATUAN);
  }
  function pkTabJurnalData() {
    const J0 = PklInti.daftar.urut.jurnal(pkListSaya$1("jurnal")), Z = pkSaring$1("jurnal", J0), J = Z.list.slice(0, 60);
    const K = PklInti.judul.jurnal(Z.list.length, J0.length, Z.aktif);
    PK._jurnal = { J, kosong: K.kosong };
    return { jumlah: K.jumlah, tombol: pkTombolEkspor("jurnal"), saring: pkKotakSaring("jurnal", Z, J0.length), daftar: pkJurnalData() };
  }
  function pkKunjunganData() {
    const L = PK._kunjungan || { K: [], kosong: "" };
    return { kosong: L.kosong, kunjungan: PklInti.tab.kunjungan(pkAlatTab(), L.K) };
  }
  function pkNilaiData() {
    const L = PK._nilai || { N: [], kosong: "" };
    return { kosong: L.kosong, nilai: PklInti.tab.nilai(pkAlatTab(), L.N) };
  }
  function pkCekOf$1(sid) {
    return pkById("cek", "cek_" + sid);
  }
  function pkCekData() {
    const L = PK._cek || { G: [], kosong: "" };
    return { kosong: L.kosong, daftar: PK_CEK.map(function(x) {
      return [x[0], x[1]];
    }), siswa: PklInti.tab.cek(pkAlatTab(), L.G) };
  }
  function pkTabKunjunganData() {
    const K0 = PklInti.daftar.urut.kunjungan(pkListSaya$1("kunjungan")), Z = pkSaring$1("kunjungan", K0), K = Z.list;
    const H = PklInti.judul.kunjungan(K.length, K0.length, Z.aktif);
    PK._kunjungan = { K, kosong: H.kosong };
    return { jumlah: H.jumlah, tombol: pkTombolEkspor("kunjungan"), saring: pkKotakSaring("kunjungan", Z, K0.length), daftar: pkKunjunganData() };
  }
  function pkTabNilaiData() {
    const N0 = PklInti.daftar.urut.nilai(pkListSaya$1("nilai")), Z = pkSaring$1("nilai", N0), N = Z.list;
    PK.vis.nilai = N.map(function(x) {
      return x.sid;
    });
    const K = PklInti.judul.nilai(N.length, N0.length, Z.aktif);
    PK._nilai = { N, kosong: K.kosong };
    return { jumlah: K.jumlah, semua: K.semua, tombol: pkTombolEkspor("nilai"), saring: pkKotakSaring("nilai", Z, N0.length), daftar: pkNilaiData() };
  }
  function pkTabCekData() {
    const G0 = PklInti.daftar.urut.nama(pkListSaya$1("tugas").filter(function(x) {
      return x.status !== "dibatalkan";
    }), pkNm), Z = pkSaring$1("cek", G0), G = Z.list;
    PK._cek = { G, kosong: PklInti.judul.cek(G0.length).kosong };
    return { tombol: pkTombolEkspor("cek"), saring: pkKotakSaring("cek", Z, G0.length), daftar: pkCekData() };
  }
  function pkBolehTempatkan$1() {
    const r = actRole();
    return r === "admin" || r === "hubin";
  }
  function pkHanyaBimbingan$1() {
    return actRole() === "guru" && !!S.user;
  }
  function pkRekapBaris$1() {
    const kt = pkHanyaBimbingan$1();
    return PklInti.daftar.rekapBaris({
      tugas: pkList("tugas"),
      nilai: pkList("nilai"),
      jurnal: pkList("jurnal"),
      cek: PK_CEK,
      hanyaBimbingan: kt,
      guruId: kt ? S.user.id : "",
      tampil: akunTampilNama,
      nama: pkNm,
      kelas: pkKl,
      roster: pkRosterSiswa,
      rekap: pkRekap,
      cekSiswa: pkCekOf$1,
      nilaiAkhir: pkNilaiAkhir,
      guru: pkUser,
      nis: function(sid) {
        return pkNisSiswa(pkUser(sid));
      },
      banding: pkBandingNis
    });
  }
  function pkRekapData() {
    return { baris: PklInti.tab.rekap(pkAlatTab(), PK._rekap || []) };
  }
  function pkTabRekapData() {
    const R0 = pkRekapBaris$1(), Z = pkSaring$1("rekap", R0, function(x) {
      return x.g;
    }), R = Z.list;
    PK._rekap = R;
    const K = PklInti.judul.rekap(R.length, R0.length, Z.aktif, pkHanyaBimbingan$1());
    return {
      judul: K.judul,
      catatan: K.catatan,
      tombol: pkTombolEkspor("rekap"),
      saring: pkKotakSaring("rekap", Z, R0.length),
      bulanan: pkBulananData(),
      daftar: pkRekapData()
    };
  }
  function pkPeserta$1(u) {
    return pkTingkatXII(u.kelas) || !!pkTugasSiswa(u.id);
  }
  function pkJudulData() {
    const sk = typeof schNama === "function" ? schNama() : "", kd = typeof schKode === "function" ? schKode() : "", staf = isStaff();
    const d = /* @__PURE__ */ new Date(), y = d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1;
    const tab = pkTabs().filter(function(x) {
      return x[0] === PK.tab;
    })[0] || PK_TABS[0];
    const pil = [{ t: "Tahun ajaran " + y + "/" + (y + 1) + (PK_SEMESTER[kd] ? " · Semester " + pkSemesterTeks(kd) : ""), polos: false }];
    if (sk) pil.push({ t: sk, polos: true });
    pil.push({ t: "Kelas XII", polos: true });
    if (isLihat()) pil.push({ t: "Hanya lihat", polos: true });
    return { ikon: pkIkon(staf ? tab[0] : "saya", 18), judul: staf ? tab[1] : "PKL saya", pil };
  }
  function pkPetaData() {
    const d = PK.ft || pkToday();
    return PklInti.petaSetelan.dataPeta({
      tanggal: d,
      bengkelSaya: pkTempatSaya$1(),
      absen: pkList("absen"),
      tempat: pkList("tempat"),
      tugas: pkList("tugas"),
      guruId: function() {
        return S.user.id;
      },
      tersembunyi: pkContohTersembunyi,
      guru: pkUser,
      nama: pkNm,
      kelas: pkKl,
      masukKerja: function(tid) {
        return pkMasukKerja(d, pkHariTempat(tid));
      }
    });
  }
  function pkBulananData() {
    const sy = pkTempatSaya$1(), abs = pkList("absen"), T = pkList("tugas").filter(function(g) {
      return g.status !== "dibatalkan" && akunTampilNama(pkNm(g)) && (!sy || g.guruId === S.user.id);
    });
    return { hariIni: pkToday(), siswa: PklInti.absenTab.bulanan(abs, T, { nama: pkNm, kelas: pkKl, namaTempat: pkTempatNama, hariTempat: pkHariTempat }) };
  }
  function pkCepatData() {
    return {
      hariIni: pkToday(),
      siswa: pkRosterSiswa().filter(function(u) {
        return !pkTugasSiswa(u.id);
      }).sort(pkBandingNis).map(function(u) {
        return { id: u.id, nama: u.nama, kelas: u.kelas || "" };
      }),
      bengkel: pkList("tempat").sort(pkUrutNama).map(function(t) {
        return { id: t.id, nama: t.nama, sisa: +t.kuota ? Math.max(0, +t.kuota - pkTerisi(t.id, "")) : null };
      }),
      guru: pkGuruAll().map(function(u) {
        return { id: u.id, nama: u.nama };
      }),
      simpan: pkCepatSimpan
    };
  }
  async function pkCepatSimpan(ids, tempatId, guruId, mulai, selesai) {
    const boleh = pkBolehTempatkan$1(), tp = boleh ? pkById("tempat", tempatId) : null;
    return PklInti.tombolForm.cepatSimpan({
      hitung: function() {
        return PklInti.lain2.cepat({ boleh, tempat: tp, mulai, selesai, ids, aktif: function(sid) {
          return pkAktifTugas(sid, "");
        }, terisi: function(t) {
          return pkTerisi(t, "");
        } });
      },
      guru: function() {
        return pkUser(guruId);
      },
      id: function() {
        return uid();
      },
      taruh: function(o) {
        return pkPut("tugas", o);
      },
      render: function() {
        render();
      },
      pesan: function(n, nama, tunda) {
        return PklInti.lain2.pesanCepat(n, nama || "", tunda);
      }
    }, tp, guruId, mulai, selesai);
  }
  const layarData = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
    __proto__: null,
    PKISI,
    pkAbsenData,
    pkAksi,
    pkAlatSaring,
    pkAlatTab,
    pkAlpaData,
    pkBerandaTambahan,
    pkBolehTempatkan: pkBolehTempatkan$1,
    pkBulananData,
    pkCekData,
    pkCekOf: pkCekOf$1,
    pkCepatData,
    pkCepatSimpan,
    pkHanyaBimbingan: pkHanyaBimbingan$1,
    pkIsiTempat,
    pkJudulData,
    pkJurnalData,
    pkKoordData,
    pkKotakSaring,
    pkKunjunganData,
    pkListSaya: pkListSaya$1,
    pkNilaiData,
    pkPeserta: pkPeserta$1,
    pkPetaData,
    pkPill,
    pkRekapBaris: pkRekapBaris$1,
    pkRekapData,
    pkRingkasData,
    pkSaring: pkSaring$1,
    pkSidSaya: pkSidSaya$1,
    pkSiswaData,
    pkSiswaView,
    pkTabAbsenData,
    pkTabCekData,
    pkTabJurnalData,
    pkTabKunjunganData,
    pkTabNilaiData,
    pkTabRekapData,
    pkTabTempatData,
    pkTabTugasData,
    pkTandaAbsen,
    pkTempatCard,
    pkTempatData,
    pkTempatSaya: pkTempatSaya$1,
    pkTempatSiswa,
    pkThumb,
    pkTombolEkspor,
    pkTugasData,
    pkUjiData
  }, Symbol.toStringTag, { value: "Module" }));
  function pkSchema(k) {
    return PklInti.skemaFormulir(k, {
      tp: pkTP(),
      optSiswa: pkOptSiswa,
      optTempat: pkOptTempat,
      optGuru: pkOptGuru,
      optKoreksi: pkOptKoreksi,
      optUntuk: function() {
        return pkbOptUntuk();
      },
      koreksi: PK_KOREKSI,
      negeri: PK_NEGERI,
      hari: PK_HARI,
      status: PK_STATUS,
      mode: PK_MODE,
      verif: PK_VERIF
    });
  }
  function pkKolom(fl, val, f) {
    if (fl.t === "foto") {
      const v = val == null ? "" : val;
      return { t: "html", k: fl.k, html: PklInti.isiForm.foto(fl.l, v, pkFotoWajib("jurnal"), v ? pkFotoSrc({ id: f && f.id || "", foto: v }) : "", svg(ICO.camera || "", 18), esc) };
    }
    const kolom = PklInti.susunKolom({ norm: pkNorm, datar: pkFlat, opsi: pkO }, fl, val, f || {});
    return fl.k === "libur" ? { ...kolom, umum: pkSet().libur || "" } : kolom;
  }
  function pkDefault(k) {
    const u = PK.pesanUntuk;
    if (k === "info") PK.pesanUntuk = "";
    return PklInti.nilaiAwal(k, { hariIni: pkToday(), guruSendiri: pkHanyaBimbingan() ? S.user.id : "", tanggalDipilih: PK.ft, pesanUntuk: u });
  }
  const PK_JUDUL = { koreksi: "Koreksi absen", tempat: "Tempat PKL", tugas: "Penempatan siswa", jurnal: "Jurnal kegiatan", jurnalcat: "Catatan jurnal", kunjungan: "Monitoring PKL", nilai: "Nilai PKL", info: "Pesan ke siswa" };
  function pkTombolData(aksi, label) {
    return { aksi, label, sibuk: !!PK.simpan, pesan: PK.msg || "" };
  }
  function pkAksiAtas(aksi, label) {
    return pkReact("tombol", "pk-tombol", function() {
      return pkTombolData(aksi, label);
    });
  }
  function pkNilaiTeks(f) {
    return PklInti.isiForm.nilaiTeks(pkNilaiAkhir(f), pkPredikat);
  }
  function pkFormView() {
    const k = PK.fk, F = pkSchema(k), f = PK.f || {};
    let h = PklInti.kepalaFormulir(k, f, PK_JUDUL, function() {
      return pkHanyaBimbingan() && !(k === "nilai" ? Object.keys(pkSidSaya()).length : pkTempatSaya().length);
    }, esc);
    const kolom = PklInti.tombolForm.susunIsian(k, F, function(fl) {
      const x = fl;
      return pkKolom(x, f[x.k], f);
    }, function() {
      return pkLokData();
    }, function() {
      return pkSuratData(f);
    });
    PK.formulir = kolom;
    h += pkReact("formulir", "pk-formulir", { id: k + ":" + (f.id || "") + ":" + (PK.fno || 0), kolom });
    if (k === "nilai") h += '<div class="note" id="pk-na">' + pkNilaiTeks(f) + "</div>";
    return h + pkAksiAtas("pkl-save", k === "info" ? "Kirim" : "Simpan") + "</div>";
  }
  function pkEnvSimpan() {
    const me = S.user;
    return {
      me,
      uid,
      hariIni: pkToday,
      peran: actRole,
      staf: isStaff,
      hanyaBimbingan: pkHanyaBimbingan,
      skema: pkSchema,
      fotoWajib: function() {
        return pkFotoWajib("jurnal");
      },
      bolehJurnal: function(t) {
        return pkBolehJurnal(me.id, t);
      },
      bolehTempatkan: pkBolehTempatkan,
      sidSaya: pkSidSaya,
      daftar: pkList,
      cari: pkById,
      user: pkUser,
      tugasSiswa: pkTugasSiswa,
      bolehKoreksi: function(sid) {
        return pkOptKoreksi().some(function(x) {
          return x && x.v === sid;
        }) || !!pkTugasSiswa(sid);
      },
      nama: pkNm,
      kelas: pkKl,
      lokTempel: pkLokTempel,
      lokPendek: pkLokPendek
    };
  }
  function pkSesi$1() {
    return {
      pk: function() {
        return PK;
      },
      render: function() {
        render();
      },
      toast: function(m) {
        toast(m);
      },
      saya: function() {
        return S.user && S.user.id;
      },
      cari: function(k, i) {
        return pkById(k, i);
      },
      awal: function(k) {
        return pkDefault(k);
      },
      siapkan: function() {
        return PklInti.siapkanSimpan(PK.fk, PK.f || {}, pkEnvSimpan());
      },
      info: function(x) {
        return pkbKirim(x);
      },
      bukaTautan: function(t) {
        return pkLokBuka(t);
      },
      taruh: function(k, o) {
        return pkPut(k, o);
      },
      drafHapus: function() {
        pkDrafHapus();
      },
      kunciDraf: typeof PK_DRAF === "string" ? PK_DRAF : ""
    };
  }
  function pkFormBuka$1(k, id) {
    PklInti.sesiForm.buka(pkSesi$1(), k, id);
  }
  function pkSimpan() {
    return PklInti.sesiForm.simpan(pkSesi$1());
  }
  const formulir = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
    __proto__: null,
    PK_JUDUL,
    pkAksiAtas,
    pkDefault,
    pkEnvSimpan,
    pkFormBuka: pkFormBuka$1,
    pkFormView,
    pkKolom,
    pkNilaiTeks,
    pkSchema,
    pkSesi: pkSesi$1,
    pkSimpan,
    pkTombolData
  }, Symbol.toStringTag, { value: "Module" }));
  Object.assign(
    globalThis,
    repo,
    dataOrang,
    layarData,
    cetakPkl,
    cetakDaftar,
    mingguan,
    excel,
    modBeranda,
    modIo,
    modAlat,
    formulir,
    pengingat,
    { pkList: pkListAsli, pkById: pkByIdAsli, pkDel: pkDelAsli }
  );
  if (typeof document !== "undefined") {
    pasangExcelTempat();
    pasangMingguan();
    pasangBeranda();
    pasangIo();
  }
})();
