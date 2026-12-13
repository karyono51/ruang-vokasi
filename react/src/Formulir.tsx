import { useLayoutEffect, useRef } from 'react';

type Opsi = { v: string; l: string; ket?: string; off?: boolean; g?: string; o?: Opsi[] };
export type Kolom =
  | { t: 'html'; k: string; html: string }
  | { t: 'select'; k: string; l: string; cur: string; ket: string; judul: string; cari: boolean; opsi: Opsi[] }
  | { t: 'text' | 'date' | 'number' | 'textarea'; k: string; l: string; cur: string; ph?: string };
export type DataFormulir = { id: string; kolom: Kolom[] };

// Nilai tetap dipegang PK.f: penangan 'input' dan 'change' di pkl.js membaca data-pkl.
function Isian({ kolom }: { kolom: Kolom[] }) {
  const akar = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    for (const x of kolom) {
      if (x.t === 'html') continue;
      const el = akar.current!.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-pkl="${x.k}"]`);
      if (!el) continue;
      const ada = !(el instanceof HTMLSelectElement) || Array.from(el.options).some(o => o.value === x.cur);
      if (ada && el.value !== x.cur) el.value = x.cur;
      if (x.t === 'select') {
        const k = el.parentElement!.querySelector<HTMLElement>('[data-pkket]')!;
        k.textContent = x.ket; k.hidden = !x.ket;
      }
    }
  });
  const satu = (o: Opsi, cur: string) =>
    <option key={o.v} value={o.v} data-ket={o.ket || undefined} disabled={o.off && o.v !== cur}>{o.l}</option>;
  return <div ref={akar}>{kolom.map(x => {
    if (x.t === 'html') return <div key={x.k} dangerouslySetInnerHTML={{ __html: x.html }} />;
    if (x.t === 'select') return (
      <label key={x.k} className="f">{x.l}
        <select data-pkl={x.k} data-judul={x.judul} data-cari={x.cari ? '' : undefined} defaultValue={x.cur || undefined}>
          {x.opsi.map(o => o.o ? (o.o.length ? <optgroup key={o.g} label={o.g}>{o.o.map(p => satu(p, x.cur))}</optgroup> : null) : satu(o, x.cur))}
        </select>
        <span className="pk-ket" data-pkket="" />
      </label>
    );
    return (
      <label key={x.k} className="f">{x.l}
        {x.t === 'textarea'
          ? <textarea rows={2} data-pkl={x.k} defaultValue={x.cur} />
          : <input data-pkl={x.k} type={x.t} inputMode={x.t === 'number' ? 'decimal' : undefined} defaultValue={x.cur} placeholder={x.ph} />}
      </label>
    );
  })}</div>;
}

// key={id}: membuka formulir lain memulai isian yang bersih
export default function Formulir({ id, kolom }: DataFormulir) {
  return <Isian key={id} kolom={kolom} />;
}
