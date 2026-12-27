const PERINGKAT = { masuk: 3, izin: 2, sakit: 1 };
function rekap(ids, recs, bulan, libur) {
  const per = {};
  ids.forEach((i) => {
    per[i] = { H: 0, T: 0, I: 0, S: 0, A: 0 };
  });
  const status = /* @__PURE__ */ new Map();
  const hari = /* @__PURE__ */ new Set();
  for (const r of recs) {
    const nilai = PERINGKAT[r.tipe];
    if (!per[r.sid] || bulan && String(r.tanggal).slice(0, 7) !== bulan) continue;
    if (r.manual) hari.add(r.tanggal);
    if (!nilai) continue;
    const k = `${r.sid}|${r.tanggal}`, c = status.get(k);
    if (!c || nilai > PERINGKAT[c.tipe] || r.tipe === "masuk" && c.tipe === "masuk" && r.telat && !c.telat)
      status.set(k, { sid: r.sid, tipe: r.tipe, telat: !!r.telat });
    if (r.tipe === "masuk" || r.manual) hari.add(r.tanggal);
  }
  status.forEach((c) => {
    const p = per[c.sid];
    if (c.tipe === "masuk") {
      p.H++;
      if (c.telat) p.T++;
    } else if (c.tipe === "izin") p.I++;
    else p.S++;
  });
  for (const i of ids) {
    let n = 0;
    hari.forEach((t) => {
      if (libur && libur(i, t) || status.has(`${i}|${t}`)) n++;
    });
    per[i].A = hari.size - n;
  }
  return { hari: hari.size, per };
}
const URUT = { H: 4, I: 3, S: 2, A: 1 };
const JADI = { H: "masuk", I: "izin", S: "sakit", A: "alpa" };
function denganAbsensi(recs, isian) {
  const guru = /* @__PURE__ */ new Map();
  for (const x of isian) {
    const k = `${x.sid}|${x.tanggal}`, c = guru.get(k);
    const baru = !c || (x.t || 0) > (c.t || 0) || (x.t || 0) === (c.t || 0) && URUT[x.s] > URUT[c.s];
    if (URUT[x.s] && baru) guru.set(k, x);
  }
  const masuk = /* @__PURE__ */ new Set();
  const out = recs.filter((r) => {
    const k = `${r.sid}|${r.tanggal}`, g = guru.get(k);
    if (!g || r.tipe === "pulang") return true;
    const tetap = g.s === "H" && r.tipe === "masuk";
    if (tetap) masuk.add(k);
    return tetap;
  });
  guru.forEach((g, k) => {
    if (!masuk.has(k)) out.push({ sid: g.sid, tanggal: g.tanggal, tipe: JADI[g.s], manual: true });
  });
  return out;
}
export {
  denganAbsensi,
  rekap
};
