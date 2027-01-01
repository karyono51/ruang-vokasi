import { useState } from 'react';

export type ItemKelola = { id: string; judul: string; unit: string; waktu: string; isi: string; mode: string; tampil: boolean; kumpul: number; koreksi: number; elemen: string; urut: number; ubah?: boolean };
export type DataKelola = { judul: string; sub: string; tata: boolean; item: ItemKelola[]; /** Panel Tata Kelola buatan skrip lama; dipindahkan ke bawah tombolnya. */ panel?: Element | null };
export type DataKepala = { id: string; judul: string; info: string; tampil: boolean; ekspor: boolean; reset: boolean; hapus: boolean; ubah?: boolean };
type Saring = 'semua' | 'koreksi' | 'sembunyi';

/** Saring menurut kata cari dan status, lalu urut elemen; yang menunggu koreksi didahulukan. */
export function saringKelola(item: readonly ItemKelola[], cari: string, f: Saring): ItemKelola[] {
  const k = cari.trim().toLowerCase();
  return item
    .filter((m) => (!k || (m.judul + ' ' + m.unit).toLowerCase().includes(k)) && (f === 'semua' || (f === 'koreksi' ? m.koreksi > 0 : !m.tampil)))
    .sort((a, b) => a.urut - b.urut || Number(b.koreksi > 0) - Number(a.koreksi > 0));
}

// Pilihan cari dan saring bertahan saat layar digambar ulang (mis. setelah Sembunyikan).
const ingat: { cari: string; f: Saring } = { cari: '', f: 'semua' };

export function DaftarKelola({ judul, sub, tata, item, panel }: DataKelola) {
  const [s, setS] = useState(ingat);
  const ubah = (x: Partial<typeof ingat>) => { Object.assign(ingat, x); setS({ ...ingat }); };
  const perlu = item.filter((m) => m.koreksi > 0).length;
  const sembunyi = item.filter((m) => !m.tampil).length;
  const tampil = saringKelola(item, s.cari, s.f);
  const pilihan: [Saring, string][] = [['semua', 'Semua ' + item.length], ['koreksi', 'Perlu koreksi ' + perlu], ['sembunyi', 'Tersembunyi ' + sembunyi]];
  return (
    <>
      <div><h2>{judul}</h2><p className="note">{sub}</p></div>
      <div className="lks-acts">
        <button type="button" className="btn primary small" data-act="lkc-new">+ LKPD baru</button>
        <button type="button" className="btn small" data-act="lkc-rekap">Rekap nilai</button>
        <button type="button" className="btn small" data-act="lks-tata" aria-expanded={tata}>{'Tata Kelola LKPD ' + (tata ? '▴' : '▾')}</button>
      </div>
      {panel ? <div ref={(n) => { if (n && panel.parentNode !== n) n.replaceChildren(panel); }} /> : null}
      <input type="search" aria-label="Cari LKPD" placeholder="Cari judul atau unit" value={s.cari} onChange={(e) => ubah({ cari: e.target.value })} style={{ width: '100%', boxSizing: 'border-box', margin: '8px 0' }} />
      <div className="chips" role="group" aria-label="Saring LKPD">
        {pilihan.map(([v, l]) => <button key={v} type="button" aria-pressed={s.f === v} onClick={() => ubah({ f: v })}>{l}</button>)}
      </div>
      <div className="jobs">
        {tampil.map((m, i) => (
          <div key={m.id} style={{ display: 'contents' }}>
            {m.elemen && m.elemen !== tampil[i - 1]?.elemen ? <h3 style={{ gridColumn: '1 / -1', margin: '8px 0 0' }}>{m.elemen}</h3> : null}
            <article className="card job lks-card">
              <div className="row sb"><h3 className="grow">{m.judul}</h3><span className={'pill ' + (m.tampil ? 'ok' : 'warn')}>{m.tampil ? 'Tampil' : 'Tersembunyi'}</span></div>
              <div className="meta"><span>{m.mode}</span><span className="mono">{m.waktu}</span><span>{m.isi}</span></div>
              <p className="note">{m.kumpul ? m.kumpul + ' pengumpulan' : 'Belum ada pengumpulan'}{m.koreksi ? <> <span className="pill bad">{m.koreksi} perlu dikoreksi</span></> : null}</p>
              <div className="lks-acts">
                <button type="button" className="btn primary small grow" data-act="lks-open" data-v={m.id}>{m.koreksi ? 'Koreksi' : 'Kelola'}</button>
                {m.ubah === false ? null : <button type="button" className="btn small" data-act="lk-toggle" data-v={m.id}>{m.tampil ? 'Sembunyikan' : 'Tampilkan'}</button>}
              </div>
            </article>
          </div>
        ))}
        {tampil.length ? null : <div className="card muted">{item.length ? 'Tidak ada LKPD yang cocok. Ubah kata cari atau pilih Semua.' : 'Belum ada LKPD. Ketuk + LKPD baru.'}</div>}
      </div>
    </>
  );
}

export function KepalaKelola(d: DataKepala) {
  const tombol = (act: string, label: string, kelas = '') => <button type="button" className={'btn small ' + kelas} data-act={act} data-v={d.id}>{label}</button>;
  return (
    <section className="card lks-card">
      <div className="row sb"><h2 className="grow">{d.judul}</h2><span className={'pill ' + (d.tampil ? 'ok' : 'warn')}>{d.tampil ? 'Tampil' : 'Tersembunyi'}</span></div>
      <p className="note">{d.info}</p>
      <div className="lks-acts">
        {d.ubah === false ? null : tombol('lks-edit', 'Edit isi', 'primary')}
        {tombol('lks-preview', 'Pratinjau')}
        {d.ubah === false ? null : tombol('lk-toggle', d.tampil ? 'Sembunyikan' : 'Tampilkan')}
      </div>
      <details>
        <summary className="note">Tindakan lain</summary>
        <div className="lks-acts">
          {tombol('lks-dup', 'Duplikat')}
          {d.ekspor ? <button type="button" className="btn small" data-lkio="exp-one" data-v={d.id}>Ekspor</button> : null}
          {d.reset ? tombol('lks-reset', 'Kembalikan bawaan') : null}
          {d.hapus ? tombol('lks-hapus', 'Hapus', 'danger') : null}
        </div>
      </details>
    </section>
  );
}
