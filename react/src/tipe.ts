export type Status = 'hadir' | 'luar' | 'izin' | 'sakit' | 'belum' | 'libur';
export type Siswa = { id: string; nama: string; kelas: string; status: Status; masuk: string; pulang: string; lat: number | null; lng: number | null };
export type Bengkel = { id: string; nama: string; pembimbing: string; lat: number | null; lng: number | null; radius: number; siswa: Siswa[] };
export type DataPeta = { tanggal: string; bengkel: Bengkel[] };
