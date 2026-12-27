#!/usr/bin/env node
/* Uji up.sh terhadap repo tiruan: GitHub (bare), HP (folder tbsm), dan bot "Bangun bundel React". Tanpa jaringan. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
let lulus = 0;
const cek = (syarat, pesan) => { if (!syarat) { console.error('GAGAL: ' + pesan); process.exit(1); } lulus++; };
const tulis = (dir, berkas) => { for (const [f, isi] of Object.entries(berkas)) { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), isi); } };

function dunia() {
  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'uji-up-'));
  const env = { ...process.env, HOME: path.join(T, 'home'), GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
    GIT_AUTHOR_NAME: 'uji', GIT_AUTHOR_EMAIL: 'uji@contoh.id', GIT_COMMITTER_NAME: 'uji', GIT_COMMITTER_EMAIL: 'uji@contoh.id' };
  delete env.PUSH_LAMA; delete env.CBT_DB_PAKSA;
  const jalan = (cwd, cmd, ...a) => spawnSync(cmd, a, { cwd, env, encoding: 'utf8' });
  const git = (cwd, ...a) => { const r = jalan(cwd, 'git', ...a); if (r.status !== 0) { console.error(a.join(' ') + '\n' + r.stderr); process.exit(1); } return r.stdout.trim(); };
  const remote = path.join(T, 'github.git'), hp = path.join(T, 'hp', 'tbsm'), bot = path.join(T, 'bot'), sumber = path.join(T, 'sumber');
  const awal = {
    'up.sh': fs.readFileSync(path.join(root, 'up.sh'), 'utf8'),
    'tools/rilis.mjs': '', 'tools/periksa.mjs': '', 'tools/audit-izin.mjs': '',
    'js/config.js': "var C={CBT_DB:'neon'};\n", 'js/lkpd-react.js': 'bundel 1\n', 'js/app.js': 'app 1\n',
    'index.html': 'versi 1\n', 'service-worker.js': 'cache 1\n',
  };
  git(T, 'init', '-q', '--bare', '-b', 'main', remote);
  git(T, 'init', '-q', '-b', 'main', sumber); tulis(sumber, awal);
  git(sumber, 'add', '-A'); git(sumber, 'commit', '-qm', 'awal'); git(sumber, 'push', '-q', remote, 'main');
  fs.mkdirSync(path.dirname(hp), { recursive: true });
  git(T, 'clone', '-q', remote, hp); git(T, 'clone', '-q', remote, bot);
  const unduhan = path.join(env.HOME, 'storage', 'downloads'); fs.mkdirSync(unduhan, { recursive: true });
  const zip = (ubah) => { tulis(sumber, ubah); git(sumber, 'add', '-A'); git(sumber, 'commit', '-qm', 'zip', '--allow-empty');
    git(sumber, 'archive', '--format=zip', '--prefix=tbsm/', '-o', path.join(unduhan, 'tbsm-terbaru.zip'), 'HEAD'); };
  const github = (ubah, pesan) => { git(bot, 'pull', '-q'); tulis(bot, ubah); git(bot, 'add', '-A'); git(bot, 'commit', '-qm', pesan); git(bot, 'push', '-q'); };
  env.JEDA = '0'; delete env.TURUN;
  const up = (...a) => jalan(hp, 'sh', 'up.sh', ...(a.length ? a : ['uji']));
  const diGitHub = (f) => git(remote, 'show', 'main:' + f);
  return { T, hp, unduhan, git, zip, github, up, diGitHub, remote };
}
const BOT = { 'js/lkpd-react.js': 'bundel bot\n', 'index.html': 'versi bot\n', 'service-worker.js': 'cache bot\n' };
const BARU = { 'js/lkpd-react.js': 'bundel 2\n', 'index.html': 'versi 2\n', 'service-worker.js': 'cache 2\n', 'js/app.js': 'app 2\n' };
const samaBaru = (d) => Object.entries(BARU).every(([f, isi]) => d.diGitHub(f) === isi.trim());

// 1. HP tertinggal karena commit bot.
{ const d = dunia(); d.github(BOT, 'Bangun bundel React (otomatis)'); d.zip(BARU);
  const r = d.up(); cek(r.status === 0, 'tertinggal: up.sh gagal\n' + r.stdout + r.stderr); cek(samaBaru(d), 'tertinggal: isi GitHub bukan isi zip'); fs.rmSync(d.T, { recursive: true, force: true }); }
// 2. Kejadian di HP: commit belum terkirim, lalu GitHub punya commit bot.
{ const d = dunia(); tulis(d.hp, BARU); d.git(d.hp, 'commit', '-qam', 'E5'); d.github(BOT, 'Bangun bundel React (otomatis)'); d.zip(BARU);
  const r = d.up(); cek(r.status === 0, 'bercabang: up.sh gagal\n' + r.stdout + r.stderr); cek(samaBaru(d), 'bercabang: isi GitHub bukan isi zip');
  cek(d.git(d.remote, 'log', '--format=%s', 'main').includes('Bangun bundel React'), 'bercabang: commit bot hilang dari riwayat'); fs.rmSync(d.T, { recursive: true, force: true }); }
// 3. Ada perubahan lain di GitHub: berhenti, tidak ada yang ditimpa.
{ const d = dunia(); d.github({ 'js/app.js': 'diubah di web\n' }, 'ubah di web'); d.zip(BARU); const sebelum = d.git(d.remote, 'rev-parse', 'main');
  const r = d.up(); cek(r.status === 1 && r.stdout.includes('js/app.js'), 'perubahan lain: harus berhenti dan menyebut berkasnya'); cek(d.git(d.remote, 'rev-parse', 'main') === sebelum, 'perubahan lain: GitHub berubah');
  cek(fs.readFileSync(path.join(d.hp, 'js/app.js'), 'utf8') === 'app 1\n', 'perubahan lain: zip terlanjur dipasang'); fs.rmSync(d.T, { recursive: true, force: true }); }
// 4. Sisa pemasangan gagal (berkas hasil build belum di-commit) saat HP tertinggal.
{ const d = dunia(); tulis(d.hp, { 'index.html': 'sisa\n', 'service-worker.js': 'sisa\n' }); d.github(BOT, 'Bangun bundel React (otomatis)'); d.zip(BARU);
  const r = d.up(); cek(r.status === 0, 'sisa gagal: up.sh gagal\n' + r.stdout + r.stderr); cek(samaBaru(d), 'sisa gagal: isi GitHub bukan isi zip'); fs.rmSync(d.T, { recursive: true, force: true }); }
// 5. Commit lama belum terkirim dan zip tidak membawa perubahan: tetap dikirim.
{ const d = dunia(); tulis(d.hp, BARU); d.git(d.hp, 'commit', '-qam', 'belum terkirim'); d.zip(BARU);
  const r = d.up(); cek(r.status === 0, 'belum terkirim: up.sh gagal\n' + r.stdout + r.stderr); cek(samaBaru(d), 'belum terkirim: tidak sampai ke GitHub');
  const r2 = d.up(); cek(r2.status === 0 && r2.stdout.includes('Tidak ada perubahan'), 'ulang: harus melapor tidak ada perubahan'); fs.rmSync(d.T, { recursive: true, force: true }); }

const V = 'react/src/features/migrasi/data.ts';
const versi = (n) => ({ [V]: 'export const VERSI = ' + n + ';\n' });
const buang = (d) => fs.rmSync(d.T, { recursive: true, force: true });
const kepala = (d) => d.git(d.remote, 'rev-parse', 'main');
const bersih = (d) => d.git(d.hp, 'status', '--porcelain') === '';

// 6. Zip lebih lama: ditolak, tidak ada yang berubah.
{ const d = dunia(); d.zip({ ...BARU, ...versi(128) }); cek(d.up().status === 0, 'v128 gagal'); d.zip({ ...versi(127), 'js/app.js': 'lama\n' }); const s = kepala(d);
  const r = d.up(); cek(r.status === 1 && r.stderr.includes('LEBIH LAMA'), 'turun versi: harus ditolak\n' + r.stdout + r.stderr); cek(kepala(d) === s && bersih(d), 'turun versi: ada yang berubah'); buang(d); }
// 7. Zip rusak (unduhan terpotong): ditolak sebelum apa pun.
{ const d = dunia(); d.zip(BARU); const f = path.join(d.unduhan, 'tbsm-terbaru.zip'); const isi = fs.readFileSync(f); fs.writeFileSync(f, isi.subarray(0, isi.length >> 1)); const s = kepala(d);
  const r = d.up(); cek(r.status === 1 && r.stderr.includes('rusak'), 'zip rusak: harus ditolak\n' + r.stderr); cek(kepala(d) === s && bersih(d), 'zip rusak: ada yang berubah'); buang(d); }
// 8. Pemeriksaan gagal: folder kembali seperti semula (berkas diubah, ditambah, dihapus), tanpa commit.
{ const d = dunia(); tulis(d.hp, { 'catatan-hp.txt': 'milik HP\n' }); d.zip({ ...BARU, 'js/baru ada spasi.js': 'x\n', 'tools/periksa.mjs': 'process.exit(1);\n' }); const s = kepala(d);
  const r = d.up(); cek(r.status !== 0 && r.stderr.includes('Sudah dikembalikan'), 'periksa gagal: harus mengembalikan\n' + r.stdout + r.stderr);
  cek(kepala(d) === s && d.git(d.hp, 'rev-parse', 'HEAD') === s, 'periksa gagal: ada commit');
  cek(d.git(d.hp, 'status', '--porcelain') === '?? catatan-hp.txt', 'periksa gagal: folder tidak kembali: ' + d.git(d.hp, 'status', '--porcelain'));
  cek(!fs.existsSync(path.join(d.hp, 'js/baru ada spasi.js')), 'periksa gagal: berkas baru tertinggal'); buang(d); }
// 9. Push ditolak sekali: dicoba lagi sendiri.
{ const d = dunia(); d.zip(BARU); fs.writeFileSync(path.join(d.remote, 'hooks', 'pre-receive'), '#!/bin/sh\nif [ ! -e sudah ]; then touch sudah; exit 1; fi\n', { mode: 0o755 });
  const r = d.up(); cek(r.status === 0 && r.stdout.includes('(2/3)'), 'push ulang gagal\n' + r.stdout + r.stderr); cek(samaBaru(d), 'push ulang: isi salah'); buang(d); }
// 10. Bercabang: bundel yang hanya diubah bot tidak ditimpa bundel lama di HP.
{ const d = dunia(); tulis(d.hp, { 'js/app.js': 'app hp\n' }); d.git(d.hp, 'commit', '-qam', 'belum terkirim'); d.github(BOT, 'Bangun bundel React (otomatis)'); d.zip({ 'js/app.js': 'app 2\n', 'js/lkpd-react.js': 'bundel bot\n', 'index.html': 'versi bot\n', 'service-worker.js': 'cache bot\n' });
  d.git(d.T + '/sumber', 'archive', '--format=zip', '--prefix=tbsm/', '-o', path.join(d.unduhan, 'tbsm-terbaru.zip'), 'HEAD', '--', '.', ':!js/lkpd-react.js'); // zip asli tidak membawa bundel
  const r = d.up(); cek(r.status === 0, 'bercabang bundel: gagal\n' + r.stdout + r.stderr); cek(d.diGitHub('js/lkpd-react.js') === 'bundel bot', 'bercabang: bundel bot tertimpa'); cek(d.diGitHub('js/app.js') === 'app 2', 'bercabang: isi zip tidak terkirim'); buang(d); }
// 11. --cek tidak mengubah apa pun; pesan kosong memakai versi dan judul CHANGELOG.
{ const d = dunia(); d.zip({ ...BARU, ...versi(128), 'CHANGELOG.md': '## 27 Des 2026 (v128, gelombang 5): up.sh lebih aman\n' }); const s = kepala(d);
  const r = d.up('--cek'); cek(r.status === 0 && r.stdout.includes('zip v128') && kepala(d) === s && bersih(d), '--cek: ' + r.stdout + r.stderr);
  const r2 = d.up(''); cek(r2.status === 0 && d.git(d.remote, 'log', '-1', '--format=%s', 'main') === 'v128 up.sh lebih aman', 'pesan otomatis\n' + r2.stdout + r2.stderr); buang(d); }

console.log('uji-up: ' + lulus + ' pernyataan lolos.');
