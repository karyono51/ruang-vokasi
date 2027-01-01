/* Kontrak pintu masuk fungsi server (gelombang 2): tanpa login ditolak, aksi admin hanya untuk admin, aksi tak dikenal ditolak. */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import assert from 'node:assert';

/* Muat main.js asli; semua impor diganti tiruan yang mencatat pemanggilan. */
async function muat(fn) {
  const src = fs.readFileSync(new URL(`../functions/${fn}/src/main.js`, import.meta.url), 'utf8');
  const nama = [...src.matchAll(/^import \{([^}]+)\} from .*$/gm)].flatMap((m) => m[1].split(',').map((s) => s.trim()));
  const tiru = nama.map((n) => {
    if (n === 'Client') return "const Client=function(){for(const m of ['setEndpoint','setProject','setKey'])this[m]=()=>this};";
    if (n === 'Users') return 'const Users=function(){return globalThis.__U};';
    if (n === 'Databases') return 'const Databases=function(){return globalThis.__D};';
    if (n === 'Query') return 'const Query={equal:()=>({}),limit:()=>({})};';
    if (n === 'ID') return "const ID={unique:()=>'x'};";
    if (n.endsWith('_AKSI')) return `const ${n}=new Set();`;
    return `const ${n}=async()=>{globalThis.__panggil.push('${n}');return {ok:true}};`;
  }).join('\n');
  const f = path.join(os.tmpdir(), `kontrak-${fn}-${process.pid}.mjs`);
  fs.writeFileSync(f, tiru + '\n' + src.replace(/^import .*$/gm, ''));
  const main = (await import(f)).default; fs.unlinkSync(f);
  return { src, panggil: async (uid, body, mentah) => {
    let out; globalThis.__panggil = [];
    await main({ req: { headers: uid ? { 'x-appwrite-user-id': uid } : {}, ...(mentah ? { bodyText: mentah } : { bodyJson: body }) },
      res: { json: (o, c) => { out = { o, c: c || 200 }; } }, error: () => {} });
    return out;
  } };
}
let n = 0; const ok = (c, m) => { assert(c, m); n++; };
let peran = [], tulis = 0;
const catatTulis = async () => { tulis++; return {}; };
globalThis.__U = { get: async () => ({ $id: 'u', email: 'u@x.id', labels: peran }), list: async () => ({ total: 0, users: [] }),
  create: catatTulis, delete: catatTulis, updateLabels: catatTulis, updatePassword: catatTulis, updateEmailVerification: catatTulis };
globalThis.__D = { listDocuments: async () => ({ total: 0, documents: [] }), createDocument: catatTulis, updateDocument: catatTulis, deleteDocument: catatTulis };

/* akun-admin: aksi baru wajib didaftarkan di sini. */
const a = await muat('akun-admin');
const UMUM = ['nilaiSimpan', 'absenSimpan', 'absenBaca', 'absenHapus', 'claim', 'profil', 'daftarGuru'], ADMIN = ['lkpdIzin', 'setlabel', 'hapusLogin', 'setpw'];
const ada = [...a.src.matchAll(/body\.action [!=]== '([^']+)'/g)].map((m) => m[1]);
ok([...UMUM, ...ADMIN].sort().join() === [...new Set(ada)].sort().join(), 'akun-admin: daftar aksi berubah: ' + ada);
for (const x of [...UMUM, ...ADMIN]) ok((await a.panggil('', { action: x })).c === 401, x + ': tanpa login ditolak');
ok((await a.panggil('u', null, '{rusak')).c === 400, 'JSON rusak ditolak');
for (const p of [[], ['guru'], ['proktor'], ['medina', 'guru']]) for (const x of [...ADMIN, 'asing']) {
  peran = p; tulis = 0;
  const r = await a.panggil('u', { action: x, email: 'z@x.id', password: 'rahasia123', peran: 'admin' });
  ok(r.c === 403 && tulis === 0, `${x}: peran [${p}] ditolak tanpa menulis`);
}
peran = ['admin']; ok((await a.panggil('u', { action: 'asing' })).c === 400, 'aksi tak dikenal ditolak');
ok((await a.panggil('u', { action: 'setpw', email: 'z@x.id', password: 'pendek' })).c === 400, 'sandi pendek ditolak');
for (const x of ['claim', 'profil']) { peran = []; tulis = 0; ok((await a.panggil('u', { action: x })).c === 404 && tulis === 0, x + ': email tak terdaftar tidak membuat data'); }

/* foto-drive: hanya laporan orang tua yang boleh tanpa login (dijaga token di laporan.js). */
const f = await muat('foto-drive');
const TERBUKA = ['laporan', 'bulan', 'laporan-foto'];
const aksi = [...new Set([...f.src.matchAll(/body\.action === '([^']+)'/g)].map((m) => m[1]))];
for (const x of ['buat', 'info', 'data', 'daftar']) aksi.push('cadangan-' + x);
ok(aksi.length >= 18, 'foto-drive: aksi terbaca ' + aksi.length);
for (const x of aksi) {
  const r = await f.panggil('', { action: x });
  if (TERBUKA.includes(x)) ok(r.c === 200, x + ': jalur terbuka');
  else ok(r.c === 401 && globalThis.__panggil.length === 0, x + ': tanpa login ditolak sebelum menjalankan apa pun');
}
ok((await f.panggil('u', { action: 'asing' })).c === 400, 'foto-drive: aksi tak dikenal ditolak');
console.log(`lolos kontrak fungsi (${n} pemeriksaan)`);
