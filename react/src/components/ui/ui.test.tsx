import { renderToStaticMarkup as html } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import Pill, { nadaPill } from './Pill';
import TombolAksi from './TombolAksi';
import { KeadaanGalat, KeadaanKosong, PesanStatus } from './Keadaan';

// Markup harus sama persis dengan yang dulu ditulis tangan di tiap fitur (perbandingan regresi).
describe('komponen bersama', () => {
  it('TombolAksi: kelas dan atribut data-* sama dengan markup lama', () => {
    expect(html(<TombolAksi kecil nada="utama" data-act="pkl-new" data-k="jurnal">Isi</TombolAksi>))
      .toBe('<button type="button" class="btn small primary" data-act="pkl-new" data-k="jurnal">Isi</button>');
    expect(html(<TombolAksi kecil nada="bahaya" data-act="pkl-del">Hapus</TombolAksi>))
      .toBe('<button type="button" class="btn small danger" data-act="pkl-del">Hapus</button>');
    expect(html(<TombolAksi data-act="pkl-cancel" disabled>Batal</TombolAksi>))
      .toBe('<button type="button" class="btn" data-act="pkl-cancel" disabled="">Batal</button>');
  });
  it('Pill', () => { expect(html(<Pill nada="warn">Menunggu catatan</Pill>)).toBe('<span class="pill warn">Menunggu catatan</span>'); });
  it('nadaPill: nilai dari data luar', () => {
    expect(nadaPill('bad')).toBe('bad');
    expect(nadaPill('ok')).toBe('ok');
    expect(nadaPill('aneh')).toBe('plain');
  });
  it('keadaan kosong, status, dan galat', () => {
    expect(html(<KeadaanKosong>Belum ada</KeadaanKosong>)).toBe('<div class="note">Belum ada</div>');
    expect(html(<PesanStatus>Tersimpan</PesanStatus>)).toBe('<p class="note" role="status">Tersimpan</p>');
    expect(html(<KeadaanGalat>Gagal</KeadaanGalat>)).toContain('role="alert"');
  });
});
