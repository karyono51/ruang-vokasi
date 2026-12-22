import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import Absen from './Absen';

const baris = (status: string) => renderToStaticMarkup(<Absen ringkas="" kosong="" catatan={[]}
  harian={[{ no: 1, nis: '1', nama: 'A', kelas: 'XII', tempat: '-', status, masuk: '-', pulang: '-', lokasi: '-' }]} />);

describe('warna status absensi harian', () => {
  it.each([['Hadir', 'ok'], ['Belum absen', 'plain'], ['Belum mulai', 'plain'], ['Selesai', 'plain'],
    ['Izin', 'warn'], ['Sakit', 'warn'], ['Libur', 'warn']])('%s memakai %s', (status, nada) => {
    expect(baris(status)).toContain(`<span class="pill ${nada}">${status}</span>`);
  });
});
