/* Appwrite Function "akun-admin": admin mengatur sandi akun login dari aplikasi.
   Runtime Node.js 18+ . Scope API key: users.read, users.write. Execute access: Users (semua yang login),
   tetapi fungsi ini hanya melayani pemanggil berlabel "admin". Aksi admin: setlabel, hapusLogin, setpw. */
import { Client, Users, Databases, ID, Query } from 'node-appwrite';
import { cbtHandle, CBT_AKSI } from './cbt.js';   /* salinan functions/cbt/src/main.js, dibuat oleh tools/gabung-cbt.mjs (paket gratis: maks 2 fungsi) */
import { maHandle, MA_AKSI } from './modul-ajar.js';   /* modul ajar guru di Neon; berkas mandiri, tidak ikut tertimpa gabung-cbt */
import { nilaiSimpan } from './nilai.js';
import { absenSimpan, absenHapus, absenBaca } from './absen.js';
import { lkpdIzin } from './lkpd-izin.js';

export default async ({ req, res, error }) => {
  try {
    const client = new Client()
      .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
      .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
      .setKey(req.headers['x-appwrite-key']);
    const users = new Users(client);

    const callerId = req.headers['x-appwrite-user-id'];
    if (!callerId) return res.json({ ok: false, error: 'Harus login.' }, 401);

    let body = {};
    try { body = req.bodyJson || JSON.parse(req.bodyText || req.body || '{}'); } catch (e) { return res.json({ ok: false, error: 'Data tidak valid.' }, 400); }

    /* Aksi ujian CBT (mulai, simpan, kirim, periksa, ulasan, akhiri, akhiriSemua) dilayani kode CBT yang sama dengan fungsi cbt.
       Dilayani SEBELUM users.get di bawah: kode CBT mengambil dan men-cache datanya sendiri (whoami), jadi tidak perlu dua panggilan per aksi. */
    if (CBT_AKSI.has(body.action)) return cbtHandle({ req, res, error, body });

    const caller = await users.get(callerId);
    /* Aksi modul ajar (maSimpan, maBaca, maDaftar, maHapus): guru dan admin, data milik pemanggil sendiri di Neon (docs-MODUL-AJAR.md). */
    if (MA_AKSI.has(body.action)) return maHandle({ res, error, body, callerId, caller });
    /* WAJIB_VERIF=1: aksi claim dan profil hanya untuk email yang sudah terverifikasi (lihat docs-VERIFIKASI-EMAIL.md). Bawaan mati. */
    const tolakVerif = process.env.WAJIB_VERIF === '1' && caller.emailVerification !== true;

    if (body.action === 'nilaiSimpan') {
      if (tolakVerif) return res.json({ ok: false, error: 'Email akun belum terverifikasi. Hubungi admin.' }, 403);
      return await nilaiSimpan({ res, body, callerId, caller, db: new Databases(client), DB: process.env.DB_ID || 'tbsm', Query });
    }

    if (body.action === 'absenSimpan') {
      if (tolakVerif) return res.json({ ok: false, error: 'Email akun belum terverifikasi. Hubungi admin.' }, 403);
      return await absenSimpan({ res, body, callerId, caller, db: new Databases(client), DB: process.env.DB_ID || 'tbsm', Query });
    }

    if (body.action === 'absenBaca') {
      if (tolakVerif) return res.json({ ok: false, error: 'Email akun belum terverifikasi. Hubungi admin.' }, 403);
      return await absenBaca({ res, body, caller, db: new Databases(client), DB: process.env.DB_ID || 'tbsm', Query });
    }

    if (body.action === 'absenHapus') {
      if (tolakVerif) return res.json({ ok: false, error: 'Email akun belum terverifikasi. Hubungi admin.' }, 403);
      return await absenHapus({ res, body, caller, db: new Databases(client), DB: process.env.DB_ID || 'tbsm', Query });
    }

    /* Aksi "claim" (semua pengguna login): catat pemetaan ID login -> ID akun aplikasi di uid_map.
       Email diambil dari akun Auth pemanggil di server, bukan dari kiriman klien. Perlu scope databases.read dan databases.write. */
    if (body.action === 'claim') {
      if (tolakVerif) return res.json({ ok: false, error: 'Email akun belum terverifikasi. Hubungi admin.' }, 403);
      const db = new Databases(client);
      const DB = process.env.DB_ID || 'tbsm';
      const mail = String(caller.email || '').trim().toLowerCase();
      if (!mail) return res.json({ ok: false, error: 'Akun login tidak punya email.' }, 400);
      const f = await db.listDocuments(DB, 'akun', [Query.equal('email', [mail]), Query.limit(1)]);
      if (!f.total) return res.json({ ok: false, error: 'Email belum terdaftar di daftar akun.' }, 404);
      const akun = f.documents[0];
      if (akun.aktif === false) return res.json({ ok: false, error: 'Akun nonaktif.' }, 403);
      const data = { sid: akun.$id, email: mail };
      try { await db.createDocument(DB, 'uid_map', callerId, data); }
      catch (e) { if (e && e.code === 409) await db.updateDocument(DB, 'uid_map', callerId, data); else throw e; }
      return res.json({ ok: true, sid: akun.$id });
    }

    /* Aksi "profil" (semua pengguna login): kembalikan dokumen akun milik pemanggil. Email diambil dari akun Auth di server.
       Siswa tidak perlu lagi membaca atau membuat dokumen di koleksi akun (izin koleksi dibatasi staf dan admin).
       Dokumen belum ada: hanya email admin pertama (variabel ADMIN_EMAIL, opsional) yang dibuatkan dokumen berperan admin.
       Perlu scope databases.read dan databases.write. */
    if (body.action === 'profil') {
      if (tolakVerif) return res.json({ ok: false, error: 'Email akun belum terverifikasi. Hubungi admin.' }, 403);
      const db = new Databases(client);
      const DB = process.env.DB_ID || 'tbsm';
      const mail = String(caller.email || '').trim().toLowerCase();
      if (!mail) return res.json({ ok: false, error: 'Akun login tidak punya email.' }, 400);
      const f = await db.listDocuments(DB, 'akun', [Query.equal('email', [mail]), Query.limit(1)]);
      let doc = f.documents[0];
      if (!doc) {
        const adm = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
        if (!adm || mail !== adm) return res.json({ ok: false, error: 'Email belum terdaftar di daftar akun.' }, 404);
        doc = await db.createDocument(DB, 'akun', ID.unique(), { nama: caller.name || mail, username: mail.split('@')[0], email: mail, peran: 'admin', kelas: 'X', aktif: true, sekolah: 'ALL' });
      }
      if (doc.aktif === false) return res.json({ ok: false, error: 'Akun nonaktif.' }, 403);
      return res.json({ ok: true, doc });
    }

    /* Nama guru aktif satu sekolah, untuk pilihan Guru/instruktur di LKPD. Hanya nama yang dikirim. */
    if (body.action === 'daftarGuru') {
      if (tolakVerif) return res.json({ ok: false, error: 'Email akun belum terverifikasi.' }, 403);
      const db = new Databases(client);
      const DB = process.env.DB_ID || 'tbsm';
      const saya = (await db.listDocuments(DB, 'akun', [Query.equal('email', [String(caller.email || '').toLowerCase()]), Query.limit(1)])).documents[0];
      if (!saya || saya.aktif === false) return res.json({ ok: false, error: 'Akun tidak aktif.' }, 403);
      const semuaAkun = (await db.listDocuments(DB, 'akun', [Query.limit(5000)])).documents;
      const guru = semuaAkun.filter((u) => u.aktif !== false && String(u.peran || '').split(/[,\s]+/).includes('guru')
        && [saya.sekolah, 'ALL'].includes(u.sekolah)).map((u) => String(u.nama)).sort((a, b) => a.localeCompare(b, 'id'));
      return res.json({ ok: true, guru });
    }

    if (!(caller.labels || []).includes('admin')) return res.json({ ok: false, error: 'Hanya admin yang boleh mengatur sandi.' }, 403);
    /* Aksi "setlabel" (admin): samakan label Auth (admin, guru, proktor) dengan kolom peran di daftar akun.
       Kiriman: { email, peran } atau { items: [{ email, peran }, ...] } (maks 200). Label lain (bukan admin/guru/proktor) dibiarkan.
       Admin tidak bisa mencabut label admin dari akunnya sendiri. Perlu scope users.read dan users.write. */
    if (body.action === 'lkpdIzin') {
      if (!(caller.labels || []).includes('admin')) return res.json({ ok: false, error: 'Khusus admin.' }, 403);
      return res.json(await lkpdIzin({ db: new Databases(client), users, Query, DB: process.env.DB_ID || 'tbsm' }, body));
    }

    if (body.action === 'setlabel') {
      const KELOLA = ['admin', 'guru', 'proktor'];
      const items = Array.isArray(body.items) ? body.items : [{ email: body.email, peran: body.peran }];
      if (!items.length || items.length > 200) return res.json({ ok: false, error: 'Kirim 1 sampai 200 akun.' }, 400);
      const hasil = [];
      for (const it of items) {
        const em = String((it && it.email) || '').trim().toLowerCase();
        const peran = (Array.isArray(it && it.peran) ? it.peran : String((it && it.peran) || '').split(/[,\s]+/)).map((x) => String(x).trim().toLowerCase());
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { hasil.push({ email: em, status: 'email-tidak-valid' }); continue; }
        try {
          const f = await users.list([Query.equal('email', [em]), Query.limit(1)]);
          if (!f.total) { hasil.push({ email: em, status: 'belum-ada-login' }); continue; }
          const u = f.users[0];
          const lama = u.labels || [];
          const baru = lama.filter((l) => !KELOLA.includes(l)).concat(KELOLA.filter((l) => peran.includes(l)));
          if (u.$id === callerId && !baru.includes('admin')) { hasil.push({ email: em, status: 'ditolak-admin-sendiri' }); continue; }
          /* tahap 5: staf juga diberi label sekolah menurut daftar akun (ALL/kosong: label sekolah dibiarkan) */
          if (peran.some((p) => ['admin', 'guru', 'proktor', 'kepsek', 'pengawassek', 'penguji', 'pengujiin'].includes(p))) {
            const a = (await new Databases(client).listDocuments(process.env.DB_ID || 'tbsm', 'akun', [Query.equal('email', [em]), Query.limit(1)])).documents[0];
            const sk = String((a && a.sekolah) || '').toUpperCase();
            const lbl = sk === 'MEDINA' ? 'medina' : sk === 'DF' ? 'darulfatwa' : '';
            const pusat = em === String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
            if (lbl && !pusat) { for (const x of ['medina', 'darulfatwa']) { const i = baru.indexOf(x); if (i > -1) baru.splice(i, 1); } baru.push(lbl); }
          }
          const sama = baru.length === lama.length && baru.every((l) => lama.includes(l));
          if (!sama) await users.updateLabels(u.$id, baru);
          hasil.push({ email: em, status: sama ? 'sudah-sama' : 'diubah', labels: baru.filter((l) => KELOLA.includes(l)) });
        } catch (e) { hasil.push({ email: em, status: 'gagal', pesan: String(e && e.message ? e.message : e).slice(0, 120) }); }
      }
      return res.json({ ok: true, hasil });
    }

    /* Aksi \"hapusLogin\" (admin): hapus akun login di Auth (dan pemetaan uid_map-nya) untuk email yang akunnya sudah dihapus dari daftar akun.
       Aman: tidak menghapus bila masih ada akun di daftar dengan email yang sama, bukan admin pusat (ADMIN_EMAIL), bukan akun pemanggil sendiri.
       Email yang tidak punya login dianggap beres (status tidak-ada). Perlu scope users.write dan databases.read/write (sudah ada). */
    if (body.action === 'hapusLogin') {
      const em = String(body.email || '').trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return res.json({ ok: false, error: 'Email tidak valid.' }, 400);
      if (em === String(process.env.ADMIN_EMAIL || '').trim().toLowerCase()) return res.json({ ok: true, status: 'ditolak-admin-pusat' });
      const db = new Databases(client);
      const DB = process.env.DB_ID || 'tbsm';
      const pakai = await db.listDocuments(DB, 'akun', [Query.equal('email', [em]), Query.limit(1)]);
      if (pakai.total > 0) return res.json({ ok: true, status: 'dipakai-akun-lain' });
      const f = await users.list([Query.equal('email', [em]), Query.limit(1)]);
      if (!f.total) return res.json({ ok: true, status: 'tidak-ada' });
      const u = f.users[0];
      if (u.$id === callerId) return res.json({ ok: true, status: 'ditolak-diri-sendiri' });
      await users.delete(u.$id);
      try { await db.deleteDocument(DB, 'uid_map', u.$id); } catch (e) { /* tidak ada pemetaan: abaikan */ }
      return res.json({ ok: true, status: 'dihapus' });
    }

    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const name = String(body.name || '').trim().slice(0, 128) || email;
    if (body.action !== 'setpw') return res.json({ ok: false, error: 'Aksi tidak dikenal.' }, 400);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.json({ ok: false, error: 'Email tidak valid.' }, 400);
    if (password.length < 8 || password.length > 256) return res.json({ ok: false, error: 'Sandi 8 sampai 256 karakter.' }, 400);

    const found = await users.list([Query.equal('email', [email]), Query.limit(1)]);
    /* Akun yang sandinya diatur admin dianggap terverifikasi: admin sendiri yang menyerahkan sandi ke pemilik email. */
    if (found.total > 0) {
      await users.updatePassword(found.users[0].$id, password);
      if (found.users[0].emailVerification !== true) await users.updateEmailVerification(found.users[0].$id, true);
      return res.json({ ok: true, created: false });
    }
    const baru = await users.create(ID.unique(), email, undefined, password, name);
    await users.updateEmailVerification(baru.$id, true);
    return res.json({ ok: true, created: true });
  } catch (e) {
    error(String(e && e.message ? e.message : e));
    return res.json({ ok: false, error: 'Gagal di server: ' + (e && e.message ? e.message : e) }, 500);
  }
};
