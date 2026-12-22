import KelompokTombol from '../../components/ui/KelompokTombol';
import TombolAksi from '../../components/ui/TombolAksi';
import Saring, { type ItemSaring } from './Saring';

// Potongan bingkai yang dipakai beberapa tab PKL. Aksi ditangani penangan global di js/pkl.js.
export type Tombol = { act: string; v: string; label: string; impor?: boolean; xls?: boolean };
export type DataKotakSaring = { item: ItemSaring[]; buka: boolean; aktif: number; tampil: number; total: number; satuan: string };

export function BarisEkspor({ tombol }: { tombol: Tombol[] }) {
  if (!tombol.length) return null;
  return <KelompokTombol>{tombol.map(t => t.impor
    ? <label key="impor" className="btn small" style={{ cursor: 'pointer' }}>{t.label}<input type="file" accept=".xlsx,.xls,.csv" {...(t.xls ? { 'data-pkximp': '' } : { 'data-pkoimp': t.v })} hidden /></label>
    : <TombolAksi key={t.act} kecil data-act={t.act} data-v={t.v || undefined}>{t.label}</TombolAksi>)}</KelompokTombol>;
}

export function KotakSaring({ tab, item, buka, aktif, tampil, total, satuan }: DataKotakSaring & { tab: string }) {
  if (!item.length) return null;
  return <>
    <details className="pk-sar" data-pksar={tab} open={buka}>
      <summary>Saring{aktif > 0 && <span className="pk-sar-n">{aktif} aktif</span>}</summary>
      <Saring tab={tab} item={item} />
    </details>
    {aktif > 0 && <div className="note">Menampilkan {tampil} dari {total} {satuan}. <TombolAksi kecil data-act="pkl-flt-reset" data-v={tab}>Setel ulang saringan</TombolAksi></div>}
  </>;
}
