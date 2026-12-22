import type { DataPeta } from '../../types/tipe';
import Peta from './Peta';

export type DataTabPeta = { tanggal: string; peta: DataPeta };

export default function TabPeta({ tanggal, peta }: DataTabPeta) {
  return <div className="card">
    <b>Peta pantau</b>
    <label className="f">Tanggal<input key={tanggal} type="date" data-pkft="" defaultValue={tanggal} /></label>
    <Peta {...peta} />
  </div>;
}
