/* E-LKPD Mandiri: pemilik LKPD. Draf hanya untuk pemilik dan admin; LKPD terbit milik guru lain hanya bisa dilihat dan disalin.
   Tampilan saja tidak cukup: izin server diatur di js/pwa.js dan functions/akun-admin/src/lkpd-izin.js. */
/* eslint-disable no-var, prefer-rest-params, @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any */
declare const Appwrite: any, CFG: any, LKS: any, LKM: any;
declare function lkBuiltin(id: string): boolean;
declare function lkModuleStore(m: any, pindah?: string): boolean | void;
declare function lkSerialize(m: any): any;
declare var lksHub: any, lksList: any, lksMod: any, ukkIsBase: any;
var LKP_AKSI = ['lks-edit', 'lkc-edit', 'lk-edit', 'lk-toggle', 'lks-hapus', 'lks-reset', 'lkm-open', 'lkm-save', 'lks-tab'];
function lkPemilik(m: any): string { return String((m && (m.pemilik || m.updatedBy)) || ''); }
function lkSimpanan(id: string): any { return (S.lkpdModules || []).find(function (x: any) { return x.id === id; }); }
function lkMilikku(m: any): boolean { var p = lkPemilik(m); return !!p && !!S.user && (p === S.user.id || p === S.user.username); }
function lkAdmin(): boolean { return !!S.user && actRole() === 'admin'; }
function lkBolehUbah(m: any): boolean {
  if (!m || !S.user || !isStaff()) return false;
  if (lkAdmin()) return true;
  return !lkBuiltin(m.id) && lkMilikku(lkSimpanan(m.id) || m);
}
/* ID baru boleh disimpan siapa pun (staf); ID yang sudah ada hanya oleh pemilik atau admin. */
function lkBolehSimpan(id: string): boolean {
  if (lkAdmin()) return true;
  var lama = lkSimpanan(id);
  return !lkBuiltin(id) && (!lama || lkMilikku(lama));
}
function lkBolehLihat(m: any): boolean {
  if (!S.user || !isStaff() || actRole() === 'siswa' || lkAdmin()) return true;
  return lkBolehUbah(m) || (m.status === 'published' && m.active !== false);
}
function lkNamaPemilik(m: any): string {
  var p = lkPemilik(lkSimpanan(m.id) || m);
  var u = (S.users || []).find(function (x: any) { return x.id === p || x.username === p; });
  return u ? u.nama : p;
}

/* Dipasang di window (fase tangkap) agar berjalan sebelum penangan lain di document. */
window.addEventListener('click', function (e: any) {
  var b = e.target && e.target.closest && e.target.closest('[data-act]');
  if (!b || !S.user || !isStaff()) return;
  var a = b.dataset.act, v = b.dataset.v;
  if (LKP_AKSI.indexOf(a) < 0 || (a === 'lks-tab' && v !== 'atur')) return;
  var id = a === 'lks-tab' ? LKS.id : a === 'lkm-save' ? (LKM.edit || LKS.id) : v;
  var m = (LKPD_MODULES || []).find(function (x: any) { return x.id === id; });
  if (!m || lkBolehUbah(m)) return;
  e.stopImmediatePropagation(); e.preventDefault();
  toast('Hanya pemilik LKPD atau admin yang dapat mengubah. Gunakan Duplikat.');
}, true);

/* Admin: pindahkan pemilik (untuk LKPD lama yang pemiliknya ditebak dari pengubah terakhir). */
function lkPindahPemilik(id: string, baru: string) {
  var m = (LKPD_MODULES || []).find(function (x: any) { return x.id === id; });
  if (!m || !baru || !lkAdmin() || lkBuiltin(id)) return;
  if (lkModuleStore(lkSerialize(m), baru) !== false) { render(); toast('Pemilik dipindahkan'); }
}
document.addEventListener('change', function (e: any) {
  var t = e.target;
  if (t && t.dataset && t.dataset.lkp === 'pemilik') lkPindahPemilik(t.dataset.v, t.value);
});

async function lkFnAkun(isi: any): Promise<any> {
  var cl = (Cloud.acc && Cloud.acc.client) || new Appwrite.Client().setEndpoint(CFG.APPWRITE_ENDPOINT).setProject(CFG.APPWRITE_PROJECT);
  var ex = await new Appwrite.Functions(cl).createExecution(CFG.FN_AKUN || 'akun-admin', JSON.stringify(isi), false, '/', 'POST', { 'content-type': 'application/json' });
  try { return JSON.parse(ex.responseBody || '{}'); } catch (e) { return null; }
}
/* Admin: tulis ulang izin dokumen LKPD lama di server, per 25 dokumen. */
async function lkRapikanIzin() {
  if (!Cloud.on || !lkAdmin()) return;
  if (navigator.onLine === false) { toast('Perlu koneksi internet'); return; }
  var lanjut = '', ubah = 0, tanpa: string[] = [];
  var bawaan = (LKPD_MODULES || []).filter(function (m: any) { return lkBuiltin(m.id); }).map(function (m: any) { return m.id; });
  try {
    do {
      var r = await lkFnAkun({ action: 'lkpdIzin', bawaan: bawaan, lanjut: lanjut });
      if (!r || !r.ok) throw new Error((r && r.error) || 'Fungsi akun-admin belum diperbarui');
      ubah += r.diubah; tanpa = tanpa.concat(r.tanpaPemilik); lanjut = r.lanjut;
    } while (lanjut);
    toast('Izin ' + ubah + ' LKPD dirapikan' + (tanpa.length ? '. Pemilik tidak dikenali: ' + tanpa.join(', ') : ''));
  } catch (er: any) { toast('Gagal merapikan izin: ' + ((er && er.message) || er)); }
}
document.addEventListener('click', function (e: any) {
  if (e.target && e.target.closest && e.target.closest('[data-act="lkp-izin"]')) lkRapikanIzin();
});

(function () {
  if (typeof lksHub !== 'function') return;
  var hub0 = lksHub, list0 = lksList;
  lksHub = function () {
    var html = hub0.apply(this, arguments), m = lksMod();
    if (!m || !lkAdmin() || lkBuiltin(m.id)) return html;
    var guru = (S.users || []).filter(function (u: any) { return u.aktif !== false && hasRole(u, 'guru'); });
    var p = lkPemilik(lkSimpanan(m.id) || m);
    var pilih = '<section class="card"><label class="f">Pemilik LKPD<select data-lkp="pemilik" data-v="' + lkEsc(m.id) + '"><option value="">' + lkEsc(lkNamaPemilik(m) || 'Belum ada') + '</option>' +
      guru.filter(function (u: any) { return u.id !== p && u.username !== p; }).map(function (u: any) { return '<option value="' + lkEsc(u.id) + '">' + lkEsc(u.nama) + '</option>'; }).join('') + '</select></label></section>';
    return html.replace('</section></div>', '</section></div>' + pilih);
  };
  lksList = function () {
    var html = list0.apply(this, arguments);
    if (!Cloud.on || !lkAdmin()) return html;
    return html.replace('Sembunyikan semua</button></div>', 'Sembunyikan semua</button></div><button type="button" class="btn small" data-act="lkp-izin">Rapikan izin server</button>');
  };
})();

/* Izin dokumen saat modul dikirim (dipakai js/pwa.js). buat/ubah undefined = izin bawaan pembuat, atau izin lama dipertahankan.
   Lembar UKK dan observasi memakai koleksi yang sama dan tetap dibaca bersama lewat label lkpdeditor. */
function lkIzinModul(m: any, data: any): { buat?: string[]; ubah?: string[]; fungsi: boolean } {
  var P = Appwrite.Permission, R = Appwrite.Role;
  var terbit = (data.status === 'published' && data.active) || lkBuiltin(m.id) || (m.jenis === 'ukk' && typeof ukkIsBase === 'function' && ukkIsBase(m.id));
  var baca = terbit ? [P.read(R.users())] : [];
  if (m.jenis === 'ukk' || m.jenis === 'obsukk') {
    var e = R.label('lkpdeditor'), p = [P.read(e), P.update(e), P.delete(e)].concat(baca);
    return { buat: p, ubah: p, fungsi: false };
  }
  if (lkBuiltin(m.id)) return { buat: baca, ubah: baca, fungsi: false };
  if (!lkMilikku(m)) return { buat: baca, ubah: undefined, fungsi: true }; /* admin menyimpan milik orang lain */
  var aid = Cloud.authId;
  if (!aid) try { var j = JSON.parse(localStorage.getItem('tbsm-auth') || 'null'); if (j && j.sid === S.user.id) aid = j.auth; } catch (er) { /* tanpa simpanan */ }
  if (!aid) return { buat: undefined, ubah: undefined, fungsi: terbit };
  var saya = R.user(aid), milik = [P.read(saya), P.update(saya), P.delete(saya)].concat(baca);
  return { buat: milik, ubah: milik, fungsi: false };
}
/* Server menghitung ulang izin satu modul (pemilik lain, atau ID login belum diketahui). */
async function lkIzinServer(id: string) {
  var r = await lkFnAkun({ action: 'lkpdIzin', ids: [id] });
  if (!r || !r.ok) throw new Error((r && r.error) || 'Izin LKPD belum diperbarui di server');
}
