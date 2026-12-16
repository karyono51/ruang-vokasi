/* Pratata beranda publik: HTML beranda dibentuk saat build dari js/publik.js (selalu mengikuti sumber terbaru),
   lalu ditanam di index.html sehingga pengunjung umum melihat isi sebelum js/app.js selesai diunduh.
   Hanya untuk tamu: tautan sekolah (?s=), hash, PWA terpasang, atau sesi tersimpan tetap memakai layar pembuka.
   Bila pembentukan gagal, halaman dibiarkan seperti semula. */
import fs from 'node:fs';
import vm from 'node:vm';

const baca = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const fungsi = (f, nama) => new RegExp('^function ' + nama + '\\(.*$', 'm').exec(baca(f))[0];

export function berandaHtml() {
  const el = () => ({ innerHTML: '', style: {}, setAttribute() {}, appendChild() {}, insertAdjacentHTML() {}, remove() {} });
  const ctx = {
    document: { body: el(), documentElement: el(), head: el(), title: '', addEventListener() {}, getElementById: el, createElement: el, querySelector: () => null, querySelectorAll: () => [] },
    S: { user: null }, A: { err: '', reg: false }, location: { hash: '', pathname: '/', search: '', origin: '', hostname: '' },
    history: { state: null, pushState() {}, replaceState() {} }, navigator: {}, localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    addEventListener() {}, scrollTo() {}, setTimeout() {}, URLSearchParams, toast() {}, render() {}, viewLogin: () => ''
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(fungsi('js/util.js', 'esc') + '\n' + fungsi('js/ui.js', 'svg'), ctx);
  for (const f of ['js/config.js', 'js/logo.js', 'js/sekolah.js', 'js/publik.js']) vm.runInContext(baca(f), ctx, { filename: f });
  const h = ctx.viewLogin();
  if (!/class="pb[ "]/.test(h)) throw new Error('beranda tidak terbentuk');
  return h;
}

export function sisipPratata(html) {
  let isi;
  try { isi = berandaHtml(); } catch (e) { console.warn('Pratata beranda dilewati: ' + e.message); return html; }
  const skrip = `<template id="pratata">${isi}<p role="status" style="position:fixed;z-index:99;left:50%;bottom:calc(12px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);margin:0;padding:8px 14px;border-radius:99px;background:#0B130F;color:#fff;font-size:13px;white-space:nowrap">Menyiapkan tombol… <button type="button" data-muat-ulang style="margin-left:8px;background:none;border:0;color:inherit;text-decoration:underline;font:inherit">Muat ulang</button></p></template>
<script>(function(){try{var l=localStorage;if(location.search||location.hash||l.getItem("tbsm-auth")||l.getItem("tbsm-snap")||l.getItem("tbsm-sesi")||matchMedia("(display-mode: standalone)").matches)return;document.getElementById("app").innerHTML=document.getElementById("pratata").innerHTML}catch(e){}})()</script>
`;
  const i = html.indexOf('<noscript><main');
  if (i < 0) return html;
  return html.slice(0, i) + skrip + html.slice(i);
}
