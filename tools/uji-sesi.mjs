#!/usr/bin/env node
/* Uji ganti akun: setelah admin keluar lalu akun berperan lain masuk, layar tidak boleh kembali ke admin.
   Penyebab lama: Segarkan/login yang lambat selesai SESUDAH keluar dan menimpa S.user dengan admin lama.
   Kini ada generasi sesi (SESI), keluar tuntas, dan cek ulang profil/peran. */
import fs from 'node:fs';
import path from 'node:path';
import { dunia, root, tidur } from './_dunia-offline.mjs';
let lulus = 0, gagal = 0;
const ok = (n, c, i) => { if (c) { lulus++; console.log('  ok   ' + n); } else { gagal++; console.log('  GAGAL ' + n + (i !== undefined ? '  -> ' + i : '')); } };

const admin = { id: 'adm', nama: 'Admin', peran: 'admin', email: 'admin@x.id', aktif: true };
const siswa = { id: 'sis', nama: 'Siswa', peran: 'siswa', email: 'siswa@x.id', kelas: 'X', aktif: true };

/* 1. login lambat milik admin selesai setelah keluar: tidak boleh memasang admin */
{ const { ctx } = dunia(); const { Cloud, S } = ctx;
  Cloud.resolve = async () => admin;
  Cloud.muatData = async () => { await tidur(30); return { users: [admin, siswa], results: [{ id: 'r1' }], lkpd: [], mods: [] }; };
  const p = Cloud.enter({ $id: 'au1', email: 'admin@x.id' });
  await tidur(5); ctx.bersihSesi();
  await p;
  ok('login yang lambat lalu keluar: pengguna tetap kosong', S.user === null, S.user && S.user.id);
  ok('login yang lambat lalu keluar: data admin tidak dimuat', S.users.length === 0 && S.results.length === 0); }

/* 2. keluar, masuk sebagai siswa: peran dan data bersih dari admin */
{ const { ctx } = dunia(); const { Cloud, S } = ctx;
  ctx.enter(admin); ctx.S.users = [admin, siswa]; ctx.S.results = [{ id: 'r1' }];
  ok('admin masuk: peran aktif admin', S.act === 'admin' && S.role === 'admin');
  ctx.bersihSesi();
  ok('keluar: user, peran, dan data dibersihkan', S.user === null && S.act === '' && S.role === 'siswa' && S.users.length === 0 && S.results.length === 0 && Cloud.authId === null);
  ctx.enter(siswa);
  ok('siswa masuk sesudahnya: peran siswa, bukan admin', S.act === 'siswa' && S.role === 'siswa' && S.user.id === 'sis');
  ctx.localStorage.setItem('tbsm-act-sis', 'admin'); ctx.enter(siswa);
  ok('peran tersimpan yang bukan milik akun ditolak', S.act === 'siswa');
  S.act = 'admin'; S.role = 'admin'; ctx.cekPeran();
  ok('cek ulang peran mengembalikan ke peran milik akun', S.act === 'siswa' && S.role === 'siswa'); }

/* 3. penjaga sesi untuk Segarkan */
{ const { ctx } = dunia(); const { S } = ctx;
  ctx.enter(admin); const g = ctx.SESI, p = S.user;
  ok('sesi sama: hasil Segarkan boleh dipakai', ctx.sesiSama(g, p) === true);
  ctx.bersihSesi();
  ok('sesudah keluar: hasil Segarkan lama dibuang', ctx.sesiSama(g, p) === false);
  ctx.enter(siswa);
  ok('akun lain masuk: hasil Segarkan milik admin dibuang', ctx.sesiSama(g, p) === false);
  const g2 = ctx.SESI; ok('akun yang sekarang tetap diterima', ctx.sesiSama(g2, S.user) === true); }

/* 4. keluar tuntas */
{ const { ctx } = dunia(); const { Cloud } = ctx; let hapusSemua = 0;
  let aktif = true;
  Cloud.acc = { deleteSession: async () => {}, deleteSessions: async () => { hapusSemua++; aktif = false; }, get: async () => { if (aktif) return { $id: 'au1' }; const e = new Error('401'); e.code = 401; throw e; } };
  await Cloud.logoutTuntas();
  ok('keluar tuntas: sesi yang masih hidup dihapus semuanya', hapusSemua === 1 && !aktif);
  Cloud.acc = { deleteSession: async () => {}, deleteSessions: async () => {}, get: async () => ({ $id: 'au1' }) };
  let g = null; try { await Cloud.logoutTuntas(); } catch (e) { g = e; }
  ok('keluar tuntas: galat bila sesi tetap aktif', !!g); }

/* 5. profil tidak cocok dengan email sesi */
{ const { ctx } = dunia(); const { Cloud, S } = ctx; let keluar = 0;
  Cloud.acc = { deleteSession: async () => { keluar++; } };
  Cloud.resolve = async () => admin; ctx.bersihSesi();
  let g = null; try { await Cloud.enter({ $id: 'au2', email: 'siswa@x.id' }); } catch (e) { g = e; }
  ok('profil admin untuk sesi siswa ditolak dan sesi ditutup', !!g && /tidak cocok/.test(g.message) && keluar === 1 && !S.user); }

/* 6. kabel di berkas lain */
const baca = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const ui = baca('js/ui.js'), nav = baca('js/nav.js');
ok('doLogout: batalkan pemuatan, keluar tuntas, bersihSesi', /async function doLogout\(\)\{[\s\S]*SESI\+\+[\s\S]*logoutTuntas[\s\S]*bersihSesi\(\)/.test(ui));
ok('login: sesi dicocokkan dengan email yang diketik', /me0\.email[\s\S]{0,120}idm\.toLowerCase\(\)/.test(ui));
ok('Segarkan: hasil dibuang bila sesi berganti', /var g=SESI,p=S\.user/.test(nav) && /if\(!sesiSama\(g,p\)\)return/.test(nav));
ok('cek ulang sesi saat aplikasi dibuka kembali', /visibilitychange[\s\S]{0,300}m\.\$id!==Cloud\.authId/.test(nav));

console.log(`sesi: ${lulus} lulus, ${gagal} gagal`); process.exit(gagal ? 1 : 0);
