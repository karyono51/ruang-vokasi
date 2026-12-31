/* Hasil build. Sumber: react/src/skrip/absensi.ts */
var AB = { rb: "", tgl: "", j: "h", ket: "", f: "all", tab: "sesi", sheet: null, log: [], rk: { bulan: "", rb: "", j: "h" }, _last: {}, _t: null, _ak: 0 };
var AB_J = { h: "Kehadiran", p: "Praktik" };
ICO.barcode = '<path d="M4 5v14M7 5v14M11 5v14M14 5v14M17 5v14M20 5v14"/>';
ICO.absensi = '<path d="M4 7V5a1 1 0 0 1 1-1h2M17 4h2a1 1 0 0 1 1 1v2M20 17v2a1 1 0 0 1-1 1h-2M7 20H5a1 1 0 0 1-1-1v-2M8 9v6M11 9v6M14 9v6M16 9v6"/>';
function abCek(id) {
  return PklInti.dataAbsensi.cek(id);
}
function abIsi(u) {
  return PklInti.dataAbsensi.isiKode(u.id);
}
function abUrai(t) {
  return PklInti.dataAbsensi.uraiKode(t);
}
function abTahunOk(k) {
  try {
    var ta = typeof akTahunAktif === "function" ? akTahunAktif() : null;
    if (!ta) return true;
    return PklInti.rombelAbsensi.tahunOk(typeof akTahunNama === "function" ? akTahunNama(k.tahunId) : "", ta);
  } catch (e) {
    return true;
  }
}
function abSiswaAll() {
  return S.users.filter(function(u) {
    return hasRole(u, "siswa") && u.aktif !== false && schAkunOk(u) && akunTampil(u);
  });
}
function abUrut(a, b) {
  return typeof akUrutNis === "function" ? akUrutNis(a, b) : String(a.nama).localeCompare(String(b.nama), "id");
}
function abPilihan() {
  var kl = [];
  try {
    if (typeof akKelasAll === "function" && typeof AKD !== "undefined") kl = akKelasAll().filter(function(k) {
      return k.aktif !== false && abTahunOk(k);
    });
  } catch (e) {
    kl = [];
  }
  return PklInti.rombelAbsensi.susunPilihan(kl, abSiswaAll, KLS);
}
function abPeran() {
  return typeof actRole === "function" ? actRole() : "";
}
function abGuru() {
  return PklInti.absen.ikutWali(abPeran());
}
function abHubin() {
  return abPeran() === "hubin";
}
function abLihatPkl() {
  var r = abPeran();
  return r === "admin" || r === "hubin";
}
function abTanda(sid, tgl) {
  return !abHubin() && abPkl(sid, tgl);
}
function abPklKonteks(sid) {
  if (AB.tab !== "rekap") return abPkl(sid, AB.tgl);
  for (var d = 1; d <= 31; d++) if (abPkl(sid, AB.rk.bulan + "-" + String(d).padStart(2, "0"))) return true;
  return false;
}
function abCatatanSelfie() {
  if (typeof pkList !== "function") return [];
  var L = pkList("absenkelas");
  if (abLihatPkl()) L = L.concat(pkList("absen").filter(function(x) {
    return abPkl(x.sid, String(x.tanggal));
  }));
  return L;
}
function abPilihanJ(j) {
  return PklInti.absen.rombelBoleh(abPilihan(), abPeran(), S.user && S.user.id || "", j, abPklKonteks);
}
function abPunyaWali() {
  return !abGuru() || abPilihanJ("h").length > 0;
}
function abBolehRb(rb, j) {
  if (abHubin()) return j === "h";
  return !abGuru() || j === "p" || abPilihanJ("h").some(function(o) {
    return o.key === rb;
  });
}
function abSiswaKelas() {
  var L = abSiswaAll();
  if (!abGuru()) return L;
  var m = {};
  abPilihanJ("h").forEach(function(o) {
    (o.ids || []).forEach(function(id) {
      m[id] = 1;
    });
  });
  return L.filter(function(u) {
    return m[u.id];
  });
}
function abPkl(sid, tgl) {
  try {
    return typeof pkMasaPkl === "function" && !!pkMasaPkl(sid, tgl);
  } catch (e) {
    return false;
  }
}
var AB_PKL = { t: 0, busy: 0 };
function abMuatPkl() {
  var penuh = abLihatPkl() && typeof pkLoad === "function", jeda = PklInti.muatAbsensi.jedaPkl(penuh), k = abPeran() + "|" + (S.user && S.user.id || "");
  if (AB_PKL.k !== k) {
    AB_PKL.k = k;
    AB_PKL.t = 0;
  }
  if (AB_PKL.busy || !(penuh || window.AKSX && AKSX.muatTugas) || navigator.onLine === false || Date.now() - AB_PKL.t < jeda) return;
  AB_PKL.busy = 1;
  Promise.resolve(penuh ? Promise.resolve(pkLoad()).then(function() {
    return true;
  }) : AKSX.muatTugas()).then(function(ada) {
    AB_PKL.busy = 0;
    AB_PKL.t = PklInti.muatAbsensi.catatPkl(ada, penuh, Date.now());
    if (ada && S.tab === "absensi") render();
  }, function() {
    AB_PKL.busy = 0;
    AB_PKL.t = PklInti.muatAbsensi.catatPkl(false, penuh, Date.now());
  });
}
function abTanpaWali() {
  var muat = typeof AKD !== "undefined" && !AKD.loaded;
  return muat ? "Memuat data rombel… Bila tetap begini, periksa internet lalu segarkan." : "Absen kelas khusus wali kelas, dan akun Anda belum ditetapkan sebagai wali kelas. Admin menetapkannya di Akademik, Kelas. Absensi Praktik tetap bisa dipakai.";
}
function abOp(rb) {
  return PklInti.rombelAbsensi.cariPilihan(abPilihan(), rb);
}
function abSiswa(rb) {
  var L = PklInti.rombelAbsensi.anggota(abOp(rb), abSiswaAll());
  if (abHubin()) L = L.filter(function(u) {
    return abPklKonteks(u.id);
  });
  return L.sort(abUrut);
}
function abRbSiswa(u) {
  return PklInti.rombelAbsensi.rombelSiswa(abPilihan(), u);
}
function abNamaRombel(u) {
  return PklInti.rombelAbsensi.namaRombel(abPilihan(), u);
}
function abRombelCari(u) {
  var n;
  try {
    if (window.AKSX && AKSX.state.rnSaya && S.user && u.id === S.user.id) return AKSX.state.rnSaya;
  } catch (e) {
  }
  try {
    n = PklInti.rombelAbsensi.rombelAkademik(abPilihan(), u.id);
    if (n) return n;
  } catch (e) {
  }
  try {
    if (window.AKSX && AKSX.sets) return PklInti.rombelAbsensi.rombelSelfie(AKSX.sets(), u.id);
  } catch (e) {
  }
  return "";
}
function abRombelNama(u) {
  var n = abRombelCari(u), k = "tbsm_rn_" + u.id;
  try {
    if (n) {
      localStorage.setItem(k, n);
      return n;
    }
    n = localStorage.getItem(k) || "";
  } catch (e) {
  }
  return n || u.kelas || "-";
}
function abRombelTunggu() {
  if (typeof AKD === "undefined" || typeof akKelasAll !== "function" || akKelasAll().length) return "";
  if (!AKD.loaded) return "Memuat daftar rombel…";
  return AKD.err && AKD.err.length ? "Daftar rombel belum berhasil dimuat. Periksa sambungan, lalu buka lagi Absensi." : "";
}
function abInit() {
  if (abHubin()) {
    AB.j = "h";
    AB.rk.j = "h";
  }
  if (typeof akLoad === "function" && typeof AKD !== "undefined" && (!AKD.loaded && !AB._ak || abRombelTunggu() && AKD.loaded && Date.now() - AB._ak > 3e4)) {
    AB._ak = Date.now();
    try {
      akLoad().then(function() {
        if (S.tab === "absensi" || S.tab === "akun") render();
      });
    } catch (e) {
    }
  }
  var op = abPilihanJ(AB.j), rop = abPilihanJ(AB.rk.j);
  if (!AB.rb || !op.some(function(o) {
    return o.key === AB.rb;
  })) AB.rb = op.length ? op[0].key : "";
  if (!AB.rk.rb || !rop.some(function(o) {
    return o.key === AB.rk.rb;
  })) AB.rk.rb = rop.some(function(o) {
    return o.key === AB.rb;
  }) ? AB.rb : rop.length ? rop[0].key : "";
  if (!AB.tgl) AB.tgl = ymd(Date.now());
  if (!AB.rk.bulan) AB.rk.bulan = ymd(Date.now()).slice(0, 7);
}
function abHash(t) {
  return PklInti.dataAbsensi.hash(t);
}
function abDocId(rb, t, j) {
  return PklInti.dataAbsensi.idSesi(rb, t, j, S.user && S.user.id || "");
}
function abRec(rb, t, j) {
  var id = abDocId(rb, t, j);
  return (S.observasi || []).filter(function(r) {
    return r.tipe === "absen" && r.id === id;
  })[0] || null;
}
function abPay(r) {
  return PklInti.dataAbsensi.isi(r);
}
function abSelfiePakai(rows, L, t) {
  return PklInti.dataAbsensi.pakaiSelfie(rows, L, abCatatanSelfie(), t);
}
window.abManualHadir = function() {
  return PklInti.dataAbsensi.manualHadir(S.observasi || []);
};
function abGabungGuru(own, t, id) {
  return PklInti.dataAbsensi.gabungGuru(own, S.observasi || [], t, id || "");
}
function abBaris(rb, t, j) {
  var r = abRec(rb, t, j), rows = r ? abPay(r).rows : {};
  if (j !== "h") return rows;
  var L = abSiswa(rb), semua = abGabungGuru(rows, t, r && r.id), out = {};
  Object.keys(semua).forEach(function(sid) {
    if (rows[sid] || L.some(function(u) {
      return u.id === sid;
    })) out[sid] = semua[sid];
  });
  return abSelfiePakai(out, L, t);
}
var AB_SF = { w: {}, busy: 0, rk: 0 };
function abMuatSelfie(paksa) {
  var k = AB.tgl, w = (S.user && S.user.id || "") + "|" + k;
  if (AB_SF.busy || !(window.AKSX && window.AKSX.muatHari) || typeof Cloud === "undefined" || !Cloud.on || !Cloud.db || navigator.onLine === false) return;
  if (!PklInti.muatAbsensi.perluSelfie(paksa, AB_SF.w[w] || 0, Date.now())) return;
  var H = window.AKSX.state && window.AKSX.state.hariN;
  if (H && H.t === k && H.u === (S.user && S.user.id || "") && !PklInti.muatAbsensi.perluSelfie(paksa, H.at, Date.now())) {
    AB_SF.w[w] = H.at;
    return;
  }
  AB_SF.busy = 1;
  Promise.resolve(window.AKSX.muatHari(k)).then(function() {
    return !(window.AKSX.state && window.AKSX.state.hariErr);
  }, function() {
    return false;
  }).then(function(ok) {
    AB_SF.busy = 0;
    AB_SF.w[w] = PklInti.muatAbsensi.catatSelfie(ok, Date.now());
    if (S.tab === "absensi" && AB.tab !== "rekap" && AB.j === "h") render();
  });
}
function abMuatArsip() {
  if (!(window.AKSX && AKSX.muatArsip && AKSX.arsip) || AKSX.arsip().st || navigator.onLine === false || typeof Cloud === "undefined" || !Cloud.on) return;
  if (AKSX.seninMg(AB.tgl) >= AKSX.seninMg(ymd(Date.now()))) return;
  AKSX.muatArsip().then(function(ok) {
    if (ok && S.tab === "absensi" && AB.tab !== "rekap" && AB.j === "h") render();
  });
}
function abKunci(r) {
  return PklInti.rekapAbsensi.kunciSesi(r);
}
function abMapel(op, j, ket) {
  return ((j === "p" ? "Praktik" + (ket ? ": " + ket : "") : "Kehadiran") + " · " + op.nama).slice(0, 120);
}
function abJam(t) {
  return PklInti.layarAbsensi.jam(t);
}
function abTglIndo(t) {
  return PklInti.layarAbsensi.tglIndo(t);
}
function abNamaSt(k) {
  return PklInti.layarAbsensi.STATUS[k][0];
}
function abSimpan() {
  try {
    save();
  } catch (e) {
  }
  clearTimeout(AB._t);
  AB._t = setTimeout(function() {
    try {
      persist();
    } catch (e) {
    }
  }, 1200);
}
function abSet(rb, t, j, sid, st, ex) {
  ex = ex || {};
  if (abRombelTunggu()) {
    toast(abRombelTunggu());
    return false;
  }
  if (!abBolehRb(rb, j)) {
    toast(abHubin() ? "Hubin hanya mengisi Kehadiran siswa PKL" : "Absen kelas khusus wali kelas");
    return false;
  }
  if (abHubin() && !abPkl(sid, t)) {
    toast("Siswa ini tidak sedang PKL pada tanggal itu");
    return false;
  }
  var op = abOp(rb), rec = abRec(rb, t, j), p = rec ? abPay(rec) : { v: 2, j, rb, rn: op.nama, ket: "", rows: {} };
  p.rb = rb;
  p.rn = op.nama;
  if (j === "p" && AB.ket && !p.ket) p.ket = AB.ket.slice(0, 120);
  var u = PklInti.dataAbsensi.ubahSesi(p, sid, st, ex, Date.now()), h = u.hadir, payload = u.payload;
  if (payload.length > 19e3) {
    toast("Sesi terlalu besar untuk disimpan");
    return false;
  }
  var mapel = abMapel(op, j, p.ket);
  if (rec) {
    rec.payload = payload;
    rec.skor = h;
    rec.mapel = mapel;
    rec.ts = Date.now();
    if (rec.r) rec.d = 1;
  } else if (u.berisi) {
    S.observasi = S.observasi || [];
    S.observasi.push({ id: abDocId(rb, t, j), ts: Date.now(), tipe: "absen", guruId: S.user.id, guru: String(S.user.nama).slice(0, 120), mapel, kelas: String(op.tingkat || "-").slice(0, 8), tanggal: t, pengamat: String(S.user.nama).slice(0, 120), pengamatId: S.user.id, skor: h, kategori: j === "p" ? "praktik" : "hadir", payload });
  }
  abSimpan();
  return true;
}
if (typeof obsTipe === "function") {
  var _obsTipeAb = obsTipe;
  obsTipe = function(r) {
    return r && r.tipe === "absen" ? "absen" : _obsTipeAb(r);
  };
}
function abKartu(u) {
  var isi = abIsi(u), nm = QR.buat(isi).n, sc = Math.max(6, Math.floor(400 / nm)), q = QR.gambar(isi, sc, 0), qs = q.width, W = 640, y0 = 150, H = y0 + qs + 48 + 64 + 46 + 90, c = document.createElement("canvas"), g;
  c.width = W;
  c.height = H;
  g = c.getContext("2d");
  g.fillStyle = "#fff";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#0d6b3a";
  g.fillRect(0, 0, W, 120);
  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.font = "bold 30px sans-serif";
  g.fillText("KARTU BARCODE ABSENSI", W / 2, 58);
  g.font = "22px sans-serif";
  g.fillText(String(typeof schNama === "function" ? schNama() : "").slice(0, 48), W / 2, 94);
  g.imageSmoothingEnabled = false;
  g.drawImage(q, Math.round(W / 2 - qs / 2), y0 + 24, qs, qs);
  g.fillStyle = "#111";
  g.font = "bold 36px sans-serif";
  var nama = String(u.nama || ""), y = y0 + qs + 48 + 64;
  while (g.measureText(nama).width > W - 60 && nama.length > 3) nama = nama.slice(0, -2);
  g.fillText(nama, W / 2, y);
  g.font = "28px sans-serif";
  g.fillStyle = "#444";
  var rmb = String(abRombelNama(u)), sub;
  while (rmb.length > 3 && g.measureText(rmb).width > W - 60) rmb = rmb.slice(0, -2);
  sub = rmb;
  g.fillText(sub, W / 2, y + 46);
  g.font = "20px sans-serif";
  g.fillStyle = "#777";
  g.fillText("Tunjukkan ke guru saat absensi. Jangan dibagikan.", W / 2, H - 30);
  g.strokeStyle = "#cfd8d2";
  g.lineWidth = 3;
  g.strokeRect(6, 6, W - 12, H - 12);
  try {
    var lg = new Image(), cx = W / 2, cy = y0 + 24 + qs / 2, r = Math.round(qs * 0.105), pad = Math.max(4, Math.round(r * 0.16));
    lg.onload = function() {
      g.save();
      g.fillStyle = "#fff";
      g.beginPath();
      g.arc(cx, cy, r + pad, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.clip();
      g.imageSmoothingEnabled = true;
      g.imageSmoothingQuality = "high";
      var iw = lg.naturalWidth || 1, ih = lg.naturalHeight || 1, sk = Math.max(2 * r / iw, 2 * r / ih);
      g.drawImage(lg, cx - iw * sk / 2, cy - ih * sk / 2, iw * sk, ih * sk);
      g.restore();
    };
    lg.src = LOGO;
  } catch (e) {
  }
  return c;
}
function abTampil(u) {
  if (!u) return;
  var old = document.getElementById("abkartu");
  if (old) old.remove();
  var ov = document.createElement("div");
  ov.id = "abkartu";
  ov.className = "ui-ov bp-ov";
  var host = document.createElement("div");
  host.className = "abs-img";
  document.body.appendChild(ov);
  var cv, CSS = "width:auto;max-width:100%;max-height:52vh;height:auto;border-radius:14px;border:1px solid var(--line)";
  function gambarKartu() {
    var c = abKartu(u);
    c.style.cssText = CSS;
    if (cv && cv.parentNode) cv.parentNode.replaceChild(c, cv);
    else host.appendChild(c);
    cv = c;
  }
  gambarKartu();
  var lembar = function() {
    if (ov.isConnected) window.AbsensiReact.kartu(ov, { host });
  };
  if (window.AbsensiReact) lembar();
  else muatMalas("js/absensi-react.js").then(lembar, function() {
    ov.remove();
    toast("Gagal memuat barcode. Coba lagi.");
  });
  try {
    if (S.user && u.id === S.user.id && window.AKSX && AKSX.muat) {
      var ulang = function() {
        if (document.body.contains(ov)) {
          gambarKartu();
        }
      };
      Promise.resolve(AKSX.muat(true)).then(ulang, ulang);
      setTimeout(ulang, 2500);
    }
  } catch (e) {
  }
  ov.addEventListener("click", function(e) {
    var b = e.target.closest("[data-ab2]");
    if (!b && e.target !== ov) return;
    var a = b && b.dataset.ab2;
    if (!b || a === "x") {
      ov.remove();
      return;
    }
    if (a === "simpan") cv.toBlob(function(bl) {
      if (!bl) {
        toast("Gagal membuat gambar");
        return;
      }
      var url = URL.createObjectURL(bl), el = document.createElement("a");
      el.href = url;
      el.download = "barcode-" + String(u.nama).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".png";
      document.body.appendChild(el);
      el.click();
      el.remove();
      setTimeout(function() {
        URL.revokeObjectURL(url);
      }, 4e3);
      toast("Gambar disimpan");
    }, "image/png");
  });
}
var abCam = { stream: null, det: null, on: false, tm: null };
function abKontekPindai() {
  return {
    AB,
    cam: abCam,
    urai: abUrai,
    user: abUser,
    siswa: abSiswa,
    baris: abBaris,
    set: abSet,
    boleh: abBolehRb,
    siswaSekolah: function(u) {
      return hasRole(u, "siswa") && schAkunOk(u);
    },
    rombelSiswa: abRbSiswa,
    namaRombelSiswa: abNamaRombel,
    rombelNama: function(rb) {
      return abOp(rb).nama;
    },
    namaJenis: function(j) {
      return AB_J[j];
    },
    tgl: abTglIndo,
    toast: function(m) {
      toast(m);
    },
    muat: function() {
      return abMuat();
    },
    buatDet: function() {
      return abBuatDet();
    },
    muatReact: function() {
      return muatMalas("js/absensi-react.js");
    },
    tutup: function() {
      abTutupKamera();
    },
    selesai: function() {
      try {
        persist();
      } catch (e) {
      }
      render();
    }
  };
}
function abNative() {
  return PklInti.pemindaiAbsensi.native();
}
function abMuat() {
  return PklInti.pemindaiAbsensi.muat();
}
function abBuatDet() {
  return PklInti.pemindaiAbsensi.buatDet();
}
function abProses(raw) {
  return PklInti.pemindaiAbsensi.proses(raw, abKontekPindai());
}
function abKamera(opt) {
  return PklInti.pemindaiAbsensi.kamera(opt || {}, abKontekPindai());
}
function abTutupKamera() {
  PklInti.pemindaiAbsensi.tutupKamera(abKontekPindai());
}
function abGaleri(files) {
  return PklInti.pemindaiAbsensi.galeri(files, abKontekPindai());
}
function abHitungSesi(R, L, t) {
  return PklInti.absen.hitungSesi(R, L.map(function(u) {
    return u.id;
  }), function(id) {
    return !!t && abTanda(id, t);
  });
}
function abLembar() {
  var s = AB.sheet;
  if (!s) return "";
  var u = S.users.filter(function(x) {
    return x.id === s.sid;
  })[0];
  if (!u) return "";
  var R = abBaris(s.rb, s.tgl, s.j), cur = s.pilih !== void 0 ? s.pilih : R[u.id] ? R[u.id].s : null, cat = s.cat !== void 0 ? s.cat : R[u.id] && R[u.id].c || "";
  abReact("lembar", "ab-lembar", { judul: String(u.nama), id: String(u.id), nama: String(u.nama), rombel: String(abRombelNama(u)), username: String(unAngka(u.username)), qr: QR.svg(abIsi(u), { px: 116, label: "Barcode " + u.nama }), tgl: s.tgl, jenis: s.j, status: PklInti.layarAbsensi.daftarStatus().map(function(o) {
    o.aktif = cur === o.k;
    return o;
  }), catatan: String(cat) });
  return '<div id="ab-lembar" style="display:contents"></div>';
}
function abHariIndo(t) {
  return PklInti.layarAbsensi.hariIndo(t, ymd(Date.now()));
}
function abGeser(t, n) {
  return PklInti.layarAbsensi.geser(t, n);
}
var AB_AWAL = null;
try {
  if (JSON.parse(localStorage.getItem("tbsm-nav") || "{}").tab === "absensi") AB_AWAL = JSON.parse(sessionStorage.getItem("tbsm-abtab") || "null");
} catch (e) {
}
function abIngat(t) {
  try {
    sessionStorage.setItem("tbsm-abtab", JSON.stringify({ u: S.user.id, t }));
  } catch (e) {
  }
}
function abPulihkan() {
  var a = AB_AWAL;
  if (!a || !S.user) return;
  AB_AWAL = null;
  if (a.u !== S.user.id) return;
  if (a.t === "rekap") AB.tab = "rekap";
  else if (a.t === "selfie") setTimeout(function() {
    if (S.tab === "absensi" && window.AKSX && AKSX.boleh()) AKSX.buka();
  }, 0);
}
var AB_HAL = '<div id="ab-hal" style="display:contents"></div>';
function abHalaman(d) {
  d.selfie = !!(window.AKSX && AKSX.boleh && AKSX.boleh());
  d.tanpaWali = d.tanpaWali || "";
  abReact("halaman", "ab-hal", d);
}
function viewAbsensi() {
  abInit();
  abPulihkan();
  if (AB.tab === "selfie" && window.AKSX && AKSX.boleh()) {
    abHalaman({ tab: "selfie" });
    muatMalas("js/absensi-react.js").then(function() {
      if (S.tab === "absensi" && AB.tab === "selfie") AKSX.pasang();
    }, function() {
    });
    return AB_HAL;
  }
  if (AB.tab === "rekap") return abViewRekap();
  if (abRombelTunggu()) {
    abHalaman({ tab: "isi", tanpaWali: abRombelTunggu() });
    return AB_HAL;
  }
  if (AB.j === "h" && !abPunyaWali()) {
    abHalaman({ tab: "isi", tanpaWali: abTanpaWali() });
    return AB_HAL;
  }
  var pt = AB.j === "h" ? AB.tgl : "", diPkl = function(u) {
    return !!pt && abTanda(u.id, pt);
  }, T = PklInti.layarAbsensi;
  var L = abSiswa(AB.rb), R = abBaris(AB.rb, AB.tgl, AB.j), c = abHitungSesi(R, L, pt), op = abOp(AB.rb), n = L.length, done = n - c.B - c.P;
  AB.f = T.saringSah(AB.f);
  var opsi = abPilihanJ(AB.j);
  var ketIsi = AB.j === "p" ? String(abPay(abRec(AB.rb, AB.tgl, "p") || { payload: "{}" }).ket || AB.ket) : "";
  var baris = T.barisIsi(L, R, AB.f, diPkl, function(u) {
    return unAngka(u.username);
  });
  abHalaman({ tab: "isi", isi: { log: !!AB.log.length, saring: !!n, daftar: L.length ? baris.length ? "baris" : "saringKosong" : abHubin() ? "pkl" : "kosong", rombel: String(op.nama), selfie: n && AB.j === "h" ? { jumlah: L.filter(function(u) {
    return R[u.id] && R[u.id].m === "f";
  }).length, memuat: !!AB_SF.busy } : null, massal: !!(n && c.B), bilah: !!n } });
  if (AB.log.length) abReact("log", "ab-log", { baris: AB.log.slice(0, 6).map(function(x) {
    return { teks: (x.ok ? x.dup ? "• " : "✓ " : "✗ ") + x.msg, gagal: !x.ok };
  }) });
  abReact("atas", "ab-atas", { aksi: abAksi, rombel: opsi.map(function(o) {
    return { k: String(o.key), nama: String(o.nama) };
  }), rb: String(AB.rb), jenis: AB.j, praktik: !abHubin(), tgl: AB.tgl, hari: abHariIndo(AB.tgl), ket: ketIsi, scan: !n, ikon: svg(ICO.barcode, 20) });
  if (n) abReact("bilah", "ab-bilah", { sudah: done, wajib: n - c.P, pkl: c.P, belum: c.B });
  if (baris.length) abReact("isi", "ab-isi", { baris, status: T.daftarStatus(), ikon: svg(ICO.barcode, 20) });
  if (n) abReact("saring", "ab-saring", { chip: T.chipSaring(c, n, AB.f), pilih: function(k) {
    abAksi.klik("abf", k);
  } });
  if (n && c.B) abReact("massal", "ab-massal", { belum: c.B });
  setTimeout(abKelola, 0);
  if (AB.j === "h") setTimeout(function() {
    abMuatSelfie();
    abMuatArsip();
  }, 0);
  abReact("kaki", "ab-kaki", { hapus: !!(L.length && (function(A) {
    return A ? A.sesi.length + (A.pangkas || []).length + A.selfie.length : abRec(AB.rb, AB.tgl, AB.j);
  })(abSemuaHapus())), tanpaPemindai: !abNative() });
  return AB_HAL + (AB.sheet && AB.sheet.via !== "akun" ? abLembar() : "");
}
function abDihitung(j) {
  return function(sid, t) {
    return abHubin() ? abPkl(sid, t) : !(j !== "p" && abTanda(sid, t));
  };
}
function abSelfieRentang(a, z) {
  return abCatatanSelfie().filter(function(x) {
    var t = String(x.tanggal);
    return t >= a && t <= z;
  });
}
function abSheetData(sess, L) {
  var w = XLSX.utils.aoa_to_sheet(PklInti.rekapAbsensi.barisData(sess, L, function(u) {
    return unAngka(u.username);
  }, abJam));
  w["!cols"] = [{ wch: 12 }, { wch: 30 }, { wch: 16 }, { wch: 8 }, { wch: 14 }, { wch: 7 }, { wch: 10 }, { wch: 20 }, { wch: 30 }];
  return w;
}
function abRekapData() {
  var k = AB.rk.rb, j = AB.rk.j, b = AB.rk.bulan, R = PklInti.rekapAbsensi, L = abSiswa(k).filter(function(u) {
    return typeof akunHitung !== "function" || akunHitung(u);
  });
  var obs = typeof schObsList === "function" ? schObsList(S.observasi || []) : S.observasi || [];
  var sesi = R.sesiBulan(obs, { bulan: b, jenis: j, semua: can("observasi-semua"), akun: S.user.id, bolehKelas: j !== "p" && abBolehRb(k, "h") });
  return R.rekapBulan({
    siswa: L,
    rombel: k,
    sesi,
    jenis: j,
    selfie: j === "p" ? [] : abSelfieRentang(b + "-01", b + "-31"),
    dihitung: abDihitung(j)
  });
}
var abReactUrut = {}, abAntre = [];
function abNis(u) {
  return typeof akNis === "function" && akNis(u) || String(unAngka(u.username));
}
function abReact(metode, id, d) {
  var urut = abReactUrut[id] = (abReactUrut[id] || 0) + 1;
  var el = function() {
    return urut === abReactUrut[id] && document.getElementById(id);
  };
  var gambar = function() {
    var x = el();
    if (x && window.AbsensiReact) window.AbsensiReact[metode](x, d);
  };
  if (window.AbsensiReact) {
    abAntre.push(gambar);
    return;
  }
  muatMalas("js/absensi-react.js").then(gambar, function() {
    var x = el();
    if (x && !x.firstElementChild) x.innerHTML = '<button type="button" class="btn small" data-act="abulang">Gagal memuat. Coba lagi</button>';
  });
}
function abViewRekap() {
  if (typeof pkLoad === "function" && PklInti.muatAbsensi.perluRekap(AB_SF.rk, Date.now())) {
    AB_SF.rk = Date.now();
    try {
      pkLoad().then(function() {
        if (S.tab === "absensi" && AB.tab === "rekap") render();
      });
    } catch (e) {
    }
  }
  if (AB.rk.j === "h") {
    if (!abPunyaWali()) {
      abHalaman({ tab: "rekap", tanpaWali: abTanpaWali() });
      return AB_HAL;
    }
    setTimeout(abMuatPkl, 0);
  }
  var D = abRekapData(), k = AB.rk.rb;
  abHalaman({ tab: "rekap", rekap: { ada: !!D.rec.length, rombel: String(abOp(k).nama), tanpaSesi: D.sess.length ? "" : AB_J[AB.rk.j].toLowerCase() } });
  setTimeout(abKelola, 0);
  abReact("rekapAtas", "ab-rka", { aksi: abAksi, rombel: abPilihanJ(AB.rk.j).map(function(o) {
    return { k: String(o.key), nama: String(o.nama) };
  }), rb: String(k), bulan: AB.rk.bulan, jenis: AB.rk.j, praktik: !abHubin(), sesi: D.sess.length, siswa: D.L.length });
  if (D.rec.length) abReact("rekap", "ab-rk", { kunci: k + "|" + AB.rk.bulan + "|" + AB.rk.j, hadir: AB.rk.j === "h", matriks: PklInti.rekapAbsensi.matriks(D.sess, D.rec, function(u) {
    return String(u.nama);
  }, abDihitung(AB.rk.j)), baris: D.rec.map(function(o) {
    return { nama: String(o.u.nama), nis: abNis(o.u), kelas: String(abRombelNama(o.u)), dari: o.dari, c: o.c, tot: o.tot, pct: o.pct, pkl: o.pkl };
  }) });
  return AB_HAL;
}
function abXls() {
  if (!needX()) return;
  var D = abRekapData(), k = AB.rk.rb, j = AB.rk.j, R = PklInti.rekapAbsensi;
  function orang(u) {
    return { nis: abNis(u), nama: u.nama, kelas: abRombelNama(u) };
  }
  var pkl = function(sid, t) {
    return j === "h" && abTanda(sid, t);
  }, a = R.barisRekap(D.rec, j, orang, D.sess, abTglIndo, pkl), h = R.barisHarian(D.sess, D.rec, orang, abTglIndo, pkl);
  var wb = XLSX.utils.book_new(), w1 = XLSX.utils.aoa_to_sheet(a), w2 = XLSX.utils.aoa_to_sheet(h);
  w1["!cols"] = [{ wch: 5 }, { wch: 16 }, { wch: 30 }, { wch: 14 }].concat(D.sess.map(function() {
    return { wch: 11 };
  }), [{ wch: 8 }, { wch: 8 }, { wch: 8 }, { wch: 8 }, { wch: 12 }, { wch: 9 }, { wch: 10 }, { wch: 12 }, { wch: 12 }]);
  XLSX.utils.book_append_sheet(wb, w1, "Rekap");
  XLSX.utils.book_append_sheet(wb, w2, "Harian");
  XLSX.utils.book_append_sheet(wb, abSheetData(D.sess, D.L), "Data");
  dl(wb, "Absensi_" + AB_J[j] + "_" + abOp(k).nama.replace(/[^A-Za-z0-9]+/g, "_") + "_" + AB.rk.bulan);
}
(function() {
  var st = document.createElement("style");
  st.textContent = '.abs-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}.abs-two .f{min-width:0}.abs-two input,.abs-two select{min-width:0;width:100%}.abs-sheet{max-height:90vh}.abs-act{position:sticky;bottom:-16px;margin:0 -14px -16px;padding:10px 14px calc(12px + env(safe-area-inset-bottom));background:var(--surface);border-top:1px solid var(--line)}.pill .mono{margin-left:5px}.abst{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px}.abst-b{border:1px solid var(--line);background:var(--surface);color:var(--muted);border-radius:12px;padding:9px 2px;font-weight:700;font-size:13px;min-height:40px}.abst-b.on{color:var(--onc);border-color:transparent}.abst-b.on::before{content:"✓ "}.abst-b.on.ok{background:var(--ok)}.abst-b.on.warn{background:var(--warn)}.abst-b.on.plain{background:var(--abinfo)}.abst-b.on.bad{background:var(--bad)}:root{--abinfo:#1D5FB8;--abinfo-bg:#E3EEFB}@media(prefers-color-scheme:dark){:root:not([data-theme=light]){--abinfo:#7DB2FF;--abinfo-bg:#12233D}}.abk>summary{cursor:pointer;min-height:44px;font-weight:700}.abk>summary .note{display:block;margin:2px 0 0;font-weight:400}.abk-r{display:flex;align-items:center;min-height:48px;gap:12px;padding:10px 0;border-top:1px solid var(--line)}.abk-r input{width:22px;height:22px;flex:none}.abk-r .note{display:block;margin:0}.abk-hapus{width:100%;min-height:46px;margin-top:8px}.abk-hapus:disabled{opacity:.5}.abtab{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:4px;padding:4px;border:1px solid var(--line);border-radius:14px;background:var(--surface)}.abtab button{min-height:40px;border:0;border-radius:10px;background:none;color:var(--muted);font-weight:700;font-size:14px}.abtab button[aria-current]{background:var(--accent);color:var(--onc)}.abs-top{display:grid;gap:8px}body:has(.abtab) .jm-head .akd-ctx{display:none}.abs-r1{display:flex;gap:6px;align-items:center}.abs-r1 select{flex:1;min-width:0;min-height:44px}.abs-r1 .chips{flex:none;flex-wrap:nowrap;gap:4px}.abs-r1 .chips button{min-height:44px;padding-inline:10px}.abs-day{display:flex;align-items:center;justify-content:space-between;gap:8px}.abs-dl{position:relative;flex:1;display:flex;align-items:center;justify-content:center;min-width:0;min-height:44px;text-align:center;font-size:14px;border:1px solid var(--line);border-radius:12px;cursor:pointer}.abs-dl input{position:absolute;inset:0;width:100%;height:100%;min-width:0;opacity:0;cursor:pointer}.abs-dl:focus-within{outline:2px solid var(--accent);outline-offset:1px}.abdn{flex:none;min-width:44px;min-height:44px;font-size:20px;line-height:1}.abf{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px}.abf button{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:48px;padding:2px 0;border:1px solid var(--line);border-bottom:3px solid var(--line);background:var(--surface);color:var(--ink);border-radius:10px;font-size:11px;font-weight:600}.abf button b{font-size:16px;line-height:1.2}.abf button.ok{border-bottom-color:var(--ok)}.abf button.warn{border-bottom-color:var(--warn)}.abf button.info{border-bottom-color:var(--abinfo)}.abf button.bad{border-bottom-color:var(--bad)}.abf.abf5{grid-template-columns:repeat(5,minmax(0,1fr))}.abl>.abf,#aks-hr>.abf,#aks-rk>.abf{padding:8px}.abf button[aria-pressed=true]{background:var(--accent-soft);box-shadow:inset 0 0 0 1px var(--accent)}.ab-sf{margin:0 2px}.abs-bulk .btn{white-space:nowrap;min-height:44px}.abs-rk{grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr)}.abs-rk input{font-size:14px;padding-inline:8px 4px}.abs-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.abrk{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 8px;align-items:start;padding:10px 14px;border-bottom:1px solid var(--line)}.abrk:last-child{border-bottom:0}.abrk-n b{display:block;font-size:15px;line-height:1.3;overflow-wrap:anywhere}.abrk-c{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px;align-items:center}.abl{padding:0;gap:0;overflow:hidden}.abrow{padding:8px 12px 10px;border-bottom:1px solid var(--line);box-shadow:inset 4px 0 0 transparent}.abrow:last-child{border-bottom:0}.abrow.st-ok{box-shadow:inset 4px 0 0 var(--ok)}.abrow.st-warn{box-shadow:inset 4px 0 0 var(--warn)}.abrow.st-info{box-shadow:inset 4px 0 0 var(--abinfo)}.abrow.st-bad{box-shadow:inset 4px 0 0 var(--bad)}.abrow-h{display:flex;align-items:center;gap:8px}.abrow-n{flex:1;min-width:0}.abrow-n b{display:block;font-size:15px;line-height:1.3;overflow-wrap:anywhere}.abrow .abst{margin-top:6px}.abrow .abst-b{min-height:40px;padding:7px 2px}.abkosong{padding:22px 14px;text-align:center;display:grid;gap:10px;justify-items:center}.abhint{font-size:13px;color:var(--muted)}.abhint summary{cursor:pointer;padding:6px 2px;font-weight:600}.abbar{position:sticky;bottom:0;z-index:8;margin:6px calc(-1*max(16px,env(safe-area-inset-left))) 0;padding:8px max(16px,env(safe-area-inset-left)) calc(10px + env(safe-area-inset-bottom));background:color-mix(in srgb,var(--bg) 94%,transparent);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border-top:1px solid var(--line);display:grid;gap:6px}.abbar-t{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:13px;flex-wrap:wrap}.abbar-in{display:flex;gap:8px}.abbar .btn{min-height:46px;flex:1 1 0;min-width:0}.abr .abico{flex:none;min-width:44px;min-height:44px;display:inline-flex;align-items:center;justify-content:center}.abs-body{overflow-y:auto;overscroll-behavior:contain;padding:12px 14px 16px;display:grid;gap:12px}.abs-img{display:flex;justify-content:center}.abs-qr{display:flex;gap:12px;align-items:center}.abs-qr svg{flex:none;border:1px solid var(--line);border-radius:10px}.ab-log li.bad,.ab-rec li.bad{color:var(--bad)}.ab-log ul{margin:6px 0 0}.ab-scan{position:fixed;inset:0;z-index:9999;background:#000;color:#fff;display:flex;flex-direction:column}.ab-scan video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.ab-frame{position:absolute;left:50%;top:42%;width:min(70vw,320px);aspect-ratio:1;transform:translate(-50%,-50%);border:3px solid rgba(255,255,255,.9);border-radius:18px;box-shadow:0 0 0 100vmax rgba(0,0,0,.45)}.ab-top{position:relative;display:flex;justify-content:space-between;align-items:center;gap:10px;padding:calc(12px + env(safe-area-inset-top)) 14px 12px;background:linear-gradient(#000a,#0000)}.ab-top small{display:block;opacity:.8}.ab-bot{position:relative;margin-top:auto;padding:14px 14px calc(14px + env(safe-area-inset-bottom));background:linear-gradient(#0000,#000c);display:grid;gap:8px}.ab-msg{font-weight:700;padding:10px 12px;border-radius:12px;background:#ffffff26}.ab-msg.ok{background:#1b8a4ccc}.ab-msg.bad{background:#b3261ecc}.ab-msg.dup{background:#8a6d1bcc}.ab-cnt{font-size:14px;opacity:.9}.ab-rec{list-style:none;margin:0;padding:0;font-size:13px;opacity:.9;display:grid;gap:2px}.ab-rec li.bad{color:#ffb4ab}';
  document.head.appendChild(st);
})();
function abBoleh() {
  return !!S.user && (actRole() === "hubin" || can("observasi") && (actRole() === "admin" || actRole() === "guru"));
}
function abUser(id) {
  return S.users.filter(function(x) {
    return x.id === id;
  })[0];
}
function abSimpanKet(ket) {
  var r = abRec(AB.rb, AB.tgl, "p");
  if (!r) return;
  var p = abPay(r);
  p.ket = ket;
  r.payload = JSON.stringify(p);
  r.mapel = abMapel(abOp(AB.rb), "p", ket);
  if (r.r) r.d = 1;
  abSimpan();
}
function abAdminSelfie() {
  return !!(window.AKSX && AKSX.admin && AKSX.admin());
}
function abSesiHapus(rb, j) {
  var kat = j === "p" ? "praktik" : "hadir", admin = abAdminSelfie(), ids = abSiswa(rb).map(function(u) {
    return u.id;
  }), utuh = [], pangkas = [];
  var obs = typeof schObsList === "function" ? schObsList(S.observasi || []) : S.observasi || [];
  obs.forEach(function(r) {
    if (r.tipe !== "absen" || r.kategori !== kat) return;
    var kunci = PklInti.rekapAbsensi.kunciSesi(r), isian = Object.keys(abPay(r).rows), milik = admin || r.pengamatId === S.user.id;
    if (!isian.length || kunci !== rb && (kat !== "hadir" || !isian.some(function(s) {
      return ids.indexOf(s) > -1;
    }))) return;
    if (milik && (kunci === rb || isian.every(function(s) {
      return ids.indexOf(s) > -1;
    }))) utuh.push(r);
    else if (admin) pangkas.push(r);
  });
  return { utuh, pangkas, ids };
}
function abPangkas(id) {
  var r = (S.observasi || []).filter(function(x) {
    return x.tipe === "absen" && x.id === id;
  })[0];
  if (!r) return;
  var p = abPay(r);
  abSiswa(AB.rb).forEach(function(u) {
    delete p.rows[u.id];
  });
  r.payload = JSON.stringify(p);
  r.skor = Object.keys(p.rows).filter(function(s) {
    return p.rows[s].s === "H";
  }).length;
  r.ts = Date.now();
  if (r.r) r.d = 1;
  abSimpan();
}
function abSemuaHapus() {
  var A = abSesiHapus(AB.rb, AB.j), hari = function(r) {
    return r.tanggal === AB.tgl;
  }, utuh = A.utuh.filter(hari);
  if (!abAdminSelfie()) return utuh.some(function(r) {
    return PklInti.rekapAbsensi.kunciSesi(r) !== AB.rb;
  }) ? { sesi: utuh, pangkas: [], selfie: [] } : null;
  return { sesi: utuh, pangkas: A.pangkas.filter(hari), selfie: AB.j === "p" ? [] : pkList("absenkelas").filter(function(x) {
    return x.tanggal === AB.tgl && A.ids.indexOf(x.sid) > -1;
  }) };
}
function abKelola() {
  var el = document.getElementById("ab-kelola");
  if (!el) return;
  if (!window.AbsensiReact) {
    muatMalas("js/absensi-react.js").then(function() {
      if (window.AbsensiReact) abKelola();
    }, function() {
    });
    return;
  }
  var t = AB.tab, rb = t === "rekap" ? AB.rk.rb : t === "selfie" ? window.AKSX && AKSX.state.rb : AB.rb, j = t === "rekap" ? AB.rk.j : t === "selfie" ? "h" : AB.j;
  if (!rb) return;
  var H = abSesiHapus(rb, j), ids = H.ids, admin = abAdminSelfie();
  window.AbsensiReact.kelola(el, {
    rombel: abOp(rb).nama + " · " + AB_J[j],
    bulan: t === "rekap" ? AB.rk.bulan : t === "selfie" ? AKSX.state.bulan : String(AB.tgl).slice(0, 7),
    tanggal: abTglIndo,
    hapus: function(d) {
      abHapusTanggal(rb, j, d);
    },
    sesi: H.utuh.concat(H.pangkas),
    selfie: admin && j === "h" && typeof pkList === "function" ? pkList("absenkelas").filter(function(x) {
      return ids.indexOf(x.sid) > -1;
    }) : []
  });
}
async function abHapusTanggal(rb, j, L) {
  if (!await uiConfirm("Hapus absensi " + abOp(rb).nama + " pada " + L.length + " tanggal?\n" + L.map(abTglIndo).join(", ") + "\n\nTindakan ini tidak dapat dibatalkan. Foto selfie di Drive ikut dihapus.", { ok: "Hapus", danger: true })) return;
  var lama = { rb: AB.rb, j: AB.j, tgl: AB.tgl }, pesan = "";
  AB.rb = rb;
  AB.j = j;
  try {
    for (var i = 0; i < L.length; i++) {
      AB.tgl = L[i];
      var k = abKonteks(), hasil = "";
      k.konfirmasi = function() {
        return Promise.resolve(true);
      };
      k.toast = function(m) {
        hasil = m;
      };
      await PklInti.tombolAbsensi.klik("abhapus", "", k);
      if (hasil !== "Absensi dihapus" && hasil !== "Sesi dihapus") {
        pesan = hasil || "Belum semua terhapus. Coba lagi.";
        break;
      }
    }
  } finally {
    AB.rb = lama.rb;
    AB.j = lama.j;
    AB.tgl = lama.tgl;
    render();
  }
  toast(abGalatHapus ? "Belum terhapus: " + abGalatHapus : pesan || L.length + " tanggal dihapus");
  abGalatHapus = "";
}
var abGalatHapus = "";
async function abHapusSelfie(L) {
  var ok = true;
  abGalatHapus = "";
  for (var i = 0; i < L.length; i++) {
    var o = L[i];
    try {
      if (o.r && Cloud.on && !await AKSX.hapus(o.id, o.tanggal)) {
        ok = false;
        continue;
      }
    } catch (e) {
      ok = false;
      abGalatHapus = String(e && e.message || e);
      continue;
    }
    var A = AKSX.arsip();
    PK.D.absenkelas = PK.D.absenkelas.filter(function(y) {
      return y.id !== o.id;
    });
    A.L = A.L.filter(function(y) {
      return y.id !== o.id;
    });
  }
  if (typeof pkSaveLocal === "function") pkSaveLocal();
  render();
  if (abGalatHapus) setTimeout(function() {
    toast("Belum terhapus: " + abGalatHapus);
  }, 0);
  return ok;
}
function abKonteks() {
  return {
    AB,
    semua: abSemuaHapus,
    hapusSelfie: abHapusSelfie,
    saya: function() {
      return S.user;
    },
    user: abUser,
    siswa: abSiswa,
    baris: abBaris,
    tanda: abTanda,
    set: abSet,
    sesi: abRec,
    pangkas: abPangkas,
    render: function() {
      render();
    },
    toast: function(m) {
      toast(m);
    },
    konfirmasi: uiConfirm,
    init: abInit,
    ingat: abIngat,
    rombelSiswa: abRbSiswa,
    simpanKet: abSimpanKet,
    kartu: function(u) {
      abTampil(u);
    },
    tutupLaci: function() {
      drOpen(false);
    },
    muatSelfie: abMuatSelfie,
    kamera: function() {
      abKamera();
    },
    xls: function() {
      abXls();
    },
    keAtas: function() {
      window.scrollTo(0, 0);
    },
    tgl: abTglIndo,
    namaJenis: function(j) {
      return AB_J[j].toLowerCase();
    },
    namaRombel: function(rb) {
      return abOp(rb).nama;
    },
    cloud: function() {
      return Cloud.on;
    },
    online: function() {
      return navigator.onLine !== false;
    },
    hapusServer: function(id) {
      return Cloud.remove("observasi", id);
    },
    buang: function(id) {
      S.observasi = S.observasi.filter(function(x) {
        return x.id !== id;
      });
      persist();
      render();
    }
  };
}
var abAksi = { klik: function(a, v) {
  if (S.user) PklInti.tombolAbsensi.klik(a, v, abKonteks());
}, ubah: function(k, v) {
  if (S.user) PklInti.tombolAbsensi.ubah(k, v, abKonteks());
} };
document.addEventListener("click", function(e) {
  var b = e.target.closest && e.target.closest("[data-act]");
  if (!b || !S.user || b.dataset.act.indexOf("ab") !== 0) return;
  PklInti.tombolAbsensi.klik(b.dataset.act, b.dataset.v, abKonteks());
});
document.addEventListener("change", function(e) {
  var t = e.target, k = t && t.dataset && t.dataset.ab;
  if (!k || t.id === "abfile" || k === "file") return;
  PklInti.tombolAbsensi.ubah(k, t.value, abKonteks());
});
document.addEventListener("input", function(e) {
  var t = e.target;
  if (t && t.dataset && t.dataset.ab === "cat" && AB.sheet) AB.sheet.cat = t.value;
});
document.addEventListener("change", function(e) {
  var t = e.target;
  if (!t || t.id !== "abfile") return;
  var f = [].slice.call(t.files || []);
  t.value = "";
  abGaleri(f);
});
var _viewKatAb = viewKatalog;
viewKatalog = function() {
  if (S.tab === "absensi" && abBoleh()) return viewAbsensi();
  var h = _viewKatAb.apply(this, arguments);
  try {
    if (actRole() === "siswa" && S.tab === "katalog") h = PklInti.layarAbsensi.kartuBeranda() + h;
  } catch (err) {
  }
  return h;
};
if (typeof NAVTABS !== "undefined" && NAVTABS.indexOf("absensi") < 0) NAVTABS.push("absensi");
if (typeof NAVPERM !== "undefined") NAVPERM.absensi = "observasi";
if (typeof window.viewAkun === "function") {
  var _vAkAb = window.viewAkun;
  window.viewAkun = function() {
    var h = PklInti.layarAbsensi.sisipTombolAkun(_vAkAb.apply(this, arguments), function(id) {
      var u = abUser(id);
      return u && hasRole(u, "siswa") ? '<button type="button" class="btn small abico" data-act="abakun" data-v="' + esc(id) + '" aria-label="Barcode dan absensi ' + esc(u.nama) + '">' + svg(ICO.barcode, 18) + "</button>" : "";
    });
    if (AB.sheet && AB.sheet.via === "akun" && S.tab === "akun") h += abLembar();
    return h;
  };
}
var _renderAb = render;
render = function() {
  _renderAb.apply(this, arguments);
  abAntre.splice(0).forEach(function(f) {
    f();
  });
  try {
    if (!S.user) return;
    var sb = document.querySelector(".sbody");
    if (!sb) return;
    var cur = V.mode === "list" ? S.tab : "";
    if (abBoleh() && !sb.querySelector('[data-v="absensi"]')) {
      var html = PklInti.layarAbsensi.menuAbsensi(svg(ICO.absensi, 22), svg(ICO.chev, 18), cur === "absensi");
      var ref = sb.querySelector('[data-v="observasi"]');
      if (ref) ref.insertAdjacentHTML("beforebegin", html);
      else sb.insertAdjacentHTML("beforeend", html);
    }
    if (actRole() === "siswa" && !sb.querySelector('[data-v="barcode"]')) {
      var h2 = PklInti.layarAbsensi.menuBarcode(svg(ICO.barcode, 22), svg(ICO.chev, 18));
      var first = sb.querySelector(".srow");
      if (first) first.insertAdjacentHTML("afterend", h2);
      else sb.insertAdjacentHTML("beforeend", h2);
    }
  } catch (err) {
  }
};
if (typeof NAVPERM !== "undefined") Object.defineProperty(NAVPERM, "absensi", { configurable: true, enumerable: true, get: function() {
  return abHubin() ? "" : "observasi";
} });
