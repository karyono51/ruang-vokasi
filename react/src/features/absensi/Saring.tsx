import { Kotak } from './Saringan';
export type DataSaring = { chip: { k: string; jml: number; label: string; nada: string; aktif: boolean }[]; pilih: (k: string) => void };

export function Saring({ chip, pilih }: DataSaring) {
  return <Kotak chip={chip} onPilih={pilih} />;
}

export function Massal({ belum }: { belum: number }) {
  return <>
    <button type="button" className="btn small grow" data-act="abhadir">Sisanya Hadir ({belum})</button>
    <button type="button" className="btn small grow" data-act="abalpa">Sisanya Alpa ({belum})</button>
  </>;
}
