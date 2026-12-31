(function() {
  function pasangAbsenSelfie() {
    if (typeof PK === "undefined" || typeof PKC === "undefined" || typeof pkPut !== "function") return;
    PKC.absenkelas = "pkl_catat";
    PKC.selfiekelas = "pkl";
    if (!PK.D.absenkelas) PK.D.absenkelas = [];
    if (!PK.D.selfiekelas) PK.D.selfiekelas = [];
    var AKS_DEF = "XTSM1", AKS_TIPE = { alpa: "Alpa", masuk: "Masuk", pulang: "Pulang", izin: "Izin", sakit: "Sakit" };
    var AKS = { t: 0, busy: 0, local: 0, sig: "", ov: null, rb: "", bulan: "", tgl: "", f: null, msg: "", gps: null, gpsMsg: "", tautan: [], tautanMuat: 0, durasi: 30, form: null, formSig: "", dirty: 0, lokMsg: "", tm: 0, tries: 0, hari: "", buka: {}, segarT: 0, segarBusy: 0, segarMsg: "", hariN: null, hariErr: "" };
    var AKG = { keep: {}, sibuk: false, hasil: "" };
    var AKS_HR = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"], AKS_BL = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    function aksTgl(t) {
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(t || ""));
      if (!m) return String(t || "");
      var d = new Date(+m[1], +m[2] - 1, +m[3]);
      return AKS_HR[d.getDay()] + ", " + +m[3] + " " + AKS_BL[+m[2] - 1] + " " + m[1];
    }
    function aksNorm(s) {
      return PklInti.guruAturan.norm(s);
    }
    function aksTelat(jam, batas) {
      return PklInti.guruAturan.telat(jam, batas);
    }
    function aksRekap(ids, recs, bulan, libur) {
      return PklInti.guruAturan.rekap(ids, recs, bulan, libur);
    }
    function aksToken() {
      var a = new Uint8Array(24), s = "", i;
      if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a);
      else for (i = 0; i < 24; i++) a[i] = Math.floor(Math.random() * 256);
      for (i = 0; i < 24; i++) s += (a[i] % 36).toString(36);
      return s + Date.now().toString(36).slice(-8);
    }
    function aksUrl(tok) {
      var b = location.href.split("#")[0].split("?")[0];
      b = b.slice(0, b.lastIndexOf("/") + 1);
      return b + "laporan.html?t=" + encodeURIComponent(tok);
    }
    if (window.PklInti && PklInti.absen) {
      aksTgl = PklInti.absen.tanggalRamah;
      aksNorm = PklInti.absen.normal;
      aksTelat = PklInti.absen.telat;
      aksRekap = PklInti.absen.rekap;
      if (PklInti.absen.senin) {
        aksYmd = PklInti.absen.ymd;
        aksAkhirMg = PklInti.absen.akhirMinggu;
        aksSenin = function(t, l) {
          return PklInti.absen.senin(t || pkToday(), l);
        };
      }
    }
    if (window.PklInti && PklInti.absen && PklInti.absen.gabung) {
      (function(A) {
        aksGabung = function(k, docs, t0) {
          PK.D[k] = A.gabung(PK.D[k], docs.map(pkParse), t0);
        };
        aksTambah = function(k, docs) {
          PK.D[k] = A.tambah(PK.D[k], docs.map(pkParse));
        };
        aksGabungKoreksi = function(docs, sid, tgl, t0) {
          PK.D.koreksi = A.gabungKoreksi(PK.D.koreksi || [], docs.map(pkParse), sid, tgl, t0);
        };
        aksGabungJurnal = function(docs, sid, tgl, t0) {
          PK.D.jurnal = A.gabungJurnal(PK.D.jurnal, docs.map(pkParse), sid, tgl, t0);
        };
        aksId = function(sid, tgl, tipe) {
          return A.idTetap(sid, tgl, tipe) || uid();
        };
      })(PklInti.absen);
    }
    window.AKSX = { muatArsip: function() {
      return akaMuat();
    }, hapus: aksHapusServer, hapusSatu: aksHapusSatu, admin: function() {
      return aksGandaAdmin();
    }, isiFoto: aksIsiFoto, boleh: aksStafBoleh, pasang: aksPasang, buka: function() {
      aksBukaStaf();
    }, muatTugas: function() {
      return aksMuatTugas();
    }, tgl: aksTgl, norm: aksNorm, telat: aksTelat, rekap: aksRekap, token: aksToken, url: aksUrl, tempel: aksTempel, sinkron: aksFormSinkron, arsip: function() {
      return AKA;
    }, gabung: aksGabung, id: aksId, status: akaStatus, tulisStatus: akkTulis, kartuArsip: aksKartuArsip, arsipAksi: aksArsipAksi, seninMg: aksSenin, pesanGrup: aksPesanGrup, peta: aksPeta, state: AKS, sets: aksSets, setSiswa: aksSetSiswa, muat: aksMuatSiswa, renderStaf: aksRenderStaf, tandaWaktu: aksTandaWaktu, muatHari: aksMuatHari, segar: aksSegar, catatSegar: aksCatatSegar, ganda: aksKelompokGanda, gandaHapus: aksGandaHapus, gandaPilih: aksGandaPilih, gandaState: AKG, kartuGanda: aksKartuGanda, bukaSiswa: aksBukaSiswa, statusHari: aksStatusHari, kartuPkl: aksKartuPkl };
    function aksSets() {
      return pkList("selfiekelas").filter(function(x) {
        return x.aktif !== false;
      });
    }
    function aksSetSiswa() {
      var me = S.user && S.user.id;
      return aksSets().filter(function(s) {
        return (s.ids || []).indexOf(me) > -1;
      })[0] || null;
    }
    function aksGabung(k, docs, t0) {
      PK.D[k] = PklInti.dataSelfie.gabung(docs.map(pkParse), PK.D[k], t0);
    }
    function aksTambah(k, docs) {
      PK.D[k] = PklInti.dataSelfie.tambah(docs.map(pkParse), PK.D[k]);
    }
    function aksGabungKoreksi(docs, sid, tgl, t0) {
      PK.D.koreksi = PklInti.dataSelfie.gabungKoreksi(docs.map(pkParse), PK.D.koreksi || [], sid, tgl, t0);
    }
    function aksGabungJurnal(docs, sid, tgl, t0) {
      PK.D.jurnal = PklInti.muatAbsen.gabungJurnal(docs.map(pkParse), PK.D.jurnal, sid, tgl, t0);
    }
    function aksId(sid, tgl, tipe) {
      return PklInti.layarSiswa.idAbsen(sid, tgl, tipe, uid);
    }
    function aksDaftar(k, saring) {
      return Cloud.list(k, Object.keys(saring).map(function(f) {
        return Appwrite.Query.equal(f, saring[f]);
      }));
    }
    function aksMuatSiswa(force) {
      return PklInti.layarSiswa.muatSiswa(AKS, !!force, {
        siswa: function() {
          return !!S.user && actRole() === "siswa";
        },
        perlu: function() {
          return PklInti.dataSelfie.perluMuat(AKS, pkToday(), Date.now(), aksJeda());
        },
        muatLokal: pkLoadLocal,
        daring: function() {
          return !!(Cloud.on && Cloud.db && navigator.onLine !== false && typeof Appwrite !== "undefined");
        },
        kirimAntre: pkFlush,
        /* apa yang dibaca ada di React-TS (features/absen-selfie/muat.ts) */
        baca: function(t0) {
          var me = S.user.id;
          return PklInti.muatAbsen.bacaSiswa({
            daftar: aksDaftar,
            saya: me,
            hariIni: pkToday,
            urai: pkParse,
            gabung: function(k, d) {
              aksGabung(k, d, t0);
            },
            tambah: aksTambah,
            gabungKoreksi: function(d) {
              aksGabungKoreksi(d, me, pkToday(), t0);
            },
            gabungJurnal: function(d) {
              aksGabungJurnal(d, me, pkToday(), t0);
            }
          });
        },
        simpanLokal: pkSaveLocal,
        hariIni: pkToday,
        ringkas: function() {
          var me = S.user.id;
          return [!!aksSetSiswa(), !!pkSedangPkl(me), pkList("absenkelas").filter(function(x) {
            return x.sid === me;
          }).length, pkList("absen").filter(function(x) {
            return x.sid === me && x.tanggal === pkToday();
          }).length, typeof pkPerluJurnal === "function" && !!pkPerluJurnal(me)];
        },
        gambar: function() {
          if (typeof render === "function") try {
            render();
          } catch (e) {
          }
        }
      });
    }
    async function aksMuatTugas() {
      if (!Cloud.on || !Cloud.db || typeof Appwrite === "undefined") return false;
      if (!AKS.local) {
        AKS.local = 1;
        pkLoadLocal();
      }
      var t0 = Date.now(), q = [Appwrite.Query.equal("jenis", ["tugas"])], K = "tbsm-pkl-tgs";
      return PklInti.muatAbsen.muatTugas({
        staf: isStaff(),
        akun: S.user.id,
        db: CFG.DB,
        lokal: PK.D.tugas,
        simpanan: function() {
          return localStorage.getItem(K);
        },
        tulisSimpanan: function(v) {
          localStorage.setItem(K, v);
        },
        inc: typeof incMuat === "function" ? function(c) {
          return incMuat(Cloud, "pkl_tugas", q, pkParse, c ? { c: c.c, lim: INC_PENUH.staf } : null, PK.D.tugas, "t");
        } : null,
        semua: function() {
          return Cloud.list("pkl_tugas", q);
        },
        gabung: function(d) {
          aksGabung("tugas", d, t0);
        },
        pasang: function(d) {
          PK.D.tugas = d;
        },
        simpanLokal: function() {
          pkSaveLocal();
        }
      });
    }
    function aksJeda() {
      return PklInti.muatAbsen.jeda(pkJam());
    }
    function aksHariIni() {
      var me = S.user.id, t = pkToday();
      return pkList("absenkelas").filter(function(x) {
        return x.sid === me && x.tanggal === t;
      });
    }
    function aksHias(judul) {
      return { judul: secHead("absensi", judul), kamera: svg(ICO.camera || "", 18), barcode: svg(ICO.barcode || "", 18), tanggal: aksTgl(pkToday()), tipe: AKS_TIPE };
    }
    function aksKartu(st) {
      AKS.rnSaya = st && st.rn ? String(st.rn) : "";
      return PklInti.kartuSiswa.kartuKelas(aksHias("Kehadiran saya"), st.rn ? String(st.rn) : "", aksHariIni(), pkFotoSrc);
    }
    function aksKartuPkl(g) {
      var me = S.user.id, t = pkToday(), tp = pkById("tempat", g.tempatId), A = pkList("absen").filter(function(x) {
        return x.sid === me && x.tanggal === t && !x.uji;
      }), h = aksHias("Kehadiran PKL");
      h.tipe = PK_TIPE;
      return PklInti.kartuSiswa.kartuPkl(h, tp ? tp.nama : "", A, typeof pkPerluJurnal === "function" && !!pkPerluJurnal(me));
    }
    if (typeof viewBeranda === "function") {
      var _vbAks = viewBeranda;
      viewBeranda = function() {
        var h = _vbAks.apply(this, arguments);
        try {
          if (S.user && actRole() === "siswa") {
            aksMuatSiswa();
            var st = aksSetSiswa(), gp = pkSedangPkl(S.user.id), kt = gp ? aksKartuPkl(gp) : st ? aksKartu(st) : "";
            if (kt) {
              AKS.tries = 0;
              setTimeout(aksIsiFoto, 0);
              h = PklInti.layarSiswa.sisipKartu(h, kt);
            }
          }
        } catch (e) {
        }
        return h;
      };
    }
    function aksOv() {
      return PklInti.layarSiswa.lembar(AKS);
    }
    function aksTutup() {
      PklInti.layarSiswa.tutup(AKS);
      if (typeof abIngat === "function" && S.tab === "absensi") abIngat(AB.tab);
      try {
        if (typeof render === "function") render();
      } catch (e) {
      }
    }
    function aksTeksGps() {
      return AKS.gps ? "Lokasi terbaca (±" + AKS.gps.acc + " m)" : AKS.gpsMsg || "";
    }
    function aksCatatGps() {
      if (AKS.mode === "siswa" && AKS.ov) aksRenderSiswa();
    }
    function aksGps() {
      PklInti.layarSiswa.gps(AKS, navigator.geolocation, PklInti.kirimAbsen.bacaLokasi, aksCatatGps);
    }
    function aksBukaSiswa() {
      PklInti.layarSiswa.bukaSiswa(AKS, {
        pkl: !!pkSedangPkl(S.user.id),
        aktif: !!aksSetSiswa(),
        tercatat: aksHariIni().map(function(x) {
          return x.tipe;
        }),
        awal: PklInti.selfieSiswa.awal,
        gps: aksGps,
        gambar: aksRenderSiswa,
        toast
      });
    }
    function aksRenderSiswa() {
      var o = aksOv(), f = AKS.f || {}, st = aksSetSiswa() || {}, t = pkToday(), sc = o.scrollTop;
      var judul = "Absen selfie · " + (st.rn || "");
      if (!window.AbsensiReact) {
        var tunggu = function(isi) {
          o.innerHTML = '<div class="aks-bar"><b>' + esc(judul) + '</b><button type="button" class="btn small" data-act="aks-tutup">Tutup</button></div><div class="aks-body">' + isi + "</div>";
        };
        var masih = function() {
          return AKS.ov === o && AKS.mode === "siswa";
        };
        tunggu('<div class="note" role="status">Memuat…</div>');
        muatMalas("js/absensi-react.js").then(function() {
          if (masih()) aksRenderSiswa();
        }, function() {
          if (masih()) tunggu('<button type="button" class="btn" data-act="aks-ulang">Gagal memuat. Coba lagi</button>');
        });
        return;
      }
      if (!o.querySelector("#aks-sw")) o.innerHTML = '<div id="aks-sw" style="display:contents"></div>';
      abReact("selfieSiswa", "aks-sw", PklInti.selfieSiswa.layar({ label: AKS_TIPE, rn: String(st.rn || ""), tanggal: aksTgl(t), jam: pkJam(), jamMasuk: st.jamMasuk, tercatat: aksHariIni(), f, kirim: !!AKS.kirim, gps: String(aksTeksGps()), pesan: String(AKS.msg || ""), ikon: svg(ICO.camera || "", 18) }));
      abAntre.splice(0).forEach(function(g) {
        g();
      });
      o.scrollTop = sc;
      if (AKS.msg) {
        var em = o.querySelector('.aks-err[role="alert"]');
        if (em && em.scrollIntoView) try {
          em.scrollIntoView({ block: "nearest" });
        } catch (e) {
        }
      }
    }
    function aksFotoDipilih(inp) {
      PklInti.layarSiswa.pilihFoto(AKS, inp, { kini: Date.now, hariIni: pkToday, kompres: pkCompress, gambar: aksRenderSiswa });
    }
    function aksKirim() {
      var me = S.user, st = aksSetSiswa(), t = pkToday();
      return PklInti.alurKirim.kirim(AKS, {
        me,
        setelan: st,
        hariIni: t,
        jam: pkJam,
        peran: actRole(),
        pkl: !!pkSedangPkl(me.id),
        tercatat: aksHariIni().map(function(x) {
          return x.tipe;
        }),
        geolokasi: navigator.geolocation,
        jarak: pkJarak,
        susun: function(isi) {
          return PklInti.selfieSiswa.catatan(isi);
        },
        telat: aksTelat,
        id: function(tipe) {
          return aksId(me.id, t, tipe);
        },
        simpan: function(o) {
          return pkPut("absenkelas", o);
        },
        pesanHasil: function(tipe, o, ok) {
          return PklInti.selfieSiswa.pesanHasil(AKS_TIPE[tipe], o, ok);
        },
        gambar: aksRenderSiswa,
        tutup: aksTutup,
        muatUlang: function() {
          aksMuatSiswa(true);
        },
        toast
      });
    }
    function aksStafBoleh() {
      return !!S.user && (actRole() === "admin" || actRole() === "guru" && (typeof abPunyaWali !== "function" || abPunyaWali()));
    }
    function aksOpsRombel() {
      try {
        return (typeof abPilihanJ === "function" ? abPilihanJ("h") : abPilihan()).filter(function(o) {
          return o.ids;
        });
      } catch (e) {
        return [];
      }
    }
    function aksSetRb(rb) {
      return pkList("selfiekelas").filter(function(x) {
        return x.rb === rb;
      })[0] || null;
    }
    function aksNamaSiswa(id) {
      var u = pkUser(id);
      return u ? u.nama : "(akun dihapus)";
    }
    function aksInfo(id) {
      var u = pkUser(id);
      return { nis: pkNisSiswa(u), nama: u ? u.nama : "(akun dihapus)", kelas: u && u.kelas || "" };
    }
    function aksSesekolah(u) {
      return typeof schAkunOk !== "function" || schAkunOk(u);
    }
    function aksIdsRekap(ids) {
      return ids.filter(function(id) {
        var u = pkUser(id);
        return !u || akunHitung(u) && aksSesekolah(u);
      });
    }
    function aksUrutNis(ids) {
      return ids.slice().sort(function(a, b) {
        return pkBandingNis(aksInfo(a), aksInfo(b));
      });
    }
    function aksDenganAbsensi(recs, ids) {
      var A = window.PklInti && PklInti.absen;
      if (!A || !A.denganAbsensi || typeof window.abManualHadir !== "function") return recs;
      return A.denganAbsensi(recs, window.abManualHadir().filter(function(x) {
        return ids.indexOf(x.sid) > -1;
      }));
    }
    function aksStatusHari(urut, hr, tgl) {
      return urut.map(function(id) {
        var I = aksInfo(id), H = PklInti.guruAbsen.statusHari(hr.filter(function(x) {
          return x.sid === id;
        }), !!(tgl && pkMasaPkl(id, tgl)));
        return { id: String(id), nis: String(I.nis || "-"), nama: String(I.nama), kelas: String(I.kelas), status: H.status, masuk: H.masuk, pulang: H.pulang };
      });
    }
    var AKA = { u: "", st: 0, L: [], pesan: "", mg: "", sk: "" };
    function aksYmd(d) {
      return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
    }
    function aksSenin(t, lalu) {
      return PklInti.guruAturan.senin(t || pkToday(), lalu);
    }
    function aksAkhirMg(m) {
      var d = /* @__PURE__ */ new Date(m + "T00:00:00");
      d.setDate(d.getDate() + 6);
      return aksYmd(d);
    }
    function akaAkun() {
      var u = (S.user && S.user.id) + "|" + (typeof actRole === "function" ? actRole() : "");
      if (AKA.u !== u) AKA = { u, st: 0, L: [], pesan: "", mg: AKA.mg || "", sk: "" };
    }
    function akaMuat(paksa) {
      akaAkun();
      if (!Cloud.on || !S.user) return Promise.resolve(false);
      var X = AKA;
      return PklInti.muatAbsen.muatArsip(X, {
        panggil: function(mulai) {
          return ldCall({ action: "baca-arsip-selfie", mulai });
        },
        urai: pkParse,
        masihSama: function() {
          return AKA === X;
        },
        gambar: akaRender
      }, paksa);
    }
    if (typeof pkList === "function") {
      var _akaPl = pkList;
      pkList = function(k) {
        var L = _akaPl.apply(this, arguments);
        if (k !== "absenkelas" || !S.user || typeof isStaff !== "function" || !isStaff() || !AKA.L.length) return L;
        return PklInti.muatAbsen.tambahArsip(L, AKA.L);
      };
    }
    var AKK_KEY = "tbsm_aka_status", AKK_MEM = {};
    function akkBaca() {
      var m = null;
      try {
        m = localStorage.getItem(AKK_KEY);
      } catch (e) {
      }
      return PklInti.arsipAbsen.bacaTanda(m, AKK_MEM);
    }
    function akkTulis(sk, m, v) {
      var k = sk + "|" + m;
      AKK_MEM[k] = v || "";
      var o = akkBaca();
      try {
        localStorage.setItem(AKK_KEY, JSON.stringify(o));
      } catch (e) {
      }
    }
    function akaSekolahCocok(x, sk) {
      return PklInti.arsipAbsen.sekolahCocok(x, sk);
    }
    function akaStatus(m, sk) {
      return PklInti.arsipAbsen.statusArsip({ minggu: m, sekolah: sk, hariIni: pkToday(), muat: AKA.st, tanda: akkBaca()[sk + "|" + m] || "", arsip: AKA.L, lokal: PK.D.absenkelas || [] });
    }
    function aksKartuArsip() {
      if (typeof actRole !== "function" || actRole() !== "admin" || !Cloud.on) return null;
      akaAkun();
      if (!AKA.mg) AKA.mg = aksSenin(null, true);
      return PklInti.guruArsip.kartu(AKA, !!(AKS.buka && AKS.buka.arsip));
    }
    function akaTunggu(ms) {
      return new Promise(function(r) {
        setTimeout(r, ms);
      });
    }
    function akaRender() {
      if (AKS.mode === "staf" && AKS.ov) aksRenderStaf();
    }
    function aksArsipAksi(a) {
      var m = AKA.mg || aksSenin(null, true), sk = typeof schKode === "function" ? schKode() : "", sn = typeof schNama === "function" ? schNama() : "";
      return PklInti.guruArsip.aksi(a, {
        kini: function() {
          return AKA;
        },
        minggu: m,
        sekolah: sk,
        namaSekolah: sn,
        status: function() {
          return akaStatus(m, sk);
        },
        muat: function() {
          return akaMuat(true);
        },
        gambar: akaRender,
        toast,
        arsipkan: function() {
          return ldCall({ action: "arsip-absen", jenis: "selfie", minggu: m, sekolah: sk });
        },
        hapus: function(mulai) {
          return ldCall({ action: "hapus-arsip", jenis: "selfie", minggu: m, mulai, sekolah: sk });
        },
        buang: function(ids) {
          PK.D.absenkelas = (PK.D.absenkelas || []).filter(function(x) {
            return !(ids.has(x.id) && !x.d);
          });
          if (typeof pkSaveLocal === "function") pkSaveLocal();
        },
        tunggu: akaTunggu,
        tandai: function(v) {
          akkTulis(sk, m, v);
        },
        yakin: function(k, t, lanjut) {
          return typeof uiOk !== "function" || uiOk(k, t, lanjut, { ok: "Hapus", cancel: "Batal", danger: true });
        }
      });
    }
    function aksBukaStaf() {
      if (!aksStafBoleh()) return;
      if (AKS.mode === "siswa") aksTutup();
      AB.tab = "selfie";
      if (typeof abIngat === "function") abIngat("selfie");
      AKS.mode = "";
      render();
      window.scrollTo(0, 0);
    }
    function aksPasang() {
      var el = document.getElementById("ab-selfie");
      if (!el || !aksStafBoleh()) return;
      AKS.ov = el;
      if (AKS.mode === "staf") aksRenderStaf();
      else aksMulaiStaf();
    }
    function aksMulaiStaf() {
      AKS.mode = "staf";
      AKS.msg = "";
      AKS.segarT = 0;
      AKS.segarMsg = "";
      if (!AKS.bulan) AKS.bulan = pkToday().slice(0, 7);
      if (!AKS.tgl) AKS.tgl = pkToday();
      AKS.form = null;
      AKS.dirty = 0;
      AKS.formSig = "";
      try {
        if (typeof akLoad === "function" && typeof AKD !== "undefined" && !AKD.loaded) akLoad().then(function() {
          if (AKS.mode === "staf") aksRenderStaf();
        });
      } catch (e) {
      }
      aksRenderStaf();
      pkLoad().then(function() {
        var t = AKS.tgl || pkToday(), h = AKS.hariN;
        if (h && h.t === t && h.u === S.user.id && Date.now() - h.at < 3e5 && !(PK.err || []).length) return;
        return aksMuatHari(t);
      }).then(function() {
        aksCatatSegar();
        if (AKS.mode === "staf") aksRenderStaf();
      });
      akaMuat();
      if (!(AKS.tautanU === S.user.id && Date.now() - (AKS.tautanT || 0) < 3e5)) aksMuatTautan();
    }
    function aksMuatTautan() {
      if (!Cloud.on || !Cloud.db || typeof Appwrite === "undefined") {
        AKS.tautan = [];
        return Promise.resolve();
      }
      return PklInti.dataSelfie.muatTautan(AKS, {
        baca: function() {
          return Cloud.list("pkl_nilai", [Appwrite.Query.equal("jenis", ["tautan"])]);
        },
        akun: function() {
          return S.user.id;
        },
        gambar: aksRenderStaf
      });
    }
    function aksRbAktif() {
      return AKS.rb = PklInti.guruAturan.rombelAktif(aksOpsRombel(), AKS.rb, AKS_DEF);
    }
    function aksFormBawaan(rb) {
      return PklInti.guruAturan.formBawaan(aksSetRb(rb) || {});
    }
    function aksFormSinkron(rb, s) {
      return PklInti.guruAturan.formSinkron(AKS, rb, s);
    }
    function aksFormUbah() {
      AKS.dirty = 1;
    }
    function aksIdsRombel(rb) {
      try {
        return abSiswa(rb).map(function(u) {
          return u.id;
        });
      } catch (e) {
        return [];
      }
    }
    function aksTandaWaktu(a) {
      var t = PklInti.guruAbsen.periksaWaktu(a);
      return t ? '<div class="note aks-err">' + esc(t) + "</div>" : "";
    }
    function aksMuatHari(t) {
      if (!t || !Cloud.on || !Cloud.db || navigator.onLine === false) return Promise.resolve();
      if (!AKS.local) {
        AKS.local = 1;
        pkLoadLocal();
      }
      return PklInti.dataSelfie.muatHari(t, AKS, {
        akun: S.user.id,
        lokal: function() {
          return PK.D.absenkelas;
        },
        baca: async function() {
          var Q = Appwrite.Query;
          if (Cloud.lcBersih) Cloud.lcBersih();
          return (await Cloud.list("pkl_catat", [Q.equal("jenis", ["absenkelas"]), Q.equal("tanggal", [t])])).map(pkParse);
        },
        pasang: function(L) {
          PK.D.absenkelas = L;
          pkSaveLocal();
        }
      });
    }
    function aksCatatSegar() {
      PklInti.dataSelfie.catatSegar(AKS, PK.err || []);
    }
    function aksInfoSegar() {
      return PklInti.muatAbsen.infoSegar({ sibuk: AKS.segarBusy, galatHari: AKS.hariErr, pesan: AKS.segarMsg, t: AKS.segarT, hari: AKS.hariN, jam: pkJam });
    }
    function aksSegar() {
      return PklInti.muatAbsen.segarkan(AKS, {
        sedangMuat: !!PK.loading,
        hariIni: pkToday(),
        muatSemua: function() {
          return pkLoad();
        },
        catatGalat: function(p) {
          PK.err = (PK.err || []).concat([p]);
        },
        muatHari: aksMuatHari,
        catatSegar: aksCatatSegar,
        gambar: function() {
          if (AKS.mode === "staf" && AKS.ov) aksRenderStaf();
        },
        toast
      });
    }
    function aksLipat(key, judul, ringkas, isi, paksa) {
      var b = !!(paksa || AKS.buka && AKS.buka[key]);
      return '<div class="card"><button type="button" class="aks-lh" data-act="aks-lipat" data-v="' + key + '" aria-expanded="' + (b ? "true" : "false") + '"><b>' + judul + '</b><span class="note">' + esc(ringkas || "") + '</span><span class="aks-ch" aria-hidden="true">' + (b ? "▴" : "▾") + "</span></button>" + (b ? '<div class="aks-lb">' + isi + "</div>" : "") + "</div>";
    }
    function aksKelompokGanda(recs, sk) {
      return PklInti.guruAbsen.kelompokGanda(recs || [], function(x) {
        return akaSekolahCocok(x, sk);
      }, AKG.keep, aksNamaSiswa);
    }
    function aksGandaAdmin() {
      return !!S.user && typeof actRole === "function" && actRole() === "admin" && !(typeof isLihat === "function" && isLihat());
    }
    function aksKartuGanda(recs) {
      if (!aksGandaAdmin() || !Cloud.on) return null;
      var sk = typeof schKode === "function" ? schKode() : "";
      return PklInti.guruAturan.kartuGanda(aksKelompokGanda(recs, sk), {
        alat: AKG,
        buka: AKS.buka,
        nama: aksNamaSiswa,
        tipe: function(t) {
          return AKS_TIPE[t];
        },
        tanggal: aksTgl,
        foto: function(x) {
          return typeof pkFotoSrc === "function" ? pkFotoSrc(x) : "";
        }
      });
    }
    function aksGandaRender() {
      if (AKS.mode === "staf" && AKS.ov) aksRenderStaf();
    }
    function aksGandaPilih(id) {
      var sk = typeof schKode === "function" ? schKode() : "";
      PklInti.guruGanda.pilih(id, AKG, { admin: aksGandaAdmin(), kelompok: function() {
        return aksKelompokGanda(pkList("absenkelas"), sk);
      }, gambar: aksGandaRender });
    }
    function aksHapusServer(id, tanggal) {
      var x = pkList("absenkelas").filter(function(y) {
        return y.id === id;
      })[0];
      return PklInti.arsipAbsen.hapusCatatan({ id, tanggal: tanggal || x && x.tanggal || "", sekolah: typeof schKode === "function" ? schKode() : "" }, ldCall);
    }
    function aksCatatanSelfie(id) {
      return pkList("absenkelas").filter(function(x) {
        return x.id === id;
      })[0];
    }
    function aksHapusSatu(id) {
      var sk = typeof schKode === "function" ? schKode() : "", x = aksCatatanSelfie(id);
      return PklInti.guruGanda.satu(x && { id: x.id, r: x.r, tanggal: x.tanggal, label: (AKS_TIPE[x.tipe] || x.tipe) + " " + (x.jam || "") + " " + aksNamaSiswa(x.sid) }, AKG, {
        admin: aksGandaAdmin(),
        online: !!Cloud.on,
        yakin: function(k, t) {
          return typeof uiOk !== "function" || uiOk(k, t, function() {
            return aksHapusSatu(id);
          }, { ok: "Hapus", cancel: "Batal", danger: true });
        },
        buang: function(i) {
          return aksHapusServer(i, x && x.tanggal);
        },
        lepas: function(i) {
          PK.D.absenkelas = (PK.D.absenkelas || []).filter(function(y) {
            return y.id !== i;
          });
          AKA.L = AKA.L.filter(function(y) {
            return y.id !== i;
          });
          return false;
        },
        simpanLokal: function() {
          if (typeof pkSaveLocal === "function") pkSaveLocal();
        },
        senin: function(t) {
          return aksSenin(t);
        },
        tandaiUbah: function(m) {
          akkTulis(sk, m, "ubah");
        },
        muatHari: aksMuatHari,
        toast,
        gambar: aksGandaRender
      });
    }
    function aksGandaHapus() {
      var sk = typeof schKode === "function" ? schKode() : "", ids = aksGandaAdmin() ? (aksSetRb(aksRbAktif()) || {}).ids || [] : [];
      return PklInti.guruGanda.hapus(AKG, {
        admin: aksGandaAdmin(),
        online: !!Cloud.on,
        kelompok: function() {
          return aksKelompokGanda(pkList("absenkelas").filter(function(x) {
            return ids.indexOf(x.sid) > -1;
          }), sk);
        },
        yakin: function(k, t) {
          return typeof uiOk !== "function" || uiOk(k, t, function() {
            return aksGandaHapus();
          }, { ok: "Hapus", cancel: "Batal", danger: true });
        },
        buang: function(id) {
          return aksHapusServer(id);
        },
        lepas: function(id) {
          PK.D.absenkelas = (PK.D.absenkelas || []).filter(function(x) {
            return x.id !== id;
          });
          AKA.L = AKA.L.filter(function(x) {
            return x.id !== id;
          });
          return false;
        },
        simpanLokal: function() {
          if (typeof pkSaveLocal === "function") pkSaveLocal();
        },
        senin: function(t) {
          return aksSenin(t);
        },
        tandaiUbah: function(m) {
          akkTulis(sk, m, "ubah");
        },
        muatHari: aksMuatHari,
        pesan: function(o, g, s, m) {
          return PklInti.arsipAbsen.pesanGanda(o, g, s, m);
        },
        toast,
        gambar: aksGandaRender
      });
    }
    function aksRenderStaf() {
      var o = AKS.ov;
      if (!o || !document.body.contains(o)) return;
      if (typeof abKelola === "function") setTimeout(abKelola, 0);
      var sc = window.scrollY || 0, rb = aksRbAktif(), ops = aksOpsRombel(), daftar = aksSetRb(rb), admin = typeof actRole === "function" && actRole() === "admin";
      PklInti.guruLayar.susun({
        st: AKS,
        info: String(aksInfoSegar()),
        rb,
        ops,
        daftar,
        form: ops.length ? aksFormSinkron(rb, daftar) : {},
        admin,
        online: !!Cloud.on,
        ubah: aksUbah,
        bisaHapus: function(id) {
          return aksGandaAdmin() && !!aksCatatanSelfie(id);
        },
        tampilContoh: admin && akunContohTampilOn(),
        idsRekap: aksIdsRekap,
        contoh: function(id) {
          var u = pkUser(id);
          return !!u && !akunHitung(u) && aksSesekolah(u);
        },
        catatan: function() {
          return pkList("absenkelas");
        },
        denganAbsensi: aksDenganAbsensi,
        rekap: function(ids, recs) {
          return aksRekap(ids, recs, AKS.bulan, pkMasaPkl);
        },
        matriks: function(ids, recs) {
          return PklInti.matriksSelfie(ids, recs, AKS.bulan, pkMasaPkl);
        },
        urut: aksUrutNis,
        siswa: aksInfo,
        nama: aksNamaSiswa,
        pkl: function(id) {
          return !!pkMasaPkl(id, AKS.tgl);
        },
        statusHari: function(ids, recs) {
          return aksStatusHari(ids, recs, AKS.tgl);
        },
        tandaWaktu: aksTandaWaktu,
        tipe: function(t) {
          return AKS_TIPE[t] || t;
        },
        foto: function(a) {
          return pkFotoSrc(a);
        },
        ymd: function(ms) {
          return ymd(ms);
        },
        ganda: aksKartuGanda,
        arsip: aksKartuArsip,
        bingkai: function(bk) {
          o.innerHTML = '<div id="aks-bk" style="display:contents"></div>';
          abReact("selfieBingkai", "aks-bk", bk);
        },
        gambar: function(nama, id, data) {
          abReact(nama, id, data);
        }
      });
      abAntre.splice(0).forEach(function(f) {
        f();
      });
      window.scrollTo && window.scrollTo(0, sc);
      if (!ops.length || !daftar) return;
      AKS.tries = 0;
      aksIsiFoto();
      if (!window.AbsensiReact) muatMalas("js/absensi-react.js").then(aksIsiFoto, function() {
      });
    }
    function aksIsiFoto() {
      var akar = AKS.ov || document;
      var pending = PklInti.dataSelfie.isiFoto(akar.querySelectorAll ? akar.querySelectorAll("[data-aksimg]") : [], function(id) {
        return pkById("absenkelas", id);
      }, pkFotoSrc);
      if (pending && AKS.tries++ < 20) {
        if (AKS.tm) clearTimeout(AKS.tm);
        AKS.tm = setTimeout(aksIsiFoto, 700);
      }
    }
    function aksTempel(v) {
      return PklInti.petaAbsen.bacaTitik(v, typeof pkLokTempel === "function" ? pkLokTempel : null);
    }
    function aksFormKini() {
      return AKS.form || aksFormSinkron(aksRbAktif(), aksSetRb(aksRbAktif()));
    }
    function aksPeta() {
      if (!window.AbsensiReact) {
        muatMalas("js/absensi-react.js").then(aksPeta, function() {
          toast("Gagal memuat peta. Coba lagi.");
        });
        return;
      }
      if (document.querySelector(".aks-peta")) return;
      PklInti.petaAbsen.pilihTitik({
        form: aksFormKini(),
        gambar: function(ov, D) {
          window.AbsensiReact.peta(ov, D);
        },
        muat: aksLeaflet,
        tempel: aksTempel,
        pakai: function(lat, lng, rad) {
          var f = aksFormKini();
          f.lat = lat;
          f.lng = lng;
          f.radius = rad;
          aksFormUbah();
          AKS.lokMsg = "Titik sekolah dipilih dari peta (radius " + rad + " m). Tekan tombol simpan di bawah untuk menerapkan.";
          if (AKS.mode === "staf" && AKS.ov) aksRenderStaf();
        }
      });
    }
    function aksLeaflet(cb) {
      if (typeof pkLeaflet === "function") return pkLeaflet(cb);
      cb(false);
    }
    function aksSimpan(aktif) {
      var rb = aksRbAktif(), op = aksOpsRombel().filter(function(x) {
        return x.key === rb;
      })[0];
      return PklInti.guruSimpan.simpan(aktif !== false, AKS, {
        rb,
        namaRombel: op && op.nama,
        lama: aksSetRb(rb),
        form: op ? aksFormSinkron(rb, aksSetRb(rb)) : {},
        idBaru: function() {
          return "sk" + abHash(rb);
        },
        anggota: function() {
          return aksIdsRombel(rb);
        },
        kirim: function(o) {
          return pkPut("selfiekelas", o);
        },
        toast,
        gambar: aksRenderStaf
      });
    }
    function aksBuatLink(sid) {
      var rb = aksRbAktif(), kini = Date.now();
      return PklInti.guruSimpan.buatLink(sid, AKS, {
        online: !!(Cloud.on && Cloud.db),
        rb,
        setelan: aksSetRb(rb),
        token: aksToken,
        kini,
        oleh: String(S.user.id),
        tanggal: ymd(kini),
        anggota: aksIdsRekap,
        nama: aksNamaSiswa,
        kirim: function(id, d) {
          return pkBuat("pkl_nilai", id, d);
        },
        muatUlang: function() {
          if (Cloud.lcBersih) Cloud.lcBersih();
          return aksMuatTautan();
        },
        toast,
        gambar: aksRenderStaf
      });
    }
    function aksSekolah() {
      try {
        return typeof schNama === "function" ? schNama() : "SMK Medina";
      } catch (e) {
        return "SMK Medina";
      }
    }
    function aksPesanGrup(t) {
      return PklInti.guruAksi.pesanGrup(AKS.tautan, t, aksSekolah(), aksUrl(t));
    }
    function aksPesan(t) {
      return PklInti.guruAksi.pesanSiswa(AKS.tautan, t, aksSekolah(), aksUrl(t), aksNamaSiswa);
    }
    async function aksSalin(t) {
      var u = aksUrl(t);
      try {
        await navigator.clipboard.writeText(u);
        toast("Link disalin.");
      } catch (e) {
        window.prompt("Salin link ini:", u);
      }
    }
    function aksZoom(id) {
      var a = pkById("absenkelas", id), src = a && pkFotoSrc(a);
      if (!src) return;
      var ov = document.createElement("div");
      ov.className = "pk-zoom";
      ov.style.zIndex = "3200";
      ov.setAttribute("role", "dialog");
      ov.setAttribute("aria-label", "Selfie absen");
      ov.addEventListener("click", function() {
        ov.remove();
      });
      document.body.appendChild(ov);
      var gambar = function() {
        if (ov.isConnected) window.AbsensiReact.zoom(ov, { src, nama: String(a.nama || "") });
      };
      if (window.AbsensiReact) gambar();
      else muatMalas("js/absensi-react.js").then(gambar, function() {
        ov.remove();
      });
    }
    function alatGuru(b) {
      return {
        segar: aksSegar,
        lipat: function(k) {
          AKS.buka[k] = !AKS.buka[k];
          aksRenderStaf();
        },
        pesan: aksPesan,
        pesanGrup: aksPesanGrup,
        toast,
        yakin: function(k, t, ok, bahaya) {
          return typeof uiOk === "function" ? uiOk(k, t, b, { ok, cancel: "Batal", danger: bahaya }) : confirm(t);
        },
        buka: function(u) {
          window.open(u, "_blank", "noopener");
        },
        bagikan: function(t) {
          if (!navigator.share) return false;
          navigator.share({ text: t }).catch(function() {
          });
          return true;
        },
        cabut: function(v) {
          Cloud.remove("pkl_nilai", v).then(function(r) {
            if (r) {
              AKS.tautan = AKS.tautan.filter(function(x) {
                return x.id !== v;
              });
              toast("Link dicabut.");
              aksRenderStaf();
            }
          });
        },
        lokasi: function(ya, tidak) {
          if (!navigator.geolocation) return false;
          navigator.geolocation.getCurrentPosition(function(p) {
            ya(p.coords.latitude, p.coords.longitude, p.coords.accuracy);
          }, tidak, { enableHighAccuracy: true, timeout: 12e3, maximumAge: 0 });
          return true;
        },
        isiTitik: function(lat, lng, psn) {
          var F = aksFormKini();
          F.lat = lat;
          F.lng = lng;
          aksFormUbah();
          AKS.lokMsg = psn;
          aksRenderStaf();
        }
      };
    }
    var ALAT_SISWA = {
      zoom: aksZoom,
      buka: aksBukaSiswa,
      tutup: aksTutup,
      gambar: aksRenderSiswa,
      gps: aksGps,
      kirim: aksKirim,
      kePkl: function() {
        S.tab = "pkl";
        PK.mode = "list";
        PK.f = null;
        render();
        window.scrollTo(0, 0);
        pkAbsenBuka();
      },
      jurnal: function() {
        S.tab = "pkl";
        PK.mode = "list";
        PK.f = null;
        render();
        window.scrollTo(0, 0);
        var kj = pkBolehJurnal(S.user.id);
        if (kj) toast(kj);
        else pkFormBuka("jurnal");
      },
      /* kamera langsung di dalam aplikasi: tidak menyimpan ke galeri */
      kamera: function(hadap) {
        if (typeof ldOpenCam !== "function") return false;
        ldOpenCam(function(file) {
          aksFotoDipilih({ files: [file], value: "" });
        }, hadap);
        return true;
      },
      pilihBerkas: function() {
        var inp = AKS.ov && AKS.ov.querySelector("[data-aksfoto]");
        if (inp) inp.click();
      }
    };
    function aksUbah(k, v) {
      if (AKS.mode !== "staf" || !aksStafBoleh()) return;
      PklInti.guruAksi.isian(k, v, AKS, {
        gambar: aksRenderStaf,
        form: aksFormKini,
        muatHari: function(tgl) {
          aksMuatHari(tgl).then(function() {
            if (AKS.mode === "staf") aksRenderStaf();
          });
        }
      });
    }
    PklInti.selfiePeristiwa.pasang(document, {
      st: AKS,
      masuk: function() {
        return !!S.user;
      },
      staf: aksStafBoleh,
      siswa: function(a, v) {
        return PklInti.selfieSiswa.aksi(a, v, AKS, ALAT_SISWA);
      },
      guru: function(a, v, b) {
        return PklInti.guruAksi.aksi(a, v, alatGuru(b));
      },
      tindakan: {
        "aks-staf": function() {
          aksBukaStaf();
        },
        "aks-simpan": function() {
          aksSimpan(true);
        },
        "aks-nonaktif": function() {
          var s = aksSetRb(aksRbAktif());
          aksSimpan(s && s.aktif === false);
        },
        "aks-peta": function() {
          aksPeta();
        },
        "aks-arsip": function() {
          aksArsipAksi("aks-arsip");
        },
        "aks-arhapus": function() {
          aksArsipAksi("aks-arhapus");
        },
        "aks-arsegar": function() {
          aksArsipAksi("aks-arsegar");
        },
        "aks-gkeep": aksGandaPilih,
        "aks-ghapus": function() {
          aksGandaHapus();
        },
        "aks-delsatu": aksHapusSatu,
        "aks-link": function(v) {
          aksBuatLink(v || "");
        },
        "aks-salin": aksSalin
      },
      muatUlang: function() {
        akaRender();
      },
      foto: aksFotoDipilih,
      ubah: aksUbah,
      mingguArsip: function(t) {
        AKA.mg = aksSenin(t);
        AKA.hasil = "";
        aksRenderStaf();
      },
      tempel: aksTempel,
      isiTitik: function(lat, lng, p) {
        alatGuru().isiTitik(lat, lng, p);
      },
      tertutupi: function() {
        return !!document.querySelector(".pk-zoom,.aks-peta");
      },
      tutup: aksTutup
    });
  }
  pasangAbsenSelfie();
})();
