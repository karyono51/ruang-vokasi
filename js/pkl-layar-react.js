(function() {
  "use strict";
  const PKC = { tempat: "pkl", tugas: "pkl_tugas", absen: "pkl_catat", jurnal: "pkl_catat", kunjungan: "pkl_nilai", nilai: "pkl_nilai", cek: "pkl_nilai", koreksi: "pkl_nilai", setelan: "pkl", info: "pkl" };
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
  Object.assign(globalThis, repo, cetakDaftar, mingguan, excel);
  if (typeof document !== "undefined") {
    pasangExcelTempat();
    pasangMingguan();
  }
})();
