import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { pasang } from './pasang';
import { InfoLkpd, type DataInfo } from '../features/lkpd/InfoEditor';
import { DaftarKartuLkpd, type DataDaftarLkpd } from '../features/lkpd/DaftarKartu';
import { Pemeriksaan, type DataPemeriksaan } from '../features/lkpd/Pemeriksaan';
import { Analisa, Langkah, type DataAnalisa, type DataLangkah } from '../features/lkpd/Analisa';
import { PanelPengaturanLkpd, type DataPanelLkpd } from '../features/lkpd/PanelPengaturan';

import { DaftarKelola, KepalaKelola, type DataKelola, type DataKepala } from '../features/lkpd/Kelola';

// E5c: kartu hanya diganti bila hasil React sama persis dengan DOM tersaring yang sedang tampil; bila tidak, HTML lama dibiarkan.
function bilaSama(el: Element, isi: ReactNode) {
  const t = document.createElement('div');
  const r = createRoot(t);
  flushSync(() => r.render(isi));
  const a = t.cloneNode(true) as Element;
  const b = el.cloneNode(true) as Element;
  a.querySelectorAll('.lk2-rxcam').forEach((w) => w.replaceWith(...Array.from(w.childNodes)));
  // Pilihan pertama yang bertanda selected sama artinya dengan tanpa tanda (HTML lama).
  [a, b].forEach((x) => x.querySelectorAll('option:first-child[selected]').forEach((o) => o.removeAttribute('selected')));
  a.normalize();
  b.normalize();
  const sama = a.childNodes.length === b.childNodes.length && Array.from(a.childNodes).every((n, i) => n.isEqualNode(b.childNodes[i]));
  r.unmount();
  if (sama) pasang(el, isi);
}

// Bundel LKPD: dimuat malas oleh js/lkpd-mode.js (muatMalas) saat daftar LKPD per kelas dibuka.
// js/lkpd-mode.js memberi data mentah (lkmReactData untuk kartu, lkmPanelReactData untuk panel Pengaturan); kartu dan penanda dihitung di features/lkpd/daftar.ts.
(window as unknown as { LkpdReact: object }).LkpdReact = {
  saring: true,
  kelola: (el: Element, d: DataKelola) => pasang(el, <DaftarKelola {...d} />),
  kepala: (el: Element, d: DataKepala) => pasang(el, <KepalaKelola {...d} />),
  daftar: (el: Element, d: DataDaftarLkpd) => pasang(el, <DaftarKartuLkpd {...d} />),
  panel: (el: Element, d: DataPanelLkpd) => pasang(el, <PanelPengaturanLkpd {...d} />),
  // Tab Info editor LKPD (js/lkpd-editor.js, lkeInfoReact)
  info: (el: Element, d: DataInfo) => bilaSama(el, <InfoLkpd {...d} />),
  // E4: kartu Pemeriksaan di Lembar Kerja (js/lkpd-v2.js, lk2ReactCek)
  cek: (el: Element, d: DataPemeriksaan) => bilaSama(el, <Pemeriksaan {...d} />),
  // E5: kartu Analisa dan baris langkah di Lembar Kerja (js/lkpd-v2.js, lk2ReactCek)
  ana: (el: Element, d: DataAnalisa) => bilaSama(el, <Analisa {...d} />),
  langkah: (el: Element, d: DataLangkah) => bilaSama(el, <Langkah {...d} />),
};
