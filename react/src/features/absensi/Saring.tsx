export type DataSaring = { chip: { k: string; jml: number; label: string; nada: string; aktif: boolean }[] };

// Tombol tetap memakai data-act: ketukan ditangani pendengar pusat di js/absensi.js.
export function Saring({ chip }: DataSaring) {
  return <>{chip.map(f => (
    <button type="button" key={f.k} data-act="abf" data-v={f.k} className={f.nada} aria-pressed={f.aktif}>
      <b className="mono">{f.jml}</b><span>{f.label}</span>
    </button>
  ))}</>;
}

export function Massal({ belum }: { belum: number }) {
  return <>
    <button type="button" className="btn small grow" data-act="abhadir">Sisanya Hadir ({belum})</button>
    <button type="button" className="btn small grow" data-act="abalpa">Sisanya Alpa ({belum})</button>
  </>;
}
