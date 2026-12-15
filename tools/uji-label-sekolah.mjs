/* Uji tools/label-sekolah.mjs terhadap server Appwrite tiruan. */
import http from 'node:http';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const alat = fileURLToPath(new URL('./label-sekolah.mjs', import.meta.url));
const akun = [
  { $id: 'p', nama: 'Pusat', email: 'pusat@x.id', peran: 'admin', sekolah: 'ALL' },
  { $id: 'm', nama: 'Guru M', email: 'm@x.id', peran: 'guru', sekolah: 'MEDINA' },
  { $id: 'd', nama: 'Guru D', email: 'd@x.id', peran: 'guru', sekolah: 'DF' },
  { $id: 'k', nama: 'Guru K', email: 'k@x.id', peran: 'guru', sekolah: '' },
  { $id: 's', nama: 'Siswa', email: 's@x.id', peran: 'siswa', sekolah: 'DF' },
  { $id: 'e', nama: 'Penguji', email: 'e@x.id', peran: 'penguji', sekolah: 'DF' },
  { $id: 'h', nama: 'Hubin M', email: 'h@x.id', peran: 'hubin,guru', sekolah: 'MEDINA' },
  { $id: 'i', nama: 'Hubin D', email: 'i@x.id', peran: 'hubin', sekolah: 'DF' },
  { $id: 'j', nama: 'Hubin J', email: 'j@x.id', peran: 'hubin', sekolah: '' }];
const users = akun.map((a) => ({ $id: 'u' + a.$id, email: a.email, labels: a.peran === 'siswa' ? [] : a.peran === 'penguji' || /hubin/.test(a.peran) ? ['guru'] : [a.peran] }));
let tulis = [];
const srv = http.createServer((req, res) => {
  let b = ''; req.on('data', (x) => (b += x)); req.on('end', () => {
    const p = req.url.split('?')[0]; let j = {};
    if (req.method !== 'GET') { tulis.push(p); users.find((u) => p.includes('/' + u.$id + '/')).labels = JSON.parse(b).labels; }
    else if (p === '/users') j = { users };
    else j = { documents: p.includes('/akun/') ? akun : [{ $id: 'x', sid: 's' }] };
    res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(j));
  });
});
await new Promise((r) => srv.listen(0, r));
const jalan = (...a) => new Promise((ok, no) => execFile('node', [alat, '--pusat=pusat@x.id', ...a], { env: { ...process.env, APPWRITE_ENDPOINT: 'http://127.0.0.1:' + srv.address().port, APPWRITE_API_KEY: 'uji' } }, (e, out) => (e ? no(e) : ok(out))));
let gagal = 0;
const cek = (n, v) => { console.log((v ? 'ok ' : 'GAGAL ') + n); if (!v) gagal++; };
const lab = (id) => users.find((u) => u.$id === id).labels.join();
let out = await jalan();
cek('laporan tidak menulis', tulis.length === 0);
cek('menghitung data per sekolah', out.includes('hasil: Medina 0, Darul Fatwa 1'));
const out2 = await jalan('--terapkan');
cek('pusat dapat dua label', lab('up') === 'admin,medina,darulfatwa');
cek('guru Medina hanya medina', lab('um') === 'guru,medina,pbm');
cek('guru DF hanya darulfatwa', lab('ud') === 'guru,darulfatwa,pbd');
cek('penguji ikut dilabeli sekolahnya', lab('ue') === 'guru,darulfatwa');
cek('sekolah kosong: tanpa label sekolah, tetap label pembimbing', lab('uk') === 'guru,pbk');
cek('hubin Medina: label sekolah + hubinmedina', lab('uh') === 'guru,medina,hubinmedina,pbh');
cek('hubin DF: label sekolah + hubindarulfatwa', lab('ui') === 'guru,darulfatwa,hubindarulfatwa');
cek('hubin tanpa sekolah tidak diberi label hubin', lab('uj') === 'guru' && out2.includes('berperan hubin'));
cek('hubin saja (bukan guru) tidak diberi label pembimbing', !lab('ui').includes('pb'));
cek('siswa tidak disentuh', lab('us') === '');
tulis = []; await jalan('--terapkan');
cek('diulang tidak menulis lagi', tulis.length === 0);
await jalan('--cabut');
cek('cabut mengembalikan label semula', lab('up') === 'admin' && lab('um') === 'guru' && lab('ud') === 'guru' && lab('uh') === 'guru' && lab('ui') === 'guru');
srv.close(); process.exit(gagal ? 1 : 0);
