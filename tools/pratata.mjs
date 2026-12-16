/* Pratata beranda publik: HTML beranda dibentuk saat build dari js/publik.js (selalu mengikuti sumber terbaru),
   lalu ditanam di index.html sehingga pengunjung umum melihat isi sebelum js/app.js selesai diunduh.
   Hanya untuk tamu: tautan sekolah (?s=), hash, atau sesi tersimpan tetap memakai layar pembuka.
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
  const i = html.indexOf('<noscript><main');
  const c = /<meta charset=[^>]*>/i.exec(html);
  if (i < 0 || !c) return html;
  /* dipasang di <head>, sebelum CSS: tamu tidak pernah melihat layar pembuka */
  const kepala = `\n<script>(function(){try{var l=localStorage;if(!location.search&&!location.hash&&!l.getItem("tbsm-auth")&&!l.getItem("tbsm-snap")&&!l.getItem("tbsm-sesi")&&!(l.getItem("cookieFallback")||"").includes("a_session"))document.documentElement.classList.add("tamu")}catch(e){}})()</script>\n<style>.tamu #app>.splash{display:none}#pratata-gagal{position:fixed;z-index:99;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));margin:0;padding:10px 14px;border-radius:14px;background:#0B130F;color:#fff;font-size:13px;text-align:center;visibility:hidden;animation:pratata-muncul 0s 20s forwards}#pratata-gagal button{background:none;border:0;color:inherit;text-decoration:underline;font:inherit}@keyframes pratata-muncul{to{visibility:visible}}</style>`;
  /* isi beranda dipasang seketika; ketukan sebelum aplikasi siap diingat lalu dijalankan sesudahnya */
  const badan = `<template id="pratata">${isi}<p id="pratata-gagal" role="status">Koneksi lambat. <button type="button" data-muat-ulang>Muat ulang</button></p></template>
<script>(function(){if(!document.documentElement.classList.contains("tamu"))return;var a=document.getElementById("app"),t=null;a.innerHTML=document.getElementById("pratata").innerHTML;function catat(e){var b=e.target.closest&&e.target.closest("[data-pb]");if(b){e.preventDefault();t=[b.getAttribute("data-pb"),b.getAttribute("data-v")]}}a.addEventListener("click",catat,true);new MutationObserver(function(m,o){o.disconnect();a.removeEventListener("click",catat,true);document.documentElement.classList.remove("tamu");if(t)setTimeout(function(){var q='[data-pb="'+t[0]+'"]'+(t[1]?'[data-v="'+t[1]+'"]':""),b=a.querySelector(q);if(b)b.click()},0)}).observe(a,{childList:true})})()</script>
`;
  const h = html.slice(0, i) + badan + html.slice(i);
  return h.replace(c[0], () => c[0] + kepala);
}
