/* Arsip absensi mingguan ke Drive (harian: koleksi observasi; pkl: koleksi pkl_catat). Hanya admin.
   Berkas dibaca ulang dan dicocokkan. Penghapusan lewat aksi terpisah. */
const SUMBER = {
  harian: { col: 'observasi', cocok: (d) => d.tipe === 'absen', q: [] },
  pkl: { col: 'pkl_catat', cocok: (d) => d.jenis === 'absen', q: [{ method: 'equal', attribute: 'jenis', values: ['absen'] }] },
  /* absen selfie kelas (js/absen-selfie.js): pkl_catat jenis 'absenkelas'; selfie tetap di Drive, arsip hanya menyimpan penandanya (drive:<id>) */
  selfie: { col: 'pkl_catat', cocok: (d) => d.jenis === 'absenkelas', q: [{ method: 'equal', attribute: 'jenis', values: ['absenkelas'] }] }
};
const SEKOLAH = ['DF', 'MEDINA'];
const kodeSekolah = (v) => { const k = String(v || '').trim().toUpperCase(); return SEKOLAH.includes(k) ? k : ''; };
/* pemilah per sekolah untuk arsip dan hapus. Sekolah ditentukan dari akun siswa; admin yang terikat satu sekolah tidak boleh memproses sekolah lain. */
async function pemilahSekolah(callerId, body, jenis, key, h) {
  const sk = kodeSekolah(body.sekolah);
  if (!sk) throw new h.Fail('Sekolah belum dipilih. Perbarui aplikasi lalu pilih sekolah.', 400);
  const auth = { 'X-Appwrite-Key': key || '' }, akun = [];
  let after = null;
  for (;;) {
    const p = new URLSearchParams();
    [{ method: 'limit', values: [100] }, ...(after ? [{ method: 'cursorAfter', values: [after] }] : [])].forEach((q) => p.append('queries[]', JSON.stringify(q)));
    const L = (await h.aw('/databases/' + encodeURIComponent(process.env.DB_ID || 'tbsm') + '/collections/akun/documents?' + p, auth)).documents || [];
    akun.push(...L);
    if (L.length < 100) break;
    after = L[L.length - 1].$id;
  }
  /* callerId kosong = arsip terjadwal (tanpa pemanggil): tidak ada akun admin yang perlu dicocokkan, semua sekolah diproses bergiliran */
  if (callerId) {
    const email = String((await h.aw('/users/' + encodeURIComponent(callerId), auth)).email || '').toLowerCase();
    const saya = akun.find((a) => email && String(a.email || '').toLowerCase() === email);
    const milik = kodeSekolah(saya && saya.sekolah);
    if (milik && milik !== sk) throw new h.Fail('Akun Anda hanya boleh memproses sekolahnya sendiri.', 403);
  }
  const peta = new Map(akun.map((a) => [a.$id, kodeSekolah(a.sekolah)]));
  return (d) => {
    if (jenis === 'pkl' || jenis === 'selfie') return (peta.get(d.sid) || kodeSekolah(d.sekolah)) === sk;
    let ids = [];
    try { ids = Object.keys(JSON.parse(d.payload || '{}').rows || {}); } catch (e) { return false; }
    /* sesi campuran atau berisi siswa tanpa sekolah tidak diproses */
    return ids.length > 0 && ids.every((i) => peta.get(i) === sk);
  };
}
export function rentang(senin) {
  const t = Date.parse(senin + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(senin) || isNaN(t) || new Date(t).getUTCDay() !== 1) return null;
  return [senin, new Date(t + 6 * 86400000).toISOString().slice(0, 10)];
}
const DB = () => encodeURIComponent(process.env.DB_ID || 'tbsm');
const slug = (x) => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
/* rombel aktif sebuah sekolah: ID siswa -> nama rombel (koleksi akademik, jenis kelas). Hanya untuk mengelompokkan berkas PKL, yang tidak menyimpan rombel. */
async function petaRombel(sk, key, h) {
  const auth = { 'X-Appwrite-Key': key || '' }, docs = [];
  let after = null;
  for (;;) {
    const p = new URLSearchParams();
    [{ method: 'equal', attribute: 'jenis', values: ['kelas'] }, { method: 'limit', values: [100] }, ...(after ? [{ method: 'cursorAfter', values: [after] }] : [])]
      .forEach((q) => p.append('queries[]', JSON.stringify(q)));
    const L = (await h.aw('/databases/' + DB() + '/collections/akademik/documents?' + p, auth)).documents || [];
    docs.push(...L);
    if (L.length < 100) break;
    after = L[L.length - 1].$id;
  }
  const peta = new Map();
  docs.filter((d) => kodeSekolah(d.sekolah) === sk).sort((a, b) => String(a.nama).localeCompare(String(b.nama), 'id', { numeric: true })).forEach((d) => {
    let x; try { x = JSON.parse(d.payload || '{}'); } catch (e) { return; }
    if (x.aktif === false) return;
    (x.anggota || []).forEach((id) => { if (!peta.has(id)) peta.set(id, String(d.nama || x.nama || '')); });
  });
  return peta;
}
/* nama berkas per sekolah dan rombel. Pengelompokan hanya pengaturan letak: pembacaan selalu menggabungkan semua berkas minggu itu menurut ID dokumen. */
export function namaBerkas(jenis, senin, sk, label) {
  return 'arsip-absen_' + jenis + '_' + senin + '_' + sk + '_' + (slug(label) || 'tanpa-rombel') + '.json';
}
function labelRombel(jenis, d, peta) {
  if (jenis === 'pkl' || jenis === 'selfie') return peta.get(d.sid) || '';
  try { const p = JSON.parse(d.payload || '{}'); return p.rn || (p.rb ? String(p.rb) : '') || (d.kelas ? 'kelas-' + d.kelas : ''); } catch (e) { return ''; }
}
/* Pembacaan sumber dibatasi waktu ubah di server ($updatedAt, bukan jam HP): dokumen sebuah minggu pasti diubah pada atau sesudah minggu itu,
   kecuali sesi yang dibuat lebih dari 7 hari lebih awal dari tanggalnya. Tanpa batas atas, jadi koreksi yang dilakukan belakangan tetap terbaca.
   Appwrite menghitung tiap dokumen yang dibaca, jadi ini mencegah pembacaan seluruh riwayat setiap kali arsip dijalankan.
   Bila Appwrite menolak kueri (400), dipakai pembacaan penuh seperti sebelumnya; galat lain tidak ditelan. */
const MARGIN_HARI = 7;
async function bacaSumber(s, r, auth, h) {
  const dasar = '/databases/' + DB() + '/collections/' + s.col + '/documents?';
  const baca = async (tambahan) => {
    const hasil = [];
    let after = null;
    for (;;) {
      const p = new URLSearchParams();
      [...s.q, ...tambahan, { method: 'limit', values: [100] }, ...(after ? [{ method: 'cursorAfter', values: [after] }] : [])]
        .forEach((q) => p.append('queries[]', JSON.stringify(q)));
      const L = (await h.aw(dasar + p, auth)).documents || [];
      hasil.push(...L);
      if (L.length < 100) return { hasil, dibaca: hasil.length };
      after = L[L.length - 1].$id;
    }
  };
  const sejak = new Date(Date.parse(r[0] + 'T00:00:00Z') - MARGIN_HARI * 86400000).toISOString();
  try {
    return { ...(await baca([{ method: 'greaterThanEqual', attribute: '$updatedAt', values: [sejak] }])), penyaring: 'tanggal' };
  } catch (e) {
    if (!/\(400\)/.test(String(e && e.message))) throw e;
    return { ...(await baca([])), penyaring: 'penuh' };
  }
}
const kosong = (d) => { try { return !Object.keys(JSON.parse(d.payload || '{}').rows || {}).length; } catch (e) { return false; } };
/* isian terkunci (absen_kelas) satu minggu; koleksi boleh belum ada */
async function bacaKunci(r, auth, h) {
  try { return (await bacaSumber({ col: 'absen_kelas', q: [] }, r, auth, h)).hasil; }
  catch (e) { if (/\(404\): Collection/.test(e.message)) return []; throw e; }
}
export async function arsipHarianMinggu(minggu, h) {
  const tok = await h.accessToken();
  return cariArsip(minggu, tok, await h.folderId(tok), h, 'harian');
}
/* apa saja yang masih tersimpan di Appwrite dari minggu yang sudah selesai (admin, satu sekolah) */
export async function arsipDaftar(callerId, body, key, h) {
  if (!(await peran(callerId, key, h)).includes('admin')) throw new h.Fail('Hanya admin.', 403);
  const auth = { 'X-Appwrite-Key': key }, hari = new Date(Date.now() + 7 * 3600000);
  const senin = new Date(Date.parse(hari.toISOString().slice(0, 10)) - ((hari.getUTCDay() + 6) % 7) * 86400000).toISOString().slice(0, 10);
  const hitung = new Map();
  for (const jenis of Object.keys(SUMBER)) {
    const punya = await pemilahSekolah(callerId, body, jenis, key, h), peta = new Map();
    for (const col of jenis === 'harian' ? ['observasi', 'absen_kelas'] : [SUMBER[jenis].col]) {
      let after = null;
      for (;;) {
        const p = new URLSearchParams();
        [...SUMBER[jenis].q, { method: 'limit', values: [100] }, ...(after ? [{ method: 'cursorAfter', values: [after] }] : [])].forEach((q) => p.append('queries[]', JSON.stringify(q)));
        const L = (await h.aw('/databases/' + DB() + '/collections/' + col + '/documents?' + p, auth)
          .catch((e) => { if (col === 'absen_kelas' && /\(404\): Collection/.test(e.message)) return {}; throw e; })).documents || [];
        L.forEach((d) => peta.set(d.$id, d));
        if (L.length < 100) break;
        after = L[L.length - 1].$id;
      }
    }
    peta.forEach((d) => {
      const t = Date.parse(String(d.tanggal || '').slice(0, 10) + 'T00:00:00Z');
      if (isNaN(t) || !SUMBER[jenis].cocok(d) || !punya(d)) return;
      const m = new Date(t - ((new Date(t).getUTCDay() + 6) % 7) * 86400000).toISOString().slice(0, 10);
      if (m >= senin) return;
      const k = m + '|' + jenis;
      hitung.set(k, (hitung.get(k) || 0) + 1);
    });
  }
  return { ok: true, daftar: [...hitung].map(([k, jumlah]) => ({ minggu: k.split('|')[0], jenis: k.split('|')[1], jumlah })).sort((a, b) => a.minggu.localeCompare(b.minggu)) };
}
export async function arsipAbsen(callerId, body, auth, key, h) {
  const { aw, accessToken, folderId, Fail } = h;
  const s = SUMBER[body.jenis], r = rentang(String(body.minggu || ''));
  if (!s || !r) throw new Fail('Permintaan tidak valid (jenis atau tanggal Senin).', 400);
  const u = await aw('/users/' + encodeURIComponent(callerId), { 'X-Appwrite-Key': key || '' });
  if (!(u.labels || []).includes('admin')) throw new Fail('Hanya admin yang boleh mengarsipkan.', 403);
  if (r[1] >= new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10)) throw new Fail('Minggu ini belum selesai.', 400);
  const punya = await pemilahSekolah(callerId, body, body.jenis, key, h), sk = kodeSekolah(body.sekolah);
  return arsipInti(body.jenis, r, sk, punya, auth, key, h);
}
/* inti arsip satu minggu satu sekolah (dipakai tombol admin dan arsip terjadwal). Tidak menghapus apa pun dari Appwrite. */
async function arsipInti(jenis, r, sk, punya, auth, key, h) {
  const { accessToken, folderId } = h, s = SUMBER[jenis], body = { jenis };
  const docs = [], { hasil, dibaca, penyaring } = await bacaSumber(s, r, auth, h);
  const peta0 = new Map(hasil.map((d) => [d.$id, d])), kunci = new Set(), tanda = [];
  if (jenis === 'harian') (await bacaKunci(r, auth, h)).forEach((d) => { peta0.set(d.$id, d); kunci.add(d.$id); });
  peta0.forEach((d) => { const t = String(d.tanggal || '').slice(0, 10); if (!s.cocok(d) || t < r[0] || t > r[1]) return; if (kunci.has(d.$id) && kosong(d)) tanda.push(d); else if (punya(d)) docs.push(d); });
  if (!docs.length && !tanda.length) return { ok: true, jumlah: 0, dibaca, penyaring };
  const rombel = (body.jenis === 'pkl' || body.jenis === 'selfie') ? await petaRombel(sk, key, h) : null;
  const grup = new Map();
  docs.forEach((d) => {
    const label = labelRombel(body.jenis, d, rombel), nama = namaBerkas(body.jenis, r[0], sk, label);
    if (!grup.has(nama)) grup.set(nama, { label: label || 'tanpa rombel', docs: [] });
    grup.get(nama).docs.push(d);
  });
  /* sesi yang dihapus: salinan lamanya di arsip ikut dikosongkan */
  tanda.forEach((d) => { const label = labelRombel(jenis, d, rombel), nama = namaBerkas(jenis, r[0], sk, label); if (!grup.has(nama)) grup.set(nama, { label: label || 'tanpa rombel', docs: [] }); });
  const tok = await accessToken(), parent = await folderId(tok);
  /* berkas rombel ditulis bersamaan (maks. 4) agar tidak melewati batas waktu fungsi; tiap berkas bebas dan idempoten, jadi galat sebagian aman diulang */
  const tulis = await paralel([...grup], ([nama, g]) => tulisArsip(nama, g.docs, { jenis: body.jenis, r, sk, label: g.label, tok, parent, h, kunci, tanda }), 4);
  const berkas = [...grup].map(([nama, g], i) => ({ nama, rombel: g.label, jumlah: g.docs.length, fileId: tulis[i].fileId }));
  const total = tulis.reduce((a, w) => a + w.total, 0);
  return { ok: true, jumlah: docs.length, total, berkas: berkas.length, daftar: berkas, dibaca, penyaring };
}
/* Arsip mingguan otomatis: dipanggil dari jadwal (cron) fungsi ini, bukan dari pengguna. Mengarsipkan dua minggu terakhir yang sudah selesai
   (minggu sebelumnya ikut diulang karena absen yang tersinkron terlambat), untuk semua sekolah. Jenis dari variabel ARSIP_OTOMATIS_JENIS
   (bawaan 'selfie'; boleh 'selfie,pkl,harian'). Hanya menulis ke Drive, TIDAK menghapus dari Appwrite (penghapusan tetap tombol admin).
   Berkas bersifat idempoten (digabung menurut ID dan dibaca ulang). Dibatasi sekali per 6 jam per instans agar panggilan berulang tidak berat. */
let TERAKHIR_OTOMATIS = 0;
export function aturUlangArsipOtomatis() { TERAKHIR_OTOMATIS = 0; }
export async function arsipOtomatis(key, h, sekarang = Date.now()) {
  if (!key) throw new h.Fail('Izin fungsi belum lengkap (users.read dan documents.read).', 500);
  if (sekarang - TERAKHIR_OTOMATIS < 6 * 3600e3) return { ok: true, dilewati: 'sudah dijalankan kurang dari 6 jam lalu' };
  TERAKHIR_OTOMATIS = sekarang;
  const jenisList = String(process.env.ARSIP_OTOMATIS_JENIS || 'selfie').split(',').map((x) => x.trim()).filter((x) => SUMBER[x]);
  const hariIni = new Date(sekarang + 7 * 3600000).toISOString().slice(0, 10), t = Date.parse(hariIni + 'T00:00:00Z');
  const seninIni = new Date(t - ((new Date(t).getUTCDay() + 6) % 7) * 86400000);
  const minggu = [7, 14].map((n) => new Date(seninIni.getTime() - n * 86400000).toISOString().slice(0, 10));
  const auth = { 'X-Appwrite-Key': key }, hasil = [];
  for (const jenis of jenisList) {
    for (const sk of SEKOLAH) {
      let punya;
      try { punya = await pemilahSekolah(null, { sekolah: sk }, jenis, key, h); } catch (e) { hasil.push({ jenis, sekolah: sk, galat: String(e && e.message) }); continue; }
      for (const m of minggu) {
        try { const r = await arsipInti(jenis, rentang(m), sk, punya, auth, key, h); hasil.push({ jenis, sekolah: sk, minggu: m, jumlah: r.jumlah, berkas: r.berkas || 0 }); }
        catch (e) { hasil.push({ jenis, sekolah: sk, minggu: m, galat: String(e && e.message) }); }
      }
    }
  }
  return { ok: !hasil.some((x) => x.galat), hasil };
}
/* satu berkas: arsip lama berkas yang sama digabung menurut ID (dokumen yang pernah diarsipkan tidak hilang), ditulis, lalu dibaca ulang dan dicocokkan */
async function tulisArsip(nama, docs, c) {
  const { gfetch, Fail } = c.h, { tok, parent } = c;
  const q = encodeURIComponent("name='" + nama + "' and '" + parent + "' in parents and trashed=false");
  const cari = await gfetch('https://www.googleapis.com/drive/v3/files?q=' + q + '&fields=files(id)', {}, tok);
  if (!cari.ok) throw new Fail('Gagal memeriksa arsip di Drive (' + cari.status + ').', 502);
  let id = (((await cari.json()).files || [])[0] || {}).id;
  if (!id && !docs.length) return { fileId: null, total: 0 };
  const unduh = async () => {
    const x = await gfetch('https://www.googleapis.com/drive/v3/files/' + id + '?alt=media', {}, tok);
    if (!x.ok) throw new Fail('Arsip tidak bisa dibaca (' + x.status + ').', 502);
    return x.text();
  };
  const peta = new Map();
  if (id) JSON.parse(await unduh()).dokumen.forEach((d) => peta.set(d.$id, d));
  docs.forEach((d) => peta.set(d.$id, c.kunci && c.kunci.has(d.$id) ? d : gabung(peta.get(d.$id), d)));
  (c.tanda || []).forEach((d) => { if (peta.has(d.$id)) peta.set(d.$id, d); });
  const isi = JSON.stringify({ v: 1, jenis: c.jenis, dari: c.r[0], sampai: c.r[1], sekolah: c.sk, rombel: c.label, dibuat: new Date().toISOString(), dokumen: [...peta.values()] });
  if (!id) {
    const m = await gfetch('https://www.googleapis.com/drive/v3/files?fields=id', { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: nama, parents: [parent], mimeType: 'application/json', appProperties: { kind: 'arsip-absen' } }) }, tok);
    id = (await m.json().catch(() => ({}))).id;
    if (!m.ok || !id) throw new Fail('Gagal membuat berkas arsip (' + m.status + ').', 502);
  }
  const w = await gfetch('https://www.googleapis.com/upload/drive/v3/files/' + id + '?uploadType=media', { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: isi }, tok);
  if (!w.ok) throw new Fail('Gagal menulis arsip (' + w.status + ').', 502);
  if ((await unduh()) !== isi) throw new Fail('Verifikasi arsip gagal: isi di Drive tidak sama.', 502);
  return { fileId: id, total: peta.size };
}

/* sesi yang dibuat ulang setelah dihapus (ID sama, waktu buat beda) digabung per siswa agar isi arsip lama tidak tertimpa */
export function gabung(lama, baru) {
  if (!lama || !lama.$createdAt || lama.$createdAt === baru.$createdAt) return baru;
  const a = JSON.parse(lama.payload || '{}'), b = JSON.parse(baru.payload || '{}');
  const rows = { ...a.rows, ...b.rows };
  return { ...baru, payload: JSON.stringify({ ...a, ...b, rows }), skor: Object.values(rows).filter((x) => x.s === 'H').length };
}
/* Semua berkas arsip sebuah jenis: berkas lama (arsip-absen_<jenis>_<Senin>.json) dan berkas per rombel (..._<Senin>_<sekolah>_<rombel>.json).
   Daftar diambil lewat penanda appProperties atau awalan nama, lalu disaring ketat menurut nama di sini. */
const NAMA_RE = /^arsip-absen_(harian|pkl|selfie)_(\d{4}-\d{2}-\d{2})(?:_(.+))?\.json$/;
async function daftarBerkas(jenis, tok, parent, h) {
  const dasar = "'" + parent + "' in parents and trashed=false and ";
  /* kueri utama (penanda appProperties) wajib berhasil; kueri awalan nama hanya tambahan untuk berkas yang dibuat tanpa penanda */
  const [utama, nama] = await Promise.all([
    halamanBerkas(dasar + "appProperties has { key='kind' and value='arsip-absen' }", tok, h, true),
    halamanBerkas(dasar + "name contains 'arsip-absen_'", tok, h, false),
  ]);
  const unik = new Map();
  [...utama, ...nama].forEach((f) => { const m = NAMA_RE.exec(String(f.name)); if (m && m[1] === jenis) unik.set(f.id, { id: f.id, name: f.name, minggu: m[2] }); });
  return [...unik.values()];
}
async function halamanBerkas(kueri, tok, h, wajib) {
  const out = [], q = encodeURIComponent(kueri);
  let pt = '';
  try {
    for (let i = 0; i < 20; i++) {
      const c = await h.gfetch('https://www.googleapis.com/drive/v3/files?q=' + q + '&fields=files(id,name),nextPageToken&pageSize=1000' + (pt ? '&pageToken=' + encodeURIComponent(pt) : ''), {}, tok);
      if (!c.ok) throw new h.Fail('Gagal memeriksa arsip di Drive (' + c.status + ').', 502);
      const j = await c.json();
      out.push(...(j.files || []));
      pt = j.nextPageToken || '';
      if (!pt) return out;
    }
    throw new h.Fail('Daftar berkas arsip terlalu banyak; pembacaan perlu diperluas.', 500);
  } catch (e) { if (wajib) throw e; return []; }
}
/* gabungan beberapa berkas: satu dokumen per ID. Sesi dibuat ulang (waktu buat beda) digabung per siswa; selain itu yang $updatedAt-nya lebih baru menang. */
export function pilih(a, b) {
  if (!a) return b;
  if (a.$createdAt && b.$createdAt && a.$createdAt !== b.$createdAt) {
    const [lama, baru] = a.$createdAt < b.$createdAt ? [a, b] : [b, a];
    return a.tipe === 'absen' && b.tipe === 'absen' ? gabung(lama, baru) : baru;
  }
  return String(b.$updatedAt || '') >= String(a.$updatedAt || '') ? b : a;
}
export function satukan(daftar) {
  const peta = new Map();
  daftar.forEach((L) => (L || []).forEach((d) => peta.set(d.$id, pilih(peta.get(d.$id), d))));
  return [...peta.values()];
}
async function paralel(item, fn, n) {
  const out = new Array(item.length);
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, item.length) }, async () => { while (i < item.length) { const k = i++; out[k] = await fn(item[k]); } }));
  return out;
}
async function unduhBerkas(f, tok, h) {
  const x = await h.gfetch('https://www.googleapis.com/drive/v3/files/' + f.id + '?alt=media', {}, tok);
  if (!x.ok) throw new h.Fail('Arsip tidak bisa dibaca (' + x.status + ').', 502);
  return JSON.parse(await x.text()).dokumen;
}
/* null bila minggu itu belum punya berkas arsip sama sekali */
async function cariArsip(minggu, tok, parent, h, jenis = 'harian', daftar) {
  const F = (daftar || await daftarBerkas(jenis, tok, parent, h)).filter((f) => f.minggu === minggu);
  if (!F.length) return null;
  return satukan(await paralel(F, (f) => unduhBerkas(f, tok, h), 6));
}
async function peran(callerId, key, h) {
  return (await h.aw('/users/' + encodeURIComponent(callerId), { 'X-Appwrite-Key': key || '' })).labels || [];
}
/* sama dengan hak absenBaca di akun-admin: admin semua; pengisi sesinya; wali Kehadiran rombelnya; Hubin Kehadiran siswa PKL */
export async function bacaArsip(callerId, body, key, h) {
  const L = await peran(callerId, key, h), adm = L.includes('admin');
  const auth = { 'X-Appwrite-Key': key || '' };
  const daftarDok = async (col, qs) => {
    const p = new URLSearchParams();
    qs.concat({ method: 'limit', values: [500] }).forEach((q) => p.append('queries[]', JSON.stringify(q)));
    return (await h.aw('/databases/' + DB() + '/collections/' + col + '/documents?' + p, auth)).documents || [];
  };
  const json = (d) => { try { return JSON.parse(d.payload || '{}') || {}; } catch (e) { return {}; } };
  let saya = '', peranApp = [], rombel = new Set(), pkl = [];
  if (!adm) {
    saya = await akunSaya(callerId, key, h).catch(() => callerId);
    peranApp = String((await daftarDok('akun', [{ method: 'equal', attribute: '$id', values: [saya] }]))[0]?.peran || '').split(/[,\s]+/);
    if (!L.includes('guru') && !peranApp.includes('hubin')) throw new h.Fail('Hanya guru atau admin.', 403);
    rombel = new Set((await daftarDok('akademik', [{ method: 'equal', attribute: 'jenis', values: ['kelas'] }])).filter((k) => json(k).waliId === saya).map((k) => k.$id));
    if (peranApp.includes('hubin')) pkl = (await daftarDok('pkl_tugas', [{ method: 'equal', attribute: 'jenis', values: ['tugas'] }])).map((x) => ({ ...json(x), sid: x.sid }));
  }
  const saring = (d) => {
    if (adm || d.pengamatId === saya || d.pengamatId === callerId) return d;
    if (d.kategori !== 'hadir') return null;
    const p = json(d);
    if (rombel.has(String(p.rb || ''))) return d;
    const rows = {};
    for (const s in p.rows || {}) if (pkl.some((x) => x.sid === s && x.status !== 'dibatalkan' && (x.mulai ? d.tanggal >= x.mulai : x.status === 'aktif') && (x.selesai ? d.tanggal <= x.selesai : x.status === 'aktif'))) rows[s] = p.rows[s];
    return Object.keys(rows).length ? { ...d, payload: JSON.stringify({ ...p, rows }) } : null;
  };
  const m = (Array.isArray(body.minggu) ? body.minggu : []).slice(0, 6).filter((x) => rentang(String(x)));
  const tok = await h.accessToken(), parent = await h.folderId(tok), dokumen = [], daftar = await daftarBerkas('harian', tok, parent, h);
  for (const w of m) ((await cariArsip(w, tok, parent, h, 'harian', daftar)) || []).forEach((d) => { const x = saring(d); if (x) dokumen.push(x); });
  return { ok: true, dokumen };
}
/* hapus hanya dokumen yang sudah ada di arsip dan tidak berubah sejak diarsipkan; dibatasi per panggilan agar tidak melewati batas waktu.
   Keberadaan dokumen selalu diperiksa dengan kunci fungsi (bukan token admin): token yang tidak boleh membaca dokumen juga mendapat 404,
   jadi 404 dari token tidak membuktikan dokumennya hilang. Setiap penghapusan dibuktikan dengan membaca ulang (harus 404).
   Hasil: dihapus = terhapus pada panggilan ini; sudah = sudah tidak ada sebelumnya; gagal = masih ada setelah dihapus; berubah = dilewati. */
/* Appwrite membatasi laju permintaan (429) bila puluhan dokumen dihapus beruntun; 502/503/504 juga sementara. Coba ulang dengan jeda bertahap dalam anggaran waktu satu panggilan. */
const SEMENTARA = /\((429|502|503|504)\)/;
async function coba(fn, anggaran, tunda) {
  for (let i = 0; ; i++) {
    try { return await fn(); } catch (e) {
      if (!SEMENTARA.test(String((e && e.message) || e)) || i >= 4 || anggaran.sisa < 500) throw e;
      const w = Math.min(anggaran.sisa, 800 * 2 ** i);
      anggaran.sisa -= w; await tunda(w);
    }
  }
}
export async function hapusArsip(callerId, body, auth, key, h) {
  if (!key) throw new h.Fail('Izin fungsi belum lengkap (users.read dan documents.read).', 500);
  if (!(await peran(callerId, key, h)).includes('admin')) throw new h.Fail('Hanya admin yang boleh menghapus.', 403);
  const jenis = body.jenis === 'pkl' || body.jenis === 'selfie' ? body.jenis : 'harian', s = SUMBER[jenis];
  if (!rentang(String(body.minggu || ''))) throw new h.Fail('Tanggal Senin tidak valid.', 400);
  const tok = await h.accessToken(), L = await cariArsip(body.minggu, tok, await h.folderId(tok), h, jenis);
  if (!L) throw new h.Fail('Minggu ini belum diarsipkan.', 400);
  const punya = await pemilahSekolah(callerId, body, jenis, key, h), milik = L.filter(punya);
  const kunci = { 'X-Appwrite-Key': key };
  const tunda = h.tunda || ((ms) => new Promise((r) => setTimeout(r, ms))), jeda = h.jeda == null ? 150 : h.jeda, anggaran = { sisa: 15000 };
  const mulai = Math.max(0, Number(body.mulai) || 0), akhir = Math.min(milik.length, mulai + 20), dihapus = [], sudah = [];
  let berubah = 0, gagal = 0, tertahan = false, i = mulai;
  for (; i < akhir; i++) {
    const d = milik[i];
    const path = '/databases/' + encodeURIComponent(process.env.DB_ID || 'tbsm') + '/collections/' + s.col + '/documents/' + encodeURIComponent(d.$id);
    const ambil = async (p) => { try { return await coba(() => h.aw(p, kunci), anggaran, tunda); } catch (e) { if (/\(404\)/.test(e.message)) return null; throw e; } };
    try {
      const pk = path.replace('/collections/observasi/', '/collections/absen_kelas/');
      const baru = jenis === 'harian' ? await ambil(pk) : null, now = await ambil(path);
      if (!baru && !now) { sudah.push(d.$id); continue; }
      const acuan = baru || now;
      if (!s.cocok(acuan) || acuan.$updatedAt !== d.$updatedAt) { berubah++; continue; }
      if (now) await coba(() => h.hapusDok(path, auth), anggaran, tunda);
      /* absen_kelas tidak memberi izin hapus ke pengguna: dihapus dengan kunci fungsi */
      if (baru) await coba(() => h.hapusDok(pk, kunci), anggaran, tunda);
      if (await ambil(path) || (baru && await ambil(pk))) { gagal++; continue; }
      dihapus.push(d.$id);
      if (jeda) await tunda(jeda);
    } catch (e) {
      /* tetap dibatasi sesudah percobaan ulang: hentikan di dokumen ini, laporkan yang sudah terhapus, klien melanjutkan dari sini setelah menunggu */
      if (SEMENTARA.test(String((e && e.message) || e))) { tertahan = true; break; }
      throw e;
    }
  }
  const lanjut = tertahan ? i : akhir < milik.length ? akhir : null;
  return { ok: true, ids: [...dihapus, ...sudah], dihapus: dihapus.length, sudah: sudah.length, berubah, gagal, lanjut, ...(tertahan ? { tertahan: true, tunggu: 8000 } : {}) };
}

/* Kehadiran milik pemanggil saja. Identitas dari sesi login (email -> dokumen akun); isian dari aplikasi tidak dipercaya. */
/* sama dengan BATAS di js/kunci-absen.js */
const BATAS_LAMA = Date.parse('2027-01-10T17:00:00Z');
export async function absenSaya(callerId, body, key, h) {
  const r = rentang(String(body.minggu || ''));
  if (!r) throw new h.Fail('Tanggal Senin tidak valid.', 400);
  if (!key) throw new h.Fail('Izin fungsi belum lengkap (users.read dan documents.read).', 500);
  const auth = { 'X-Appwrite-Key': key }, db = '/databases/' + encodeURIComponent(process.env.DB_ID || 'tbsm') + '/collections/';
  const daftar = async (col, qs) => {
    const p = new URLSearchParams();
    qs.forEach((q) => p.append('queries[]', JSON.stringify(q)));
    return (await h.aw(db + col + '/documents?' + p, auth)).documents || [];
  };
  const email = String((await h.aw('/users/' + encodeURIComponent(callerId), auth)).email || '').toLowerCase();
  const akun = email && (await daftar('akun', [{ method: 'equal', attribute: 'email', values: [email] }, { method: 'limit', values: [1] }]))[0];
  if (!akun || akun.aktif === false) throw new h.Fail('Akun siswa tidak ditemukan.', 403);
  const peta = new Map(), tok = await h.accessToken();
  ((await cariArsip(r[0], tok, await h.folderId(tok), h)) || []).forEach((d) => peta.set(d.$id, d));
  /* ts = waktu ubah terakhir (berindeks), jadi sesi minggu ini pasti ber-ts sesudah Senin dikurangi satu hari */
  for (const col of ['observasi', 'absen_kelas']) {
  let after = null;
  for (;;) {
    const L = await daftar(col, [{ method: 'greaterThanEqual', attribute: 'ts', values: [Date.parse(r[0] + 'T00:00:00Z') - 86400000] },
      { method: 'limit', values: [100] }, ...(after ? [{ method: 'cursorAfter', values: [after] }] : [])])
      .catch((e) => { if (col === 'absen_kelas' && /\(404\): Collection/.test(e.message)) return []; throw e; });
    L.forEach((d) => { if (d.tipe !== 'absen' || d.tanggal < r[0] || d.tanggal > r[1] || (col === 'observasi' && Date.parse(d.$createdAt) >= BATAS_LAMA)) return;
      /* koleksi terkunci menggantikan, termasuk penanda hapus */
      peta.set(d.$id, col === 'absen_kelas' ? d : gabung(peta.get(d.$id), d)); });
    if (L.length < 100) break;
    after = L[L.length - 1].$id;
  }
  }
  const sesi = [];
  peta.forEach((d) => {
    let x;
    try { x = JSON.parse(d.payload || '{}').rows[akun.$id]; } catch (e) { return; }
    if (x) sesi.push({ tanggal: d.tanggal, status: x.s, mapel: d.mapel, guru: d.guru });
  });
  sesi.sort((a, b) => a.tanggal.localeCompare(b.tanggal));
  return { ok: true, sesi };
}

async function akunSaya(callerId, key, h) {
  const auth = { 'X-Appwrite-Key': key || '' };
  const email = String((await h.aw('/users/' + encodeURIComponent(callerId), auth)).email || '').toLowerCase();
  const p = new URLSearchParams();
  [{ method: 'equal', attribute: 'email', values: [email] }, { method: 'limit', values: [1] }].forEach((q) => p.append('queries[]', JSON.stringify(q)));
  const a = email && ((await h.aw('/databases/' + encodeURIComponent(process.env.DB_ID || 'tbsm') + '/collections/akun/documents?' + p, auth)).documents || [])[0];
  if (!a || a.aktif === false) throw new h.Fail('Akun tidak ditemukan.', 403);
  return a.$id;
}
const uji = (d) => { try { return !!JSON.parse(d.payload || '{}').uji; } catch (e) { return false; } };
/* semua arsip PKL, lima minggu per panggilan (semua berkas rombel satu minggu dalam satu panggilan, jadi dokumen ganda antarberkas tersaring di sini).
   Guru/admin menerima semua; selain itu hanya miliknya. Data uji tidak dikirim. */
export async function bacaArsipPkl(callerId, body, key, h) {
  const L = await peran(callerId, key, h), staf = L.includes('admin') || L.includes('guru');
  const sid = staf ? null : await akunSaya(callerId, key, h);
  const tok = await h.accessToken(), parent = await h.folderId(tok), daftar = await daftarBerkas('pkl', tok, parent, h);
  const minggu = [...new Set(daftar.map((f) => f.minggu))].sort(), mulai = Math.max(0, Number(body.mulai) || 0), dokumen = [];
  for (const w of minggu.slice(mulai, mulai + 5)) ((await cariArsip(w, tok, parent, h, 'pkl', daftar)) || []).forEach((d) => { if (!uji(d) && (staf || d.sid === sid)) dokumen.push(d); });
  return { ok: true, dokumen, lanjut: mulai + 5 < minggu.length ? mulai + 5 : null };
}
const idFoto = (d) => { try { const m = /^drive:([A-Za-z0-9_-]+)$/.exec(JSON.parse(d.payload || '{}').foto || ''); return m ? m[1] : ''; } catch (e) { return ''; } };
/* hanya gambar unggahan aplikasi di folder aplikasi (bukan soal, surat, atau berkas arsip). Dihapus permanen. */
async function hapusSelfie(fid, parent, tok, h) {
  const url = 'https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(fid);
  const r = await h.gfetch(url + '?fields=mimeType,parents,appProperties', {}, tok);
  if (r.status === 404) return false;
  if (!r.ok) throw new h.Fail('Foto tidak bisa diperiksa (' + r.status + ').', 502);
  const m = await r.json(), ap = m.appProperties || {};
  if (!String(m.mimeType).startsWith('image/') || !(m.parents || []).includes(parent) || !ap.uid || ap.kind) return false;
  const x = await h.gfetch(url, { method: 'DELETE' }, tok);
  if (!x.ok && x.status !== 404) throw new h.Fail('Gagal menghapus foto (' + x.status + ').', 502);
  return true;
}
/* hapus SATU absen PKL dari Appwrite (bila masih ada) dan dari semua berkas arsip minggunya. Hanya admin, hanya sekolahnya. */
export async function hapusDokArsipPkl(callerId, body, auth, key, h) {
  if (!key || !(await peran(callerId, key, h)).includes('admin')) throw new h.Fail('Hanya admin yang boleh menghapus.', 403);
  const id = String(body.id || ''), t = Date.parse(String(body.tanggal || '') + 'T00:00:00Z');
  if (!/^[A-Za-z0-9_.-]{1,36}$/.test(id) || isNaN(t)) throw new h.Fail('Permintaan tidak valid.', 400);
  const senin = new Date(t - ((new Date(t).getUTCDay() + 6) % 7) * 86400000).toISOString().slice(0, 10);
  /* jenis 'selfie' = absen selfie kelas; selain itu absen PKL */
  const jenis = body.jenis === 'selfie' ? 'selfie' : 'pkl';
  const tok = await h.accessToken(), parent = await h.folderId(tok);
  const berkas = (await daftarBerkas(jenis, tok, parent, h)).filter((f) => f.minggu === senin);
  const punya = await pemilahSekolah(callerId, body, jenis, key, h), isi = [];
  /* semua berkas dibaca dan diperiksa dulu, baru ada yang diubah */
  for (const f of berkas) {
    const x = await h.gfetch('https://www.googleapis.com/drive/v3/files/' + f.id + '?alt=media', {}, tok);
    if (!x.ok) throw new h.Fail('Arsip tidak bisa dibaca (' + x.status + ').', 502);
    const j = JSON.parse(await x.text()), d = (j.dokumen || []).find((y) => y.$id === id);
    if (!d) continue;
    if (!punya(d)) throw new h.Fail('Data ini milik sekolah lain.', 403);
    isi.push({ f, j });
  }
  const path = '/databases/' + encodeURIComponent(process.env.DB_ID || 'tbsm') + '/collections/pkl_catat/documents/' + encodeURIComponent(id);
  let hidup = null;
  try { hidup = await h.aw(path, { 'X-Appwrite-Key': key }); } catch (e) { if (!/\b404\b/.test(String(e && e.message))) throw e; }
  if (hidup && (!SUMBER[jenis].cocok(hidup) || !punya(hidup))) throw new h.Fail('Hanya absen sekolah sendiri yang boleh dihapus di sini.', 403);
  /* selfie dihapus lebih dulu: bila gagal, catatannya masih ada sehingga bisa diulang */
  const semua = isi.map(({ j }) => j.dokumen.find((y) => y.$id === id)).concat(hidup ? [hidup] : []);
  let foto = 0;
  /* foto ikut dihapus, kecuali masih dipakai catatan lain (salinan ganda bisa menunjuk berkas yang sama) */
  const dipakai = new Set();
  const acuan = semua[0];
  if (jenis === 'selfie' && acuan) {
    isi.forEach(({ j }) => j.dokumen.forEach((d) => { if (d.$id !== id) dipakai.add(idFoto(d)); }));
    const p = new URLSearchParams();
    [{ method: 'equal', attribute: 'jenis', values: ['absenkelas'] }, { method: 'equal', attribute: 'tanggal', values: [String(body.tanggal)] }, { method: 'limit', values: [5000] }]
      .forEach((q) => p.append('queries[]', JSON.stringify(q)));
    const L = (await h.aw('/databases/' + DB() + '/collections/pkl_catat/documents?' + p, { 'X-Appwrite-Key': key })).documents || [];
    L.forEach((d) => { if (d.$id !== id) dipakai.add(idFoto(d)); });
  }
  for (const fid of new Set(semua.map(idFoto).filter(Boolean))) if (!dipakai.has(fid) && await hapusSelfie(fid, parent, tok, h)) foto++;
  await h.hapusDok(path, auth);
  let masih = true;
  try { await h.aw(path, { 'X-Appwrite-Key': key }); } catch (e) { if (!/\b404\b/.test(String(e && e.message))) throw e; masih = false; }
  if (masih) throw new h.Fail('Data masih ada di Appwrite, arsip tidak diubah.', 502);
  for (const { f, j } of isi) {
    j.dokumen = j.dokumen.filter((y) => y.$id !== id);
    const w = await h.gfetch('https://www.googleapis.com/upload/drive/v3/files/' + f.id + '?uploadType=media', { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify(j) }, tok);
    if (!w.ok) throw new h.Fail('Gagal menulis arsip (' + w.status + ').', 502);
  }
  return { ok: true, id, jenis, berkas: isi.length, foto };
}

/* dokumen absen PKL yang sudah dihapus dari Appwrite, untuk membuka selfie. Hak: guru/admin atau pemilik. */
export async function dokPklArsip(callerId, docId, tanggal, key, h) {
  const t = Date.parse(tanggal + 'T00:00:00Z');
  if (isNaN(t)) throw new h.Fail('Foto tidak ditemukan.', 404);
  const senin = new Date(t - ((new Date(t).getUTCDay() + 6) % 7) * 86400000).toISOString().slice(0, 10);
  const tok = await h.accessToken(), L = await cariArsip(senin, tok, await h.folderId(tok), h, 'pkl');
  const d = (L || []).find((x) => x.$id === docId);
  if (!d) throw new h.Fail('Foto tidak ditemukan atau Anda tidak berhak melihatnya.', 404);
  const R = await peran(callerId, key, h);
  if (!R.includes('admin') && !R.includes('guru') && !(d.$permissions || []).includes('read("user:' + callerId + '")')) throw new h.Fail('Tidak berhak melihat foto ini.', 403);
  return d;
}

/* ---- absen selfie kelas: dipakai laporan orangtua (tanpa login) dan lembar guru ---- */
/* dokumen satu minggu dari Drive; null bila minggu itu belum punya arsip */
export async function arsipSelfieMinggu(minggu, h) {
  const tok = await h.accessToken(), parent = await h.folderId(tok);
  return cariArsip(minggu, tok, parent, h, 'selfie');
}
/* semua arsip selfie kelas, lima minggu per panggilan, hanya guru/admin (lembar guru menggabungkannya ke rekap) */
export async function bacaArsipSelfie(callerId, body, key, h) {
  const L = await peran(callerId, key, h);
  if (!L.includes('admin') && !L.includes('guru')) throw new h.Fail('Hanya guru atau admin.', 403);
  const tok = await h.accessToken(), parent = await h.folderId(tok), daftar = await daftarBerkas('selfie', tok, parent, h);
  const minggu = [...new Set(daftar.map((f) => f.minggu))].sort(), mulai = Math.max(0, Number(body.mulai) || 0), dokumen = [];
  for (const w of minggu.slice(mulai, mulai + 5)) ((await cariArsip(w, tok, parent, h, 'selfie', daftar)) || []).forEach((d) => dokumen.push(d));
  return { ok: true, dokumen, lanjut: mulai + 5 < minggu.length ? mulai + 5 : null };
}
