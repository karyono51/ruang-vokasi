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
  function pkbOptUntuk() {
    return PklInti.daftar.opsiPenerima(pkbBimbingan(), { opsi: pkO, grup: pkG, nama: pkNm, namaTempat: pkTempatNama });
  }
  function pkbPenerima(untuk) {
    return PklInti.daftar.penerima(pkbBimbingan(), untuk);
  }
  function pkbUntukTeks(untuk, R) {
    return PklInti.daftar.untukTeks(untuk, R, pkNm, pkTempatNama);
  }
  function pkbKirim(o) {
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
    pkbKirim,
    pkbOptUntuk,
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
  Object.assign(globalThis, repo, cetakDaftar, mingguan, excel, modBeranda);
  if (typeof document !== "undefined") {
    pasangExcelTempat();
    pasangMingguan();
    pasangBeranda();
  }
})();
