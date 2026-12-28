/* Uji aksi absenSimpan dengan basis data tiruan. */
import { absenSimpan, absenHapus } from '../functions/akun-admin/src/absen.js';
let gagal = 0; const T = (n, c) => { console.log((c ? '  ok   ' : '  GAGAL ') + n); if (!c) gagal++; };
const akun = { 'w@x.id': { $id: 'w', nama: 'Wali', peran: 'guru' }, 'g@x.id': { $id: 'g', nama: 'Guru', peran: 'guru' }, 'h@x.id': { $id: 'h', nama: 'Hubin', peran: 'guru,hubin' } };
const simpan = {};
const db = {
  listDocuments: async (_, col, q) => col === 'akun' ? { documents: [akun[q[0][1][0]]].filter(Boolean) }
    : { documents: [{ sid: 's2', payload: JSON.stringify({ status: 'aktif', mulai: '2026-12-01', selesai: '2027-04-30' }) }] },
  getDocument: async (_, col, id) => {
    if (col === 'akademik' && id === 'r1') return { jenis: 'kelas', payload: JSON.stringify({ waliId: 'w', anggota: ['s1', 's2'] }) };
    if (simpan[id]) return simpan[id];
    throw Object.assign(new Error('tidak ada'), { code: 404 });
  },
  createDocument: async (_, col, id, data) => { if (simpan[id]) throw Object.assign(new Error('ada'), { code: 409 }); simpan[id] = data; },
  updateDocument: async (_, col, id, data) => { simpan[id] = data; }
};
const Query = { equal: (a, b) => [a, b], limit: (n) => n };
const kirim = async (mail, sid, kategori = 'hadir', id = 'd1') => (await absenSimpan({ res: { json: (o, s) => s || 200 }, db, DB: 'x', Query, callerId: 'u', caller: { email: mail, labels: ['guru'] },
  body: { id, data: { tanggal: '2027-01-12', kategori, payload: JSON.stringify({ rb: 'r1', rows: { [sid]: { s: 'H' } } }), guru: 'Palsu', pengamatId: 'orang' } } }));
T('wali kelas boleh', await kirim('w@x.id', 's1') === 200);
T('identitas dari akun login', simpan.d1.pengamatId === 'w' && simpan.d1.guru === 'Wali');
T('guru bukan wali ditolak', await kirim('g@x.id', 's1', 'hadir', 'd2') === 403);
T('guru boleh Praktik', await kirim('g@x.id', 's1', 'praktik', 'd3') === 200);
T('wali tidak bisa mengisi siswa di luar rombel', await kirim('w@x.id', 's9', 'hadir', 'd4') === 403);
T('Hubin boleh untuk siswa PKL', await kirim('h@x.id', 's2', 'hadir', 'd5') === 200);
T('Hubin ditolak untuk siswa bukan PKL', await kirim('h@x.id', 's1', 'hadir', 'd6') === 403);
T('tidak bisa menimpa sesi pengisi lain', await kirim('g@x.id', 's1', 'praktik', 'd1') === 403);
T('email tak terdaftar ditolak', await kirim('z@x.id', 's1', 'hadir', 'd7') === 403);
db.deleteDocument = async (_, c, id) => { delete simpan[id]; };
db.getDocument = ((asli) => async (d, col, id) => { if (col === 'absen_kelas' && !simpan[id]) throw Object.assign(new Error('x'), { code: 404, type: 'document_not_found' }); return asli(d, col, id); })(db.getDocument);
const hapus = async (mail, id) => absenHapus({ res: { json: (o, s) => s || 200 }, db, DB: 'x', Query, caller: { email: mail, labels: [] }, body: { id } });
T('hapus sesi pengisi lain ditolak', await hapus('g@x.id', 'd1') === 403 && !!simpan.d1);
T('hapus sesi sendiri', await hapus('w@x.id', 'd1') === 200 && !simpan.d1);
T('hapus sesi yang sudah tidak ada', await hapus('w@x.id', 'd1') === 200);
process.exit(gagal ? 1 : 0);
