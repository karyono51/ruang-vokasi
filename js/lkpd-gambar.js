/* Hasil build. Sumber: react/src/skrip/lkpd-gambar.ts */
var LKG = { timer: null };
function lkgRefs(q) {
  return typeof sgRefs === "function" ? sgRefs(q) : [];
}
function lkgAda(q) {
  return lkgRefs(q).length > 0;
}
function lkgModRefs(m) {
  var a = [];
  (m && m.quiz || []).forEach(function(q) {
    lkgRefs(q).forEach(function(r) {
      if (a.indexOf(r) < 0) a.push(r);
    });
  });
  return a;
}
function lkgModAda(m) {
  return (m && m.quiz || []).some(lkgAda);
}
function lkgOT(q, k) {
  var t = q && q.o && q.o[k];
  return t || (q && Array.isArray(q.oi) && q.oi[k] ? "(gambar)" : "");
}
function lkgFit(q) {
  var n = (q.o || []).length, a = Array.isArray(q.oi) ? q.oi.slice(0, n) : [];
  while (a.length < n) a.push("");
  q.oi = a;
  return a;
}
function lkgQHtml(q) {
  return q && q.qi && typeof sgImg === "function" ? '<div class="sg-qwrap">' + sgImg(q.qi, "sg-q ld-zoom", "Gambar soal") + "</div>" : "";
}
function lkgOHtml(q, k) {
  var g = q && Array.isArray(q.oi) && q.oi[k];
  return g && typeof sgImg === "function" ? sgImg(g, "sg-o", "Gambar pilihan " + String.fromCharCode(65 + k)) : "";
}
function lkgBox(q, i, w) {
  var ref = w === "q" ? q.qi || "" : Array.isArray(q.oi) && q.oi[w] || "", lbl = w === "q" ? "gambar soal" : "gambar pilihan " + String.fromCharCode(65 + +w);
  var h = '<div class="sg-box">';
  if (ref && typeof sgImg === "function") h += sgImg(ref, "sg-th ld-zoom", "Pratinjau " + lbl);
  h += '<button type="button" class="btn small" data-lke-a="q-img" data-i="' + i + '" data-w="' + w + '">' + (ref ? "Ganti" : "Tambah") + " " + lbl + "</button>";
  if (ref) h += '<button type="button" class="btn small danger" data-lke-a="q-img-del" data-i="' + i + '" data-w="' + w + '">Hapus</button>';
  return h + "</div>";
}
function lkgPilih(d, i, w) {
  var q = d && d.S && d.S.quiz[i];
  if (!q) return;
  if (typeof sgPilih !== "function") {
    toast("Pengolah gambar belum siap. Muat ulang aplikasi.");
    return;
  }
  sgPilih(function(data) {
    var id = "tmp:" + uid();
    sgPut(id, data).then(function(ok) {
      if (LK.editor !== d) return;
      var ref = ok ? id : data;
      if (w === "q") q.qi = ref;
      else {
        lkgFit(q)[+w] = ref;
      }
      lkeRe();
    });
  });
}
function lkgHapus(d, i, w) {
  var q = d && d.S && d.S.quiz[i];
  if (!q) return;
  if (w === "q") q.qi = "";
  else if (Array.isArray(q.oi)) lkgFit(q)[+w] = "";
  lkeRe();
}
async function lkgUploadModul(m) {
  if (!m || !Array.isArray(m.quiz) || typeof sgUploadRef !== "function") return false;
  var ubah = false, base = "LKPD_" + sgSlug(m.id, 24);
  for (var i = 0; i < m.quiz.length; i++) {
    var q = m.quiz[i], nm = base + "_s" + (i + 1);
    if (q.qi && q.qi.indexOf("drive:") !== 0) {
      q.qi = await sgUploadRef(q.qi, nm + "_soal");
      ubah = true;
    }
    if (Array.isArray(q.oi)) {
      for (var k = 0; k < q.oi.length; k++) {
        if (q.oi[k] && q.oi[k].indexOf("drive:") !== 0) {
          q.oi[k] = await sgUploadRef(q.oi[k], nm + "_" + String.fromCharCode(97 + k));
          ubah = true;
        }
      }
    }
  }
  return ubah;
}
function lkgBelumTerunggah(m) {
  return lkgModRefs(m).some(function(r) {
    return r.indexOf("drive:") !== 0;
  });
}
function lkgPrefetch() {
  clearTimeout(LKG.timer);
  LKG.timer = setTimeout(function() {
    try {
      let jalan2 = function() {
        if (i >= refs.length) return Promise.resolve();
        return sgResolve(refs[i++]).then(jalan2, jalan2);
      };
      var jalan = jalan2;
      if (!(window.Cloud && Cloud.on) || navigator.onLine === false || !window.S || !S.user || typeof isStaff !== "function" || isStaff()) return;
      var refs = [];
      (S.lkpdModules || []).forEach(function(m) {
        if (m.status === "published" && m.active !== false) lkgModRefs(m).forEach(function(r) {
          if (r.indexOf("drive:") === 0 && refs.indexOf(r) < 0) refs.push(r);
        });
      });
      var i = 0;
      [0, 1, 2].forEach(function() {
        jalan2();
      });
    } catch (e) {
    }
  }, 2500);
}
if (typeof lkRefreshModules === "function") {
  var _lkgRef = lkRefreshModules;
  lkRefreshModules = function() {
    var r = _lkgRef.apply(this, arguments);
    lkgPrefetch();
    return r;
  };
}
if (typeof lkioExport === "function") {
  var _lkgEx = lkioExport;
  lkioExport = function(scope, id) {
    var r = _lkgEx.apply(this, arguments), n = 0;
    try {
      var mods = scope === "one" ? (LKPD_MODULES || []).filter(function(x) {
        return x.id === id;
      }) : LKPD_MODULES || [];
      n = mods.filter(lkgModAda).length;
    } catch (e) {
    }
    if (n) setTimeout(function() {
      toast(n + " LKPD punya soal bergambar. Gambar tidak ikut diekspor ke Excel.");
    }, 1800);
    return r;
  };
}
(function() {
  var s = document.createElement("style");
  s.textContent = ".lke-oimg{margin:-4px 0 4px 44px}.lke-oimg .sg-box{margin:0}.lkq .sg-qwrap{margin:6px 0 8px}.lkq .lk-option .sg-o{margin-top:6px}";
  document.head.appendChild(s);
})();
