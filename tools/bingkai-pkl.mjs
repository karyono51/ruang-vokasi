/* Pembantu uji (bukan uji): tab staf PKL digambar React, jadi di Node slot <div id="pk-tab..."> diisi dari DATA yang dikirim
   js/pkl.js ke komponen. Perilaku komponennya sendiri diuji Vitest (react/src/features/pkl/*.test.tsx) dan uji peramban. */
const TAMBAH = { tempat: 'Tempat PKL baru', tugas: 'Penempatan baru', kunjungan: 'Monitoring baru', nilai: 'Nilai baru' };
const tombol = (t) => t.impor
  ? `<label>${t.label}<input type="file" accept=".xlsx,.xls,.csv" ${t.xls ? 'data-pkximp' : `data-pkoimp="${t.v}"`} hidden></label>`
  : `<button data-act="${t.act}"${t.v ? ` data-v="${t.v}"` : ''}>${t.label}</button>`;

function isi(tab, d) {
  const s = d.saring, tambah = TAMBAH[tab] && !(tab === 'tugas' && !d.cepat);
  return [
    d.judul || '', d.jumlah ?? '', d.catatan || '',
    tambah ? `<button data-act="pkl-new" data-k="${tab}">+ ${TAMBAH[tab]}</button>` : '',
    d.semua ? `<button data-act="pkl-pdf-nilai" data-v="semua">${d.semua}</button>` : '',
    tab === 'rekap' ? '<button data-act="pkl-xls">Unduh Excel</button>' : '',
    (d.tombol || []).map(tombol).join(''),
    s && s.item.length ? `<details class="pk-sar" data-pksar="${tab}"${s.buka ? ' open' : ''}><summary>Saring${s.aktif ? `<span class="pk-sar-n">${s.aktif} aktif</span>` : ''}</summary></details>` +
      (s.aktif ? `Menampilkan ${s.tampil} dari ${s.total} ${s.satuan}. <button data-act="pkl-flt-reset" data-v="${tab}">Setel ulang saringan</button>` : '') : '',
    d.belum ? `<details><summary class="note">${d.belum.jumlah} siswa belum ditempatkan</summary>${d.belum.nama}</details>` : '',
    `<div id="pk-${tab === 'rekap' ? 'rekapsiswa' : tab}"></div>`,
  ].join('');
}

export function pasangBingkai(ctx) {
  const data = (t) => ctx['pkTab' + t[0].toUpperCase() + t.slice(1) + 'Data']();
  const lengkapi = (h) => h.replace(/<div id="pk-tab(\w+)"[^>]*><\/div>/g, (_, t) => isi(t, data(t)));
  ['viewPkl', 'pkTabTugas', 'pkTabRekap', 'pkTabAbsen'].forEach((n) => { const asli = ctx[n]; if (asli) ctx[n] = (...a) => lengkapi(asli(...a)); });
  return ctx;
}
