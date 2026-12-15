/* Izin dokumen PKL per guru pembimbing (PKL bagian 3, tahap 2).
   Label pembimbing = "pb" + ID akun guru (dipasang tools/label-sekolah.mjs). Label hubin sekolah = hubinmedina / hubindarulfatwa.
   Admin membaca lewat izin koleksi, jadi tidak perlu ada di sini. Hanya jenis PKL (absen, jurnal) yang dibatasi per pembimbing;
   absenkelas dan refleksi dibaca staf sekolah (wali kelas) dan tetap memakai label sekolah. */
export const JENIS_PKL = ['absen', 'jurnal'];
const sekolahLabel = (v) => { const s = String(v || '').toUpperCase(); return s === 'DF' || /DARUL|FATWA/.test(s) ? 'darulfatwa' : /MEDINA|YAPINU/.test(s) ? 'medina' : ''; };
const kelola = (l) => ['read', 'update', 'delete'].map((x) => x + '(\"label:' + l + '\")');
export const labelPembimbing = (akunId) => { const t = String(akunId || '').replace(/[^A-Za-z0-9]/g, ''); return t && t.length <= 34 ? 'pb' + t : ''; };
/* sekolah: kolom sekolah dokumen; guruIds: ID akun guru pembimbing (boleh beberapa); jenis: jenis dokumen */
export function izinPkl(sekolah, guruIds, jenis) {
  const l = sekolahLabel(sekolah);
  if (jenis && !JENIS_PKL.includes(jenis)) return l ? kelola(l) : [];   /* bukan dokumen PKL: izin sekolah seperti semula */
  const pb = [...new Set((guruIds || []).map(labelPembimbing).filter(Boolean))];
  const hub = l ? kelola('hubin' + l) : [];
  if (!pb.length) return l ? kelola(l).concat(hub) : [];                /* belum ada pembimbing: izin sekolah seperti semula, ditambah hubin */
  return pb.flatMap(kelola).concat(hub);
}
