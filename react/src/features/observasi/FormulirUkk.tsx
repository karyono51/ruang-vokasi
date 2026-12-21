import { Fragment } from 'react';

// Padanan identitas dan daftar aspek obuFormView (js/observasi-ukk.js). Markup, kelas, dan atribut data-* sama,
// sehingga penangan dokumen lama tetap bekerja. Isian sengaja tidak dikendalikan (defaultValue, tanpa state):
// penangan lama mengubah DOM dan OU.d secara langsung.

export type Identitas = {
  lembarPilihan: { k: string; nama: string }[] | null;
  lembar: string; sel: string; nama: string; nis: string; kelas: string; tanggal: string; penguji: string;
  kelasOpsi: string[];
  siswa: { id: string; nama: string; kelas?: string }[];
  tersembunyi: number;
};
export type Aspek = {
  grup: { g: string; items: { id: string; no: number; t: string; d?: string }[] }[];
  lvl: Record<string, number>;
  nilai: Record<string, number>;
  cat: Record<string, string>;
  skala: Record<number, { k: string; min: number; max: number }>;
  salah: Record<string, boolean>;
  ket: Record<string, string>;
};
export type DataFormUkk = { identitas: Identitas; butir: Aspek };

export function IdentitasUkk(d: Identitas) {
  const kosong = d.siswa.length ? 'Pilih siswa Kelas ' + d.kelas
    : d.tersembunyi ? 'Semua siswa Kelas ' + d.kelas + ' sudah dinilai' : 'Belum ada siswa Kelas ' + d.kelas;
  return (
    <>
      {d.lembarPilihan && (
        <label className="f">Lembar / pekerjaan
          <select data-obu="lembar" defaultValue={d.lembar}>
            {d.lembarPilihan.map((x) => <option key={x.k} value={x.k}>{x.nama}</option>)}
          </select>
        </label>
      )}
      <label className="f">Nama siswa
        <select data-obu="sel" defaultValue={d.sel || undefined}>
          <option value="">{kosong}</option>
          {d.siswa.map((u) => <option key={u.id} value={u.id}>{u.nama + (u.kelas && u.kelas !== d.kelas ? ' (' + u.kelas + ')' : '')}</option>)}
          <option value="__lain">Lainnya (ketik nama)</option>
        </select>
        {d.tersembunyi > 0 && <span className="note">{d.tersembunyi + ' siswa yang sudah punya nilai di lembar ini tidak ditampilkan.'}</span>}
      </label>
      {d.sel === '__lain' && (
        <label className="f">Nama siswa (manual)<input data-obu="nama" maxLength={120} defaultValue={d.nama} /></label>
      )}
      <div className="two">
        <label className="f">NIS<input data-obu="nis" maxLength={30} defaultValue={d.nis} /></label>
        <label className="f">Kelas
          <select data-obu="kelas" defaultValue={d.kelas}>
            {d.kelasOpsi.map((k) => <option key={k} value={k}>{'Kelas ' + k}</option>)}
          </select>
        </label>
      </div>
      <div className="two">
        <label className="f">Tanggal<input type="date" data-obu="tanggal" defaultValue={d.tanggal} /></label>
        <label className="f">Penguji<input data-obu="penguji" maxLength={120} defaultValue={d.penguji} /></label>
      </div>
    </>
  );
}

export function AspekUkk(p: Aspek) {
  return (
    <>
      {p.grup.map((g, n) => (
        <Fragment key={n}>
          <h3 className="obs-group">{g.g}</h3>
          {g.items.map((it) => {
            const l = p.lvl[it.id] || 0, v = p.nilai[it.id], L = l ? p.skala[l] : undefined, bad = !!p.salah[it.id], cat = p.cat[it.id] || '';
            return (
              <div key={it.id} className="item obu-item" id={'obi-' + it.id} data-s={l || ''}>
                <div className="t" style={{ display: 'block' }}>
                  <b>{it.no + '. ' + it.t}</b>
                  {it.d ? <div className="note obu-hint">{it.d}</div> : null}
                </div>
                <div className="obu-baris">
                  <div className="seg rate" role="group" aria-label={'Skor butir ' + it.no}>
                    {[1, 2, 3, 4].map((k) => (
                      <button key={k} type="button" data-act="obu-set" data-id={it.id} data-v={k} aria-pressed={l === k} title={p.skala[k].k}>{k}</button>
                    ))}
                  </div>
                  <input className="obu-nil" type="number" inputMode="numeric" enterKeyHint="go" step="1" data-id={it.id} aria-label={'Nilai butir ' + it.no}
                    min={L?.min} max={L?.max} placeholder={L ? L.min + '-' + L.max : 'Nilai'} disabled={!L}
                    defaultValue={v === undefined ? '' : String(v)} aria-invalid={bad} />
                </div>
                <div className={bad ? 'note obu-ket bad' : 'note obu-ket'}>{p.ket[it.id]}</div>
                <details className="obu-catd" open={!!cat}>
                  <summary>Catatan</summary>
                  <input className="obu-cat" data-id={it.id} maxLength={300} placeholder="Keterangan (opsional)" defaultValue={cat} />
                </details>
              </div>
            );
          })}
        </Fragment>
      ))}
    </>
  );
}
